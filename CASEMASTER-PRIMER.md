# CaseMaster primer for Claude

A working reference for the `.cms` DSL. Concise but complete enough
to write or read most CaseMaster code. **If this primer is wrong,
trust [`docs.casemaster.io`](https://docs.casemaster.io/).**

## One-paragraph summary

CaseMaster is "a pragmatic framework for the rapid development of
case-management solutions" — a domain-specific language plus runtime
where business objects describe themselves (table, columns, types,
labels), pages render UI from those declarations, and a small
scripting language wires them together. Apps consist of `.cms` files
in `bo/`, `page/`, `script/`, and `qualifier/` directories. The same
source runs on the official `.NET` runtime (`CaseMaster.Web.exe`) and
on `cms-vercel` (serverless TypeScript reimplementation).

## File layout

```
app/
├── bo/<group>/<entity>.cms      Business Object declarations
├── page/<path>.cms              Page handlers (URL: /page/<path>)
├── script/<path>.cms            Shared functions, no URL of their own
└── qualifier/<path>.cms         Custom <@…> qualifier definitions
```

URL mapping: `app/page/wms/inbound.cms` → `/page/wms/inbound/f/<fn>`.
`/f/<fn>` is optional; defaults to `main`. Multi-segment paths work.

## The four building blocks

### 1. Business Objects (`bo/`)

Each BO is one `.cms` file declaring a database-backed entity:

```cms
function main() return script.get('./main') end-function

resource main
    <@bo
        label:      'Inventory row',
        table:      'inventory',
        primaryKey: 'id',
        attributes: <
            id:           <@bo/attribute label: 'Id',           column: 'id',           dataType: dataType.Long,    optional: false()>,
            item_id:      <@bo/attribute label: 'Item',         column: 'item_id',      dataType: dataType.Long,    optional: false(), foreignKey: 'wms/item'>,
            qty_on_hand:  <@bo/attribute label: 'Qty on hand',  column: 'qty_on_hand',  dataType: dataType.Decimal, precision: 6>,
            is_active:    <@bo/attribute label: 'Is active',    column: 'is_active',    dataType: dataType.Boolean, optional: false()>
        >,
        attributeGroups: <
            list:         < 'item_id', 'qty_on_hand', 'is_active' >,
            description:  < 'item_id', 'qty_on_hand' >,
            search:       < 'item_id' >
        >
    >
end-resource
```

- `dataType.*` values: `Long`, `Decimal`, `String`, `Boolean`, `Date`, `Timestamp`.
- `attributeGroups` define which attributes to show in `list`,
  `description`, `search` contexts. Page tables that pass
  `group: 'list'` get these columns + their labels.
- BO writes via `bo.create`, `bo.setAttr`, `bo.persist`, `bo.delete`.

### 2. Pages (`page/`)

A page is a `.cms` file with one or more functions that respond to URLs.

```cms
inherits 'base'

function main()
    set('items',
        iterator.ofEntity(
            entities: < <@iterator/entity name: 'i', entity: 'wms/inventory', orderBy: '-id'> >,
            rows: 20
        )
    )
    page.render(page.get('./mainView'))
end-function

protected resource mainView
    <@page/container content: <@page/content
        title: <@page/title label: 'Inventory'>,
        table: <@page/data/table iterator: [items], group: 'list'>
    >>
end-resource
```

Key things:
- `inherits 'base'` pulls in the framework's HTML shell. No-op in
  cms-vercel (which auto-wraps), required by `.NET`.
- `set('name', value)` binds a variable. Reference as `[name]`.
- Page output flows through `page.render(<a qualifier tree>)`.
- `page.get('./resName')` loads a `resource` from the same file and
  evaluates it.
- `protected resource` means "not exposed as a URL," only `page.get`
  can read it.

### 3. Scripts (`script/`)

Shared functions, no URL. Called with `script.call`:

```cms
function fmtMoney(amount, currency)
    return concat(format([amount], '0.00'), ' ', [currency])
end-function
```

From elsewhere:
```cms
set('shown', script.call('utils/fmt:fmtMoney', 19.99, 'EUR'))
```

Path is relative to `script/`. So `'utils/fmt'` →
`app/script/utils/fmt.cms`. Suffix `:fnName` picks the function in
that file. `script.call('./helper', ...)` calls within the same file.

### 4. Qualifiers (`<@…>`)

Compile-time-known tagged values, like JSX components. They're how
pages declare UI:

```cms
<@page/container content: …>            # outer wrapper
<@page/content title: …, body: …>       # named slots; renders in order
<@page/title label: 'Foo'>              # <h1>Foo</h1>
<@page/html `<p>raw html</p>`>          # backticked = template string
<@page/data/table iterator: […], group: 'list'>
<@page/form method: 'POST', action: '…', content: …>
<@page/form/control label: '…', input: …>
<@page/input/text name: 'x', value: ''>
<@page/sidebar/link label: 'Home', url: '/', active: true>
<@url address: 'save', qs: <id: 42>>    # → /page/<current>/f/save?id=42
```

You can also define custom qualifiers under `qualifier/`. They're
functions that take props, return a qualifier tree. The runtime
renders unknown qualifier tags as
`<!-- TODO render: <@unknown/tag> -->` so you can grep for gaps.

## Variables and templates

```cms
set('greeting', 'hello')
set('name', 'world')
set('msg', concat([greeting], ' ', [name]))      # function call form
set('alt', resolveTemplate(`Hello {{ [name] }}`))  # backtick template form
```

`{{ expr }}` inside backticked strings is evaluated and stringified.
Backticks let you write multi-line HTML with embedded values, which
is the standard pattern for inline templates.

## Control flow

```cms
function main()
    set('items', iterator.ofEntity(entities: <…>, rows: 50))
    iterate [items]
        set('id', bo.pk([i]))
        set('name', bo.attr([i], 'name'))
        if eq([name], 'TARGET')
            set('found', [id])
            exit-iterate
        end-if
    end-iterate

    if isNull([found])
        page.call('error/404')
        exit-function
    end-if

    page.render(page.get('./view'))
end-function
```

- `iterate [iter] … end-iterate` walks rows; the entity's `name`
  attribute (defined on `<@iterator/entity name: 'i'>`) is bound
  inside.
- `exit-iterate` breaks; `exit-function` returns early.
- `if … else-if … else … end-if` is the conditional.
- `try … catch <var> … finally … end-try` for exception handling.

## The `where` predicate language

Used in `iterator.ofEntity(... where: '…')` and `bo.count(entity, '…')`.

```
status="OPEN" | status="PARTIAL"        # OR
is_billed=0 & qty>10                    # AND
status="OPEN" & is_billed=0             # compound
```

- Double quotes around string literals.
- `|` is OR, `&` is AND.
- Numeric comparisons (`=`, `>`, `<`, `>=`, `<=`) pass through.
- `is_*=0`/`=1` are coerced to `FALSE`/`TRUE` for boolean columns
  (the runtime knows from the BO's `dataType.Boolean`).
- Interpolate variables with `{[varName]}`: `'asn_id={[asn_id]}'`.

The cms-vercel runtime translates this to Postgres SQL automatically.

## Built-ins you'll see often

| Builtin | What it does |
|---|---|
| `set('x', v)` / `[x]` | bind / read variable |
| `concat(a, b, …)` | string concat (stringifies) |
| `formatString('{0} {1}', a, b)` | sprintf-like |
| `format(date, 'yyyy-MM-dd HH:mm:ss')` | date format |
| `eq/ne/lt/gt/lte/gte` | comparisons |
| `and/or/not` | booleans |
| `add/sub/mul/div/mod` | arithmetic |
| `sum([…])` | sum of args |
| `isNull/isNotNull` | nullable checks |
| `_onError(expr, default)` | catch + replace |
| `dbl(s)` | parse-double (0 on blank) |
| `lng(s)` | parse-long |
| `true() / false() / null()` | literal constants |
| `bo.attr([row], 'col')` | read a column from a BO row |
| `bo.pk([row])` | read the primary key |
| `bo.count(entity, where?)` | SELECT count(*) |
| `bo.quickLoad(entity, id, group: '*')` | load one row |
| `bo.tryLoad(entity, where: '…', bo: 'name')` | conditional load |
| `bo.create/setAttr/persist/delete` | write side |
| `iterator.ofEntity(entities: <…>, rows: N)` | SELECT … LIMIT N |
| `sql.fetch('SELECT …')` | raw read |
| `sql.execute('INSERT …')` | raw write |
| `page.render(qualifier)` | emit HTML |
| `page.get('./resource')` | load + eval a resource |
| `response.redirect('page:fn')` | 302 to a CaseMaster fn ref |
| `qs.getUntrusted('field')` | read query/form param |
| `session.get/set` | per-user session |
| `httpRequest.create/send/responseBody/responseStatus` | outbound HTTP |

Full list: [packages/runtime/API.md](https://github.com/LadFoxTom/Casemaster-Vercel/blob/main/packages/runtime/API.md).

## Where errors come from

A taxonomy so when the user pastes one you know what kind of fix it
needs (this is from a real session — see `notes/2026-05-08-error-taxonomy.md`):

| Error shape | What it means | Who fixes |
|---|---|---|
| `unimplemented call: foo` | builtin not in runtime yet | runtime PR (cms-vercel) |
| `function not found: foo` | name mismatch or wrong scope | `.cms` code or runtime routing |
| `page/x.cms:N:C: sql.execute: syntax error …` with the SQL shown | concat-built SQL has a hole | `.cms` code — add a NULL guard |
| `column "X" does not exist` | schema vs `.cms` mismatch | `.cms` code or DB migration |
| `DATABASE_URL is not set` from `/api?diag=1` showing `hasDbUrl: false` | env not loaded | `.env.local`, no quotes; or `vercel env add` |
| White page | `page.render` ran but produced empty | likely renderer gap or missing slot in `<@page/content>` |
| Visual differs from expected | CSS / shell / Bootstrap-version mismatch | check the default shell + `casemaster-prism` theme |

## Two non-obvious traps

1. **Boolean columns**: write `is_active=1` (not `is_active=true`).
   The predicate translator coerces the `0`/`1` for any attribute the
   BO declares as `dataType.Boolean`.
2. **SQL string literals must be escaped**: when building SQL via
   `concat`, double single-quotes (`replace([str], "'", "''")`) for
   user input. The runtime doesn't escape for you.

## Beyond this primer

- `docs.casemaster.io` is the source-of-truth doc site.
- `packages/runtime/API.md` in cms-vercel lists every builtin the
  runtime implements.
- `UNSUPPORTED.md` in cms-vercel lists what's *not* implemented yet.
- `notes/` in this repo captures small lessons from past sessions.

# Proposals

Longer-form plans for bigger pieces of work. The opposite of `notes/`:

- `notes/` = past decisions (what we did, why).
- `proposals/` = future plans (what we might do, how).

Use a proposal when:
- A feature spans multiple sessions.
- The work is big enough that the human wants to think before approving.
- You need to compare two or three approaches before picking one.

Use a note instead when:
- The decision is small enough to make in the current session.
- The change is already in code (write a note explaining *why* the
  code is shaped that way).

## Format

```markdown
# {Proposal title}

**Status**: draft | accepted | rejected | shipped
**Date**: 2026-MM-DD

## Goal

{One paragraph: what does this enable?}

## Approach

{The plan. Include trade-offs vs alternatives.}

## Risks

{What could go wrong?}

## Success criteria

{How do we know it worked?}
```

## Related

The cms-vercel repo's `proposals/` folder has examples for the
UI-modernisation work:
- `proposals/AB-ui-package.md` (the casemaster-prism scope)
- `proposals/C-spa-bridge.md` (the casemaster-bridge scope)

Read those if you want to see what a thorough proposal looks like.

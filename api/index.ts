// Vercel Function entry point. Three lines — the runtime does the rest.
// Add config options here when you need them (theme, loaderHook, onError…).
import { createHandler } from 'cms-vercel';

// `ui: 'pro'` injects the casemaster-prism CSS theme + JS enhancers into
// both the default and maintenance shells. `uiBase` points at our vendored
// copy in public/lib/prism/ (prism isn't on npm yet, so we built it from
// the github repo and committed dist into public/). See
// https://github.com/LadFoxTom/casemaster-prism.
export default createHandler({
    ui: 'pro',
    uiBase: '/static/lib/prism',
});

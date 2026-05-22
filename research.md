# Research: Warning cleanup for unused vars/imports

## Summary
ESLint is authoritative for unused-variable/import cleanup; in this stack, primary rule is `@typescript-eslint/no-unused-vars` (with base `no-unused-vars` disabled), not ad-hoc edits. 
For Next.js App Router, keep `"use client"` only where interactivity, hooks, or browser APIs exist; client boundaries pull whole dependency subtree into client bundle, so import cleanup must not accidentally shift server/client intent. 
React 19 + TypeScript `jsx: "react-jsx"` means JSX no longer needs `import React` for scope, but side-effect imports and client-boundary imports still need manual safety checks before deletion.

## Findings
1. **Core lint rule behavior** — `no-unused-vars` flags unused local variables, functions, and parameters; it documents what counts as usage and supports options like `vars`, `args`, `caughtErrors`, and ignore patterns. [Source](https://eslint.org/docs/latest/rules/no-unused-vars)
2. **TypeScript ESLint extension is required in TS** — `@typescript-eslint/no-unused-vars` is the TS-aware extension of ESLint core, and official guidance shows disabling core `no-unused-vars` then enabling `@typescript-eslint/no-unused-vars`. It adds TS-specific handling and options including optional automatic import removal (`enableAutofixRemoval.imports`) with caution for side-effect imports. [Source](https://typescript-eslint.io/rules/no-unused-vars/)
3. **Next.js ESLint preset in project setup is aligned** — Next.js docs say `eslint-config-next` bundles recommended React/React Hooks/Next rules; TypeScript projects should add `eslint-config-next/typescript` and notes these rules are based on `plugin:@typescript-eslint/recommended`. [Source](https://nextjs.org/docs/app/api-reference/config/eslint)
4. **Client boundary import scope is explicit** — Official Next docs define `"use client"` as top-of-file marker that changes module graph; all imports/transitive modules of that file are included in client bundle, and many non-interactive code paths should stay server components. [Source](https://nextjs.org/docs/app/api-reference/directives/use-client)
5. **Server/client split supports safe cleanup decisions** — Next.js Server/Client guide lists when to keep component server-side (data fetching, secret usage, no hooks) vs client-side (state/events/hooks/browser APIs), helping avoid removing imports from files accidentally required by client-only behavior. [Source](https://nextjs.org/docs/app/getting-started/server-and-client-components)
6. **React import cleanup context** — React 19 upgrade guide says new JSX transform is required and warnings appear if outdated transform used, with automatic transform providing React runtime injection; this supports removing JSX-scope `React` imports when using modern transform. [Source](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)
7. **Why unused React imports exist** — React transform blog explains new JSX transform auto-imports runtime functions, so `import React from 'react'` is often unnecessary for JSX-only files. [Source](https://legacy.reactjs.org/blog/2020/09/22/introducing-the-new-jsx-transform.html)
8. **TypeScript compile-level alternatives exist** — `noUnusedLocals` and `noUnusedParameters` can also report unused declarations (with `_` exempt for parameters), but project tsconfig currently does not enable them; enabling adds overlap with ESLint checks. [Source](https://www.typescriptlang.org/tsconfig/noUnusedLocals.html) [Source](https://www.typescriptlang.org/tsconfig/noUnusedParameters.html)

## Sources
- Kept: ESLint `no-unused-vars` rule docs — defines scope/semantics of unused-variable warnings. https://eslint.org/docs/latest/rules/no-unused-vars
- Kept: TypeScript ESLint `no-unused-vars` docs — TS-safe rule setup and extension guidance. https://typescript-eslint.io/rules/no-unused-vars/
- Kept: Next.js ESLint config docs — authoritative on default configs and TS integration. https://nextjs.org/docs/app/api-reference/config/eslint
- Kept: Next.js `use client` directive docs — authoritative boundary/import semantics. https://nextjs.org/docs/app/api-reference/directives/use-client
- Kept: Next.js Server and Client Components docs — decision criteria for client components and import boundaries. https://nextjs.org/docs/app/getting-started/server-and-client-components
- Kept: React 19 upgrade guide — confirms modern JSX transform requirement in React 19. https://react.dev/blog/2024/04/25/react-19-upgrade-guide
- Kept: Legacy React JSX transform announcement — explains `import React` no longer required for JSX. https://legacy.reactjs.org/blog/2020/09/22/introducing-the-new-jsx-transform.html
- Kept: TypeScript tsconfig noUnusedLocals. https://www.typescriptlang.org/tsconfig/noUnusedLocals.html
- Kept: TypeScript tsconfig noUnusedParameters. https://www.typescriptlang.org/tsconfig/noUnusedParameters.html
- Dropped: react.dev mirror pages and npm package pages for plugin internals — secondary/indirect sources vs official API docs. (e.g., npm/issue pages)

## Gaps
- No local lint run in this pass; exact warning list (files/rules + line numbers) still missing, needed before edits.
- Need file-level audit for side-effect-only imports (`import 'x'`) and client-boundary-shared modules before enabling automatic import deletion.
- Need explicit decision if lint/TypeScript both should enforce unused checks or only ESLint to avoid duplicate/noisy failures.

## Supervisor coordination
No blocked decisions; no supervisor handoff needed.

This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done. For UI work, also run the design-system violation check in [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md#10-verifying-compliance).

## Design system

**Before creating or changing any UI, read [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md).** It defines the color roles, typography, shape, and component catalog. The visual reference is the Drape design-system sheet and its live version is the gallery in `src/app/design-system.tsx` (route `/design-system`).

Colors are configured in three layers: `src/palette.json` (raw hex) -> `src/colors.js` (semantic roles) -> `tailwind.config.js` (exposes both as Tailwind utilities).

- Style with **semantic classes only**: `text-foreground`, `bg-surface`, `bg-background`, `bg-primary` + `text-primary-foreground`, `border-border` (controls), `border-divider` (separators), `bg-backdrop opacity-40` (modal scrim), `bg-disabled`. Never use raw palette classes (`bg-violet`), Tailwind default colors (`bg-gray-100`), arbitrary values (`bg-[#593BE8]`), or hex literals in UI code.
- Colors needed as prop values (icons, `placeholderTextColor`) come from `import colors from "@/colors"`.
- Reuse components from `@/design-system/components` (`Typography`, `Button`, `Chip`, `ColorSwatch`, `SearchField`, `GarmentCard`, `ListRow`, `ProductTile`, `TabBar`, `Section`). Do not recreate them or add a third-party UI library. New components go in `src/design-system/`, follow the checklist in DESIGN_SYSTEM.md, and get an example in the gallery (`src/app/design-system.tsx`).
- Render text with `<Typography variant="title | heading | body | caption">`; the typeface is Inter.
- Need a color that has no role? Add the hex to `src/palette.json`, then assign a role in `src/colors.js`. Do not hardcode it. Restart Metro with `npx expo start --clear` after changing either file.
- Verify with the grep in DESIGN_SYSTEM.md section 10 (expected: no matches) in addition to lint and typecheck.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

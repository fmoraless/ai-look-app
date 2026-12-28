# Drape design system

Single source of truth for how this app looks. **Read this before creating or
changing any UI.** The visual reference is the Drape design-system sheet; the
living implementation is the gallery at `src/app/index.tsx`.

## 1. Hard rules (for agents)

1. **Use semantic color classes only** (`bg-primary`, `text-foreground`,
   `border-border`, ...). Never use raw palette classes (`bg-violet`,
   `text-ink`), Tailwind default colors (`bg-gray-100`, `text-black`), arbitrary
   values (`bg-[#593BE8]`), or hex/rgb literals in UI code.
2. **Never create a component that duplicates an existing one.** Check section 6
   first and import from `@/design-system/components`.
3. **Every new component lives in `src/design-system/`** and follows the
   checklist in section 8.
4. **Need a color that does not exist?** Do not hardcode it. Add the hex to
   `src/palette.json`, then assign a role in `src/colors.js` (section 3). Ask
   the user if the role is ambiguous.
5. **Icons and other props that need a color value** (not a class) import the
   role: `import colors from "@/colors"` -> `color={colors.foreground}`.
6. **Do not edit `ios/` or `android/`**, and do not add a UI library (Gluestack,
   React Native Paper, etc.). This design system is the UI library.
7. After UI changes run `npx tsc --noEmit`, `npx expo lint`, and the violation
   check in section 10.

## 2. Architecture

```
src/palette.json   raw hex values, named by what they look like
        |
src/colors.js      semantic roles, named by what they are for  (-> palette)
        |
tailwind.config.js reads both and exposes every entry as a utility class
        |
src/design-system/components.tsx   components use semantic classes only
```

- `palette.json` keys become raw utilities (`bg-violet`). **They exist for the
  config and the gallery, not for components.**
- `colors.js` keys become semantic utilities. camelCase becomes kebab-case:
  `primaryForeground` -> `text-primary-foreground`,
  `foregroundMuted` -> `text-foreground-muted`.
- Every role works with every color utility, for example `bg-*`, `text-*`,
  `border-*`, `fill-*`, `stroke-*`. Use the one that matches the table in
  section 3.
- Restart Metro with `npx expo start --clear` after editing `palette.json` or
  `colors.js`; Tailwind classes are generated at bundle time.
- Only a light theme is defined. There are no dark-mode variants; do not add
  `dark:` classes unless a dark palette is designed first.

## 3. Color roles

Pick the role by **what the element is**, not by how it looks.

| Element                                        | Class                                 | Role                 | Palette  | Hex       |
| ---------------------------------------------- | ------------------------------------- | -------------------- | -------- | --------- |
| Screen background                              | `bg-background`                       | `background`         | `snow`   | `#F8F7FC` |
| Panels, cards, inputs, tab bar, sheets         | `bg-surface`                          | `surface`            | `white`  | `#FFFFFF` |
| Photo / product image placeholder              | `bg-media`                            | `media`              | `sand`   | `#EAE6E3` |
| Text and icons (default)                       | `text-foreground`                     | `foreground`         | `ink`    | `#201D30` |
| Secondary text, captions, placeholders         | `text-foreground-muted`               | `foregroundMuted`    | `slate`  | `#67647A` |
| Brand actions: primary button, selected chip   | `bg-primary` (+ `border-primary`)     | `primary`            | `violet` | `#593BE8` |
| Content on a primary fill                      | `text-primary-foreground`             | `primaryForeground`  | `white`  | `#FFFFFF` |
| Active / accent text and icons (active tab)    | `text-primary`                        | `primary`            | `violet` | `#593BE8` |
| Soft highlight fill (selected row, tinted tag) | `bg-primary-soft`                     | `primarySoft`        | `lilac`  | `#EEEAFE` |
| Controls: outline of buttons, chips, fields    | `border-border`                       | `border`             | `line`   | `#E6E4EF` |
| Separators between content                     | `border-divider` or `h-px bg-divider` | `divider`            | `line`   | `#E6E4EF` |
| Modal backdrop (scrim)                         | `bg-backdrop opacity-40`              | `backdrop`           | `ink`    | `#201D30` |
| Disabled control fill and outline              | `bg-disabled` / `border-disabled`     | `disabled`           | `fog`    | `#E2E0E9` |
| Content on a disabled control                  | `text-disabled-foreground`            | `disabledForeground` | `silver` | `#9692A8` |
| Error messages                                 | `text-danger`                         | `danger`             | `danger` | `#C2344A` |

Notes:

- **Controls vs separators:** outlining something interactive is `border-border`;
  a hairline between rows or sections is `border-divider`. They share a hex today
  but are different roles so they can diverge later. Do not swap them.
- **Backdrop:** `opacity` fades the whole view, so render the backdrop as its
  own absolutely-positioned sibling layer behind the sheet, never as a wrapper
  around the content: `<Pressable className="absolute inset-0 bg-backdrop opacity-40" />`.
- **Primary:** a filled primary surface always pairs with
  `text-primary-foreground`. Never put `text-foreground` on `bg-primary`.
- **Disabled:** use all three disabled roles together, as `Button` does.
- **Raw palette colors without a role** (`cream`, `brown`, `denim`, `sage`) are
  garment/data colors. They are product data (see `ColorSwatch`), not UI colors,
  and must not be used for chrome.

### Icon and prop colors

Classes cannot style `lucide-react-native` props, so pass role values:

| Icon context             | Value                       |
| ------------------------ | --------------------------- |
| Default                  | `colors.foreground`         |
| Secondary (search glyph) | `colors.foregroundMuted`    |
| Active tab / saved heart | `colors.primary`            |
| On primary fill          | `colors.primaryForeground`  |
| Disabled                 | `colors.disabledForeground` |
| `placeholderTextColor`   | `colors.foregroundMuted`    |

## 4. Typography

Typeface: **Inter**, loaded in `src/app/_layout.tsx`. Weights come from font
family classes, not `fontWeight`:

| Class           | Face                |
| --------------- | ------------------- |
| `font-inter`    | Inter 400 (regular) |
| `font-medium`   | Inter 500           |
| `font-semibold` | Inter 600           |
| `font-bold`     | Inter 700           |

Always render text with `<Typography>` and a `variant`; add a `className` only
for layout or a weight/color override from the tables above.

| Variant   | Size / line | Weight   | Color                   | Use                                   |
| --------- | ----------- | -------- | ----------------------- | ------------------------------------- |
| `title`   | 24 / 31     | semibold | `text-foreground`       | Screen titles ("My wardrobe")         |
| `heading` | 18 / 25     | semibold | `text-foreground`       | Section headings ("Sunday brunch")    |
| `body`    | 15 / 22     | regular  | `text-foreground`       | Default text, names, labels           |
| `caption` | 13 / 19     | regular  | `text-foreground-muted` | Counts, hints, metadata ("86 pieces") |

The only other sizes are `text-[11px] leading-[15px]` for tab bar labels and the
28 px italic bold "Drape" wordmark in the gallery header. Do not introduce more.
Copy is sentence case ("Create my closet", not "Create My Closet").

## 5. Shape, spacing, icons

**Radius**

| Class          | Use                                               |
| -------------- | ------------------------------------------------- |
| `rounded-xl`   | Buttons, search field                             |
| `rounded-2xl`  | Cards, image tiles, tab bar, swatch previews      |
| `rounded-full` | Chips, color swatches, badges                     |
| 9 px           | List-row thumbnail (inline style, `ListRow` only) |

**Touch targets:** nothing interactive is smaller than 40 px tall. Buttons and
fields are `min-h-[48px]`, chips `min-h-[40px]`, list rows `min-h-[64px]`, tab
items `min-h-[52px]`, icon-only buttons 44 x 44 (`h-11 w-11`).

**Spacing:** screen horizontal padding 24 (`px-6`), section vertical padding
`py-6`, `gap-3` between stacked buttons and chips, `gap-4` between swatches,
`mt-2` between an image and its caption. Stick to Tailwind's 4 px scale.

**Icons:** `lucide-react-native` only, `strokeWidth={1.7}` (2.5 for the check
badge). Sizes: 18 inline in buttons, 19 in fields and list chevrons, 20 in the
tab bar, 21 for the heart overlay. Filled icons (saved heart) use
`fill={colors.primary}`; unfilled use `fill="transparent"`.

**Images:** `expo-image` (`Image`), `contentFit="cover"`, on a `bg-media`
placeholder with `overflow-hidden` and the radius of the container.

## 6. Component catalog

Import everything from `@/design-system/components`.

| Component     | Props                                                                               | Use it for                                                        |
| ------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `Typography`  | `variant` (`title` \| `heading` \| `body` \| `caption`), Text props                 | All text                                                          |
| `Button`      | `label`, `variant` (`primary` \| `secondary`), `arrow`, `disabled`, Pressable props | Actions. One primary per screen; `arrow` only for forward actions |
| `Chip`        | `label`, `selected`, `onPress`                                                      | Filters and category selection ("All", "Tops", "Dresses")         |
| `ColorSwatch` | `label`, `color`, `selected`, `onPress`                                             | Choosing a garment color or material. `color` is data, not a role |
| `SearchField` | TextInput props                                                                     | Search inputs ("Search closet")                                   |
| `GarmentCard` | `name`, `image`, `saved`, `onToggleSaved`                                           | A garment with a save heart, in a two-up row                      |
| `ListRow`     | `name`, `image`, `onPress`                                                          | A tappable row with thumbnail and chevron                         |
| `ProductTile` | `image`, `label`                                                                    | Image-only tile in a 3-column grid                                |
| `TabBar<T>`   | `items` (`{ key, label, icon }[]`), `selected`, `onSelect`                          | Bottom navigation, 4 items                                        |
| `Section`     | `title`, `children`                                                                 | A titled block separated by a divider                             |
| `TextField`   | `label`, `icon`, `secure`, `hint`, TextInput props                                  | Labeled form inputs (email, password with show/hide, name)        |

State is always **controlled by the caller** (`selected`, `saved`, `value`).
Components never own business state.

Layout patterns from the reference:

- Two garment cards side by side: `flex-row gap-3`, each card `flex-1`.
- Product grid: three columns, `w-[32%]` tiles with `gap-[2%]`.
- Icons grid and swatch row: `flex-row flex-wrap`.

## 7. Accessibility baseline

- Every `Pressable` sets `accessibilityRole` (`button`, `tab`) and, when state
  matters, `accessibilityState` (`selected`, `disabled`).
- Icon-only controls and swatches set `accessibilityLabel` ("Save Leather
  jacket", "Denim").
- Images that carry meaning set `accessibilityLabel` with `accessibilityRole="image"`.
- Selection is never conveyed by color alone: chips change fill and text color,
  swatches add a check badge, tabs change icon and label.

## 8. Checklist for a new component

1. Search section 6. Compose existing components before writing a new one.
2. Add it to `src/design-system/components.tsx` (or a new file in
   `src/design-system/` re-exported from it if the file grows large).
3. Style with semantic classes from section 3 and sizes from sections 4 and 5.
   No hex, no raw palette classes, no inline color styles. The only allowed
   inline color is data passed in by props (like `ColorSwatch`).
4. Props are typed, state is controlled, `Pressable`s meet section 7 and the
   40 px minimum.
5. Icon colors come from `colors` (`@/colors`).
6. Add an example to the gallery (`src/app/design-system.tsx`) and a row to section 6.
7. Run the verification in section 10.

## 9. Changing or adding colors

- **Re-theme a role:** change which palette entry it points to in `src/colors.js`.
- **Change a brand color everywhere:** change the hex in `src/palette.json`.
- **New role:** add `roleName: palette.something` to `src/colors.js`, add a row
  to section 3, and use it as `bg-role-name` / `text-role-name`.
- **New raw color:** add it to `src/palette.json` first; roles may only
  reference palette entries.
- Role names describe purpose (`divider`, `backdrop`), never appearance
  (`lightGray`).

## 10. Verifying compliance

Find raw palette classes, Tailwind default colors, and hex literals in UI code.
Expected output: **no matches**.

```bash
grep -rnE "\b(bg|text|border|fill|stroke|ring|divide|outline|shadow|placeholder|decoration|accent|caret)-(violet|lilac|ink|slate|line|white|black|snow|fog|silver|sand|cream|brown|denim|sage|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|purple|fuchsia|pink|rose)(-[0-9]+)?\b|#[0-9A-Fa-f]{3,8}\b" src/design-system src/app
```

The only allowed exceptions are in the gallery: `src/app/design-system.tsx` imports
`palette.json` to display raw swatches and garment colors as data.

Then run `npx tsc --noEmit` and `npx expo lint`.

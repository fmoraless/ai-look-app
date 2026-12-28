const palette = require("./palette.json");

// Semantic roles. Components use these names; only this file maps them to
// palette values, so re-theming means editing here (or in palette.json).
module.exports = {
  primary: palette.violet,
  primaryForeground: palette.white,
  primarySoft: palette.lilac,

  background: palette.snow,
  surface: palette.white,
  media: palette.sand,

  foreground: palette.ink,
  foregroundMuted: palette.slate,

  border: palette.line,
  // Unselected checkbox / radio rings, which must stay visible on surface.
  borderStrong: palette.mist,
  divider: palette.line,

  // Modal scrim. Always paired with opacity (bg-backdrop opacity-40).
  backdrop: palette.ink,

  // Error messages and destructive text. Pair with bg-surface, never on a fill.
  danger: palette.danger,

  disabled: palette.fog,
  disabledForeground: palette.silver,
};

/** @type {import('tailwindcss').Config} */
const palette = require("./src/palette.json");
const colors = require("./src/colors");

// primaryForeground -> primary-foreground, so it reads as bg-primary-foreground
const toKebab = (name) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const semantic = Object.fromEntries(
  Object.entries(colors).map(([name, value]) => [toKebab(name), value]),
);

module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      // Raw values (bg-violet) and semantic roles (bg-primary) are both utilities.
      colors: { ...palette, ...semantic },
      fontFamily: {
        inter: ["Inter_400Regular"],
        medium: ["Inter_500Medium"],
        semibold: ["Inter_600SemiBold"],
        bold: ["Inter_700Bold"],
      },
    },
  },
  plugins: [],
};

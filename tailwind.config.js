import daisyui from "daisyui";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          red: "#E10600",
          black: "#0B0B0B",
          charcoal: "#2A2A2A",
          white: "#FFFFFF",
          softRed: "#FF6B6B",
        },
      },
      fontFamily: {
        prompt: ["Prompt", "sans-serif"],
        montserrat: ["Montserrat", "sans-serif"],
      },
    },
  },
  plugins: [daisyui],
  daisyui: { themes: ["dark"] },
};

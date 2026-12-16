/** @type {import('tailwindcss').Config} */
import typography from "@tailwindcss/typography";

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  // safelist: [
  //   {
  //     pattern: /ql-indent-\d+/,
  //   },
  // ],
  theme: {
    extend: {
      colors: {
        // P2A: opt-in semantic roles; existing utility meanings remain unchanged.
        us27: {
          brand: "#16075a",
          accent: "#fde047", // Provisional light yellow from yellow-300.
          surface: "#ffffff",
          ink: "#0f172a",
          muted: "#475569",
          line: "#cbd5e1",
        },
        customPink: "#BE185D",
        customBlue: "#16075a",
        customEmerald: "#047857",
        customFuchsia: "#86198F",
        customYellow: "#EAB308",
        customViolet: "#5B21B6",
        customGrey: "#1F2937",
        customPurple: "#581C87",
        customCyan: "#155E75",
        indigo: {
          500: "#6366F1",
          600: "#4F46E5",
          // Add other shades as needed
        },
      },
      fontFamily: {
        us27: ["Arial", "Helvetica", "sans-serif"],
        custom: ["Montserrat", "sans-serif"],
      },
      boxShadow: {
        text: "1px 1px 2px rgba(0, 0, 0, 0.3)",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        scrollX: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-100%)" }, // Adjust based on how many items you show
        },
      },
      animation: {
        "fade-in": "fade-in 0.5s ease-out",
        "scroll-x": "scrollX 20s linear infinite", // adjust speed as needed
      },
    },
  },
  variants: {
    extend: {
      ringColor: ["focus"],
      borderColor: ["focus"],
    },
  },
  plugins: [typography],
};

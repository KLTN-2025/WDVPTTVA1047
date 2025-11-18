/** @type {import('tailwindcss').Config} */
/* index.css */

export default {
  darkMode: "class", // Enable dark mode with class strategy
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Cinema theme colors - Modern gradient palette
        cinema: {
          primary: "#0F172A", // Deep navy blue
          secondary: "#1E293B", // Darker slate
          accent: "#F97316", // Vibrant orange
          gold: "#FBBF24", // Warm gold
          silver: "#94A3B8", // Cool silver
          light: "#F8FAFC", // Light gray
        },
        content: "#64748B",
        accent: "#F1F5F9",
        background: "#FFFFFF",
      },
      fontFamily: {
        sans: ["Nunito", "ui-sans-serif", "system-ui"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "cinema-gradient":
          "linear-gradient(135deg, #F97316 0%, #EA580C 50%, #DC2626 100%)",
        "dark-gradient":
          "linear-gradient(135deg, #0F172A 0%, #1E293B 50%, #334155 100%)",
      },
      boxShadow: {
        cinema: "0 10px 40px rgba(249, 115, 22, 0.3)",
        "cinema-lg": "0 20px 60px rgba(249, 115, 22, 0.4)",
      },
    },
  },
  plugins: [],
};

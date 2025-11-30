import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "var(--background)",
                foreground: "var(--foreground)",
                primary: {
                    DEFAULT: "#FFD300", // Yellow from reference
                    hover: "#E6BE00",
                },
                dark: {
                    900: "#000000",
                    800: "#0F0F0F",
                    700: "#1A1A1A",
                    600: "#2A2A2A",
                },
                light: {
                    100: "#FFFFFF",
                    200: "#F5F5F5",
                    300: "#E0E0E0",
                }
            },
            fontFamily: {
                sans: ["var(--font-inter)", "sans-serif"],
                heading: ["var(--font-outfit)", "sans-serif"],
            },
        },
    },
    plugins: [],
};
export default config;

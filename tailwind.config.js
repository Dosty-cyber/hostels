/** @type {import('tailwindcss').Config} */
module.exports = {
    // NOTE: Update this to include the paths to all files that contain Nativewind classes.
    content: ["./app/**/*.{js,jsx,ts,tsx}","./components/**/*.{js,jsx,ts,tsx}"],
    presets: [require("nativewind/preset")],
    theme: {
        extend: {
            fontFamily: {
                "rubik": ['Rubik-Regular', 'sans-serif'],
                "rubik-bold": ["Rubik-Bold", "sans-serif"],
                "rubik-extrabold": ["Rubik-Extrabold", "sans-serif"],
                "rubik-semibold": ["Rubik-SemiBold", "sans-serif"],
                "rubik-medium": ["Rubik-Medium", "sans-serif"],
                "rubik-light": ["Rubik-Light", "sans-serif"],
            },
            colors: {
                "primary": {
                    100: '#A08C740A',
                    200: '#A08C741A',
                    300: '#A08C74',
                },
                accent: {
                    100: '#FBFBFB'
                },
                black: {
                    DEFAULT: '#000000',
                    100: '#8C8E98',
                    200: '#666876',
                    300: '#191d31',
                },
                danger: '#F75555'
            }
        },
    },
    plugins: [],
}

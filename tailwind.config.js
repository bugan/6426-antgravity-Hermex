/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#F29849',
          dark: '#E28634',
          light: '#FFDAB8',
        },
        secondary: {
          DEFAULT: '#1D2F40',
          dark: '#23384D',
          light: '#2E4B66',
        },
        neutral: {
          background: '#FBFBFB',
          text: '#444444',
          divisor: '#F2F2F2',
          details: '#E7E7E7',
          white: '#FFFFFF',
          black: '#000000',
        },
        feedback: {
          positive: '#6EDC3B',
          negative: '#FF3F48',
          attention: '#FFD400',
        },
        'color-focus': '#FF00D0',
      },
      fontFamily: {
        exo: ['"Exo 2"', 'sans-serif'],
        exo2: ['"Exo 2"', 'sans-serif'],
        inter: ['"Inter"', 'sans-serif'],
        chakra: ['"Chakra Petch"', 'sans-serif'],
        worksans: ['"Work Sans"', 'sans-serif'],
      },
      fontSize: {
        'body-sm': ['13px', '1.2'],
        'body-md': ['16px', '1.2'],
        'body-lg': ['20px', '1.2'],
        'heading-xs': ['25px', '1.25'],
        'heading-sm': ['31px', '1.25'],
        'heading-md': ['39px', '1.25'],
      },
      spacing: {
        xxs: '4px',
        xs: '8px',
        sm: '12px',
        md: '16px',
        lg: '32px',
        xl: '40px',
      },
      boxShadow: {
        'elevation-1': '0 0 10px rgba(132,132,132,0.10)',
        'elevation-2': '0 0 20px rgba(132,132,132,0.20)',
        'elevation-3': '0 0 30px rgba(132,132,132,0.25)',
      },
      borderRadius: {
        xs: '4px',
        modal: '16px',
      }
    },
  },
  plugins: [],
}

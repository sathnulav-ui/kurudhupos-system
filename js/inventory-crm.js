// Tailwind Custom Theme Configuration (cinnamon & espresso palettes)
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: {
            sans: ['Inter', 'Noto Sans Sinhala', 'system-ui', 'sans-serif'],
          },
          colors: {
            cinnamon: {
              50: '#FDF7F2',
              100: '#F9EBDD',
              200: '#F1D2B6',
              300: '#E5B285',
              400: '#D6894E',
              500: '#B86228',
              600: '#9A4A1C',
              700: '#7D3916',
              800: '#642F16',
              900: '#4F2614',
            },
            espresso: {
              950: '#120F0D',
              900: '#1A1512',
              800: '#241D19',
              700: '#322923',
              600: '#463A32',
            }
          }
        }
      }
    };


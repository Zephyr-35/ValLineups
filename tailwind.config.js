/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      colors: {
        // 深色 Valorant 风格
        valbg: '#0f1923',
        valcard: '#1a242f',
        valcard2: '#22303d',
        valaccent: '#ff4655',
        valaccent2: '#ff6873',
        valtext: '#ece8e1',
        valmuted: '#8b96a3'
      },
      fontFamily: {
        sans: ['"Tahoma"', '"PingFang SC"', '"Microsoft YaHei"', 'system-ui', 'sans-serif']
      },
      maxWidth: {
        content: '1200px'
      }
    }
  },
  plugins: []
}

export default {
  content: ['./index.html', './assets/*.js'],
  theme: {
    extend: {
      colors: {
        oshiroi: '#FAF6F8', // 白粉
        sakura: '#F3E6EB', // 淡櫻
        fuji: '#6A4F86', // 藤紫
        plum: '#432348', // 濃紫（主色）
        beni: '#B8283F', // 京紅
        kin: '#E2B65B', // 金箔
        ink: '#2B1B2E',
        cardBg: '#FFFFFF',
      },
      fontFamily: {
        sans: ['"Noto Sans TC"', 'sans-serif'],
        serif: ['"Noto Serif TC"', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(67, 35, 72, 0.06)',
        fab: '0 8px 24px -4px rgba(184, 40, 63, 0.45)',
        'bottom-nav': '0 -4px 20px rgba(67, 35, 72, 0.08)',
      },
    },
  },
};

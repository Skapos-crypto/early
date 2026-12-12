export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { canvas: '#09090B', surface: '#131316', elevated: '#1C1C21', pressed: '#26262D', hairline: '#27272E', fire: '#FF5A1F', fireborder: '#FF5A1F40', mint: '#34D399', t1: '#FAFAFA', t2: '#A1A1AA', t3: '#6B6B76' },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'], mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'] },
    },
  },
}

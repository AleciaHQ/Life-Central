export function applyTheme(theme: string, palette = 'ocean', font = 'poppins', background = 'tint') {
  const d = document.documentElement.dataset;
  d.theme = theme;
  d.palette = palette;
  d.font = font;
  d.bg = background;
}

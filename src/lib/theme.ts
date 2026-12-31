export function applyTheme(theme: string, palette = 'blush', font = 'poppins', extras: Record<string, string> = {}) {
  const el = document.documentElement;
  Object.assign(el.dataset, {
    theme,
    palette,
    font,
    bg: extras.background ?? 'white',
    size: extras.size ?? 'normal',
    glass: extras.glass ?? 'frosted',
    backdrop: extras.backdrop ?? 'circles',
  });
  if (extras.accent) el.style.setProperty('--accent', extras.accent);
  else el.style.removeProperty('--accent');
}

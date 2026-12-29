export function applyTheme(theme: string, palette = 'olive', font = 'system', extras: Record<string, string> = {}) {
  const el = document.documentElement;
  Object.assign(el.dataset, { theme, palette, font, bg: extras.background ?? 'tint', size: extras.size ?? 'normal' });
  if (extras.accent) el.style.setProperty('--accent', extras.accent);
  else el.style.removeProperty('--accent');
}

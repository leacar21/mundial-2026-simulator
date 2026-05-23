export function flagUrl(code: string): string {
  return `https://flagcdn.com/w80/${code}.png`;
}

export function flagEmoji(code: string): string {
  // Map 2-letter ISO code to regional indicator emoji
  const clean = code.split('-')[0].toUpperCase();
  return clean
    .split('')
    .map(c => String.fromCodePoint(0x1f1e6 + c.charCodeAt(0) - 65))
    .join('');
}

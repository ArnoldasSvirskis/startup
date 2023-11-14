export function normalizeAddress(address: string): string {
  if (!address) return '';
  
  return address
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/\s*,\s*/g, ', ')
    .replace(/,\s*(sav\.|r\.)/gi, '')
    .trim();
}

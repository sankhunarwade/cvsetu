export function getFontClass(fontFamily) {
  switch (fontFamily) {
    case 'jakarta':
      return 'font-resume-jakarta';
    case 'serif':
      return 'font-resume-serif';
    case 'mono':
      return 'font-resume-mono';
    case 'sans':
    default:
      return 'font-resume-sans';
  }
}

export function getSpacingTokens(spacing) {
  switch (spacing) {
    case 'compact':
      return {
        pagePad: 'p-[12mm]',
        sectionGap: 'space-y-3',
        itemGap: 'space-y-2',
        bodyText: 'text-[10px] leading-[1.42]',
        headingText: 'text-[10.5px]',
        bulletGap: 'space-y-0.5',
      };
    case 'relaxed':
      return {
        pagePad: 'p-[16mm]',
        sectionGap: 'space-y-5',
        itemGap: 'space-y-3.5',
        bodyText: 'text-[11px] leading-[1.55]',
        headingText: 'text-[11.5px]',
        bulletGap: 'space-y-1.5',
      };
    case 'normal':
    default:
      return {
        pagePad: 'p-[14mm]',
        sectionGap: 'space-y-4',
        itemGap: 'space-y-2.5',
        bodyText: 'text-[10.5px] leading-[1.48]',
        headingText: 'text-[11px]',
        bulletGap: 'space-y-1',
      };
  }
}

export function getInitials(fullName = '') {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'YN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getContactItems(personal = {}) {
  const items = [];
  if (personal.email) items.push({ key: 'email', label: personal.email });
  if (personal.phone) items.push({ key: 'phone', label: personal.phone });
  if (personal.location) items.push({ key: 'location', label: personal.location });
  if (personal.website) items.push({ key: 'website', label: personal.website });
  if (personal.linkedin) items.push({ key: 'linkedin', label: personal.linkedin });
  if (personal.github) items.push({ key: 'github', label: personal.github });
  return items;
}

export function hasItems(arr) {
  return Array.isArray(arr) && arr.length > 0;
}

export function hexToRgba(hex, alpha = 0.08) {
  const clean = (hex || '#4f46e5').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(79, 70, 229, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

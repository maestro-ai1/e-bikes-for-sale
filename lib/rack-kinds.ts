import type { Product } from '@/lib/types';

const isGear = (p: Product): boolean => p.category === 'accessories' || p.category === 'parts';

/** A car-mounted bike rack, or the number plate holder that goes with one (read from the product name). */
export const isBikeRack = (p: Product): boolean => isGear(p) && /\b(tow ?ball|hitch|roof)\b[^|]*\brack\b|number plate holder/i.test(p.name);

/** A child seat that carries a child on an adult's bike. Spare footrests are not seats. */
export const isChildSeat = (p: Product): boolean => isGear(p) && /\b(baby|child|kids?)\b[^|]*\bseat\b/i.test(p.name) && /baby seat|kids seat|child seat/i.test(p.name);

export interface RackKind { roof: boolean; plate: boolean; towball: boolean; hitch: boolean; bikes: number }

export function rackKind(p: Product): RackKind {
  const n = p.name.toLowerCase();
  const m = n.match(/(\d)\s*[- ]?bike\b/);
  return { roof: /roof/.test(n), plate: /number plate/.test(n), towball: /tow ?ball/.test(n), hitch: /hitch/.test(n), bikes: m ? Number(m[1]) : 0 };
}

export const isFrontSeat = (p: Product): boolean => /handlebar|shotgun/i.test(p.name);

/** A keyword about a kind of rack or seat only goes on a product of that kind. */
export function rackKeywordFits(p: Product, kw: string): boolean {
  const k = kw.toLowerCase();
  const brand = p.brand.toLowerCase();
  for (const b of ['yakima', 'thule', 'buzzrack', 'ezigrip', 'hamax']) if (new RegExp('\\b' + b + '\\b').test(k) && !brand.includes(b)) return false;
  if (isChildSeat(p)) {
    const front = isFrontSeat(p);
    if (/\bfront\b/.test(k) && !front) return false;
    if (/\brear\b/.test(k) && front) return false;
    if (/mountain/.test(k) && !front) return false;
    return /seat/.test(k);
  }
  if (isBikeRack(p)) {
    const r = rackKind(p);
    if (!/rack|number plate/.test(k)) return false;
    if (/roof/.test(k) && !r.roof) return false;
    if (/tow ?bar|tow ?ball|hitch/.test(k) && (r.roof || r.plate)) return false;
    if (/number plate/.test(k) && !r.plate) return false;
    const m = k.match(/\b(\d) bike\b/);
    if (m && Number(m[1]) !== r.bikes) return false;
  }
  return true;
}

import type { Product } from '@/lib/types';
import { isBikeRack, isChildSeat, rackKind } from '@/lib/rack-kinds';
import { isPushScooter, isScooterPart } from '@/lib/scooter-kinds';
import { BUSINESS_INFO } from '@/lib/site-config';

// Delivery rates (owner approved 2026-12-07). One source for checkout, server pricing and product markup.
// small parcel: $12.95, free from $149 when everything in the cart is small
// bulky box:    $29.95, free from $500
// bikes, trikes and electric scooters: $75, free from $500
// A mixed cart pays only the highest fee in it.
export type ShippingTier = 'small' | 'bulky' | 'bike';

export const SHIPPING_FEES: Record<ShippingTier, number> = { small: 12.95, bulky: 29.95, bike: 75 };
export const SMALL_FREE_FROM = 149;

const BIKE_CATEGORIES = ['emtb', 'folding', 'cruiser', 'fat-tyre', 'cargo', 'road', 'commuter'];

export function shippingTier(p: Product | undefined): ShippingTier {
  if (!p) return 'small'; // checkout add-ons
  if (BIKE_CATEGORIES.includes(p.category) || /\bkids bike\b/i.test(p.name)) return 'bike';
  if (p.category === 'scooters') {
    if (isScooterPart(p)) return /trike/i.test(p.name) ? 'bulky' : 'small';
    return isPushScooter(p) ? 'bulky' : 'bike';
  }
  if (isChildSeat(p) || (isBikeRack(p) && !rackKind(p).plate)) return 'bulky';
  if (/smart trainer|workstand|zwift ride|conversion (battery )?kit|battery kit/i.test(p.name)) return 'bulky';
  return 'small';
}

/** Delivery fee for a cart, and the subtotal from which that cart ships free. */
export function shippingQuote(products: (Product | undefined)[], subtotal: number): { fee: number; freeFrom: number } {
  const tiers = products.map(shippingTier);
  const tier: ShippingTier = tiers.includes('bike') ? 'bike' : tiers.includes('bulky') ? 'bulky' : 'small';
  const freeFrom = tier === 'small' ? SMALL_FREE_FROM : BUSINESS_INFO.freeDeliveryThreshold;
  return { fee: subtotal <= 0 || subtotal >= freeFrom ? 0 : SHIPPING_FEES[tier], freeFrom };
}

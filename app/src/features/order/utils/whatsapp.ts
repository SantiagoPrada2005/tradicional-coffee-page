import type { Product } from '../../../types/product';
import { parseProductPrice } from '../../../data/frappes';
import { trackOrderConversion, type PixelProductPayload } from '../../../lib/metaPixel';
import { trackEcommerceEvent } from '../../../lib/analytics';

export interface CartItem {
  product: Product;
  quantity: number;
}

const CHECKOUT_DEDUPE_WINDOW_MS = 5 * 60 * 1000; // 5 minutes per identical cart state
const PURCHASE_DEDUPE_WINDOW_MS = 15 * 1000; // 15 seconds against accidental double tap

export function buildCartFingerprint(items: CartItem[], totalAmount: number): string {
  const sorted = [...items]
    .map(i => `${i.product.id}:${i.quantity}`)
    .sort()
    .join(',');
  return `${sorted}|${Math.round(totalAmount)}`;
}

/**
 * Records checkout start strictly in D1 (deduplicated per cart state for 5 minutes).
 * Does not fire Meta Pixel events so existing ad-platform checkout signals remain unchanged.
 */
export function trackCheckoutStart(
  items: CartItem[],
  totalAmount: number,
  totalCount: number
): void {
  if (items.length === 0) return;
  const fingerprint = buildCartFingerprint(items, totalAmount);

  trackEcommerceEvent(
    'initiate_checkout',
    totalAmount,
    {
      totalCount,
      items: items.map(i => ({
        id: i.product.id,
        name: i.product.name,
        category: i.product.category,
        quantity: i.quantity,
        price: parseProductPrice(i.product.price),
      })),
    },
    {
      dedupeKey: fingerprint,
      dedupeWindowMs: CHECKOUT_DEDUPE_WINDOW_MS,
    }
  );
}

export function trackOrderPlacement(
  items: CartItem[],
  totalAmount: number,
  totalCount: number
): void {
  if (items.length === 0) return;
  const fingerprint = buildCartFingerprint(items, totalAmount);

  const itemsPayload: PixelProductPayload[] = items.map(item => ({
    id: item.product.id,
    name: item.product.name,
    price: parseProductPrice(item.product.price),
    category: item.product.category,
    quantity: item.quantity,
  }));
  trackOrderConversion(itemsPayload, totalAmount, totalCount);

  trackEcommerceEvent(
    'purchase',
    totalAmount,
    {
      itemsCount: totalCount,
      items: items.map(i => ({
        id: i.product.id,
        name: i.product.name,
        category: i.product.category,
        quantity: i.quantity,
        price: parseProductPrice(i.product.price),
      })),
    },
    {
      dedupeKey: fingerprint,
      dedupeWindowMs: PURCHASE_DEDUPE_WINDOW_MS,
      preferBeacon: true,
    }
  );
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  })
    .format(amount)
    .replace('COP', '')
    .trim();
}

export function generateWhatsAppOrderUrl(
  items: CartItem[],
  totalAmount: number,
  preparationNote?: string,
  deliveryAddress?: string,
  phoneNumber: string = '573218322393'
): string {
  const cleanPhone = phoneNumber.replace(/\D/g, '');

  const lines: string[] = [
    '*Pedido - Tradicional Coffee*',
    '',
    '*Detalle:*',
    ...items.map(item => {
      const unitPrice = parseProductPrice(item.product.price);
      const subtotal = unitPrice * item.quantity;
      return `- ${item.quantity}x ${item.product.name} ($${formatCurrency(subtotal).replace('$', '')})`;
    }),
    '',
    `*Total:* $${formatCurrency(totalAmount).replace('$', '')}`,
  ];

  if (deliveryAddress && deliveryAddress.trim().length > 0) {
    lines.push(`*Entrega:* ${deliveryAddress.trim()}`);
  }

  if (preparationNote && preparationNote.trim().length > 0) {
    lines.push(`*Nota:* ${preparationNote.trim()}`);
  }

  const encodedMessage = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
}

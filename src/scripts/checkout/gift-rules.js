/*
 * Gift Cards laut nexomar (Configuración › Pagos y envío): ob sie verkauft werden und in welchem
 * Rahmen. Daraus entstehen die festen Beträge der Gift-Card-Seite, beim Bauen und im Browser gleich.
 */
import { GIFT_AMOUNTS, GIFT_DEFAULT_AMOUNT } from '../../data/gift-card.js';
import { GIFT_CARD_MAX, GIFT_CARD_MIN } from '../config.js';

/* Größere Beträge, falls nexomar ein hohes Minimum hat */
const LARGER_AMOUNTS = [1000000, 2000000, 3000000, 5000000];
const AMOUNT_COUNT = 4;

/** Ohne Antwort von nexomar gilt, was die Seite bisher hatte: verkaufen, 50.000 bis 5.000.000. */
export const DEFAULT_RULES = {
  activas: true,
  minimo: GIFT_CARD_MIN,
  maximo: GIFT_CARD_MAX,
  meses: 12,
};

/** Antwort von /api/public/checkout/config → { activas, minimo, maximo, meses } */
export function rulesOf(config) {
  const gift = config?.giftCards ?? {};
  if (!Number.isFinite(gift.minimo) || !Number.isFinite(gift.maximo)) return null;
  const meses = Number.isFinite(gift.meses) ? gift.meses : DEFAULT_RULES.meses;
  return { activas: Boolean(gift.activas), minimo: gift.minimo, maximo: gift.maximo, meses };
}

const inRange = (rules) => (amount) => amount >= rules.minimo && amount <= rules.maximo;

/**
 * Bis zu vier feste Beträge innerhalb des Rahmens: zuerst die üblichen (100.000 … 500.000),
 * dann größere; reicht das nicht, kommen Minimum und Maximum selbst dazu.
 */
export function giftAmountsFor(rules) {
  const picked = [...GIFT_AMOUNTS, ...LARGER_AMOUNTS].filter(inRange(rules));
  const edges = [rules.minimo, rules.maximo].filter((amount) => !picked.includes(amount));
  const amounts = picked.length >= AMOUNT_COUNT ? picked : [...picked, ...edges];
  return [...new Set(amounts)].sort((a, b) => a - b).slice(0, AMOUNT_COUNT);
}

/** Vorausgewählt: 200.000, wenn möglich, sonst der zweite Betrag (oder der einzige). */
export function defaultAmountOf(amounts) {
  if (amounts.includes(GIFT_DEFAULT_AMOUNT)) return GIFT_DEFAULT_AMOUNT;
  return amounts[1] ?? amounts[0];
}

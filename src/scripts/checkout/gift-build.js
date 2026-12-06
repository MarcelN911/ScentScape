/*
 * Beim Bauen der Seite (Astro): Gift-Card-Regeln einmal aus nexomar holen. Ist nexomar nicht
 * erreichbar, gilt DEFAULT_RULES. Speichert die Tienda ihre Einstellungen, baut nexomar die Seite neu.
 */
import { ENDPOINTS, getJson } from '../api/client.js';
import { DEFAULT_RULES, defaultAmountOf, giftAmountsFor, rulesOf } from './gift-rules.js';

let rulesPromise;

async function loadRules() {
  try {
    return rulesOf(await getJson(ENDPOINTS.checkoutConfig)) ?? DEFAULT_RULES;
  } catch {
    return DEFAULT_RULES;
  }
}

export function getGiftRules() {
  rulesPromise ??= loadRules();
  return rulesPromise;
}

/** Alles, was die Gift-Card-Seite zum Zeichnen braucht. */
export async function getGiftOffer() {
  const rules = await getGiftRules();
  const amounts = giftAmountsFor(rules);
  return { rules, amounts, defaultAmount: defaultAmountOf(amounts) };
}

/** Links auf /gift-card/ verschwinden, solange die Tienda keine Gift Cards verkauft. */
export async function withoutGiftLinks(links) {
  const { activas } = await getGiftRules();
  return activas ? links : links.filter((link) => link.href !== '/gift-card/');
}

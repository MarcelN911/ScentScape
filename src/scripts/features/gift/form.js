/* Zustand und Eingaben des Gift-Card-Formulars. Rahmen und "an/aus" kommen aus nexomar (rules). */
import { GIFT_DEFAULT_AMOUNT, GIFT_DEFAULTS, GIFT_DELIVERY } from '../../../data/gift-card.js';
import { formatCOP } from '../../utils/format.js';

export const GIFT_OFF_HINT =
  'Por ahora no vendemos gift cards en línea. Escríbenos por WhatsApp y te ayudamos.';

export function createGiftState() {
  return { color: 0, amount: GIFT_DEFAULT_AMOUNT, custom: 0, delivery: 0, back: false };
}

export const valueOf = (state) => state.custom || state.amount;

/** rules = { activas, minimo, maximo } aus checkout/settings.js › giftCardRules() */
export const isValid = (value, rules) => value >= rules.minimo && value <= rules.maximo;

export const isForSale = (rules) => rules.activas !== false;

/** Ziffern aus dem Feld "Otro monto", höchstens 7 Stellen, mit Tausenderpunkten */
export function readCustom(input) {
  const digits = input.value.replace(/\D/g, '').slice(0, 7);
  input.value = digits ? Number(digits).toLocaleString('es-CO') : '';
  return Number(digits) || 0;
}

/** Je länger der Betrag, desto kleiner die Schrift auf der Karte */
export function amountScale(text) {
  if (text.length >= 10) return 0.78;
  return text.length >= 9 ? 0.88 : 1;
}

/** Liegt der gewählte feste Betrag außerhalb des Rahmens, gilt der erste passende. */
export function fitAmount(state, amounts, rules) {
  if (state.custom || isValid(state.amount, rules)) return;
  state.amount = amounts.find((amount) => isValid(amount, rules)) ?? state.amount;
}

function mark(form, selector, isOn) {
  form
    .querySelectorAll(selector)
    .forEach((element) => element.setAttribute('aria-checked', String(isOn(element))));
}

function renderChoices(form, state, rules) {
  mark(form, '[data-gift-amount-option]', (el) => {
    return !state.custom && Number(el.dataset.giftAmountOption) === state.amount;
  });
  form.querySelectorAll('[data-gift-amount-option]').forEach((el) => {
    el.disabled = !isValid(Number(el.dataset.giftAmountOption), rules);
  });
  mark(form, '[data-gift-delivery]', (el) => Number(el.dataset.giftDelivery) === state.delivery);
}

function renderCustom(form, state, valid, rules) {
  const invalid = Boolean(state.custom) && !valid;
  const custom = form.querySelector('[data-gift-custom-wrap]');
  custom.classList.toggle('is-active', Boolean(state.custom));
  custom.classList.toggle('is-invalid', invalid);
  const range = form.querySelector('[data-gift-range]');
  range.classList.toggle('is-invalid', invalid);
  range.textContent = `Desde ${formatCOP(rules.minimo)} hasta ${formatCOP(rules.maximo)}`;
}

function hintOf(state, valid, rules) {
  if (!isForSale(rules)) return GIFT_OFF_HINT;
  if (!valid)
    return `Elige un monto entre ${formatCOP(rules.minimo)} y ${formatCOP(rules.maximo)}.`;
  return GIFT_DELIVERY[state.delivery].hint;
}

export function renderForm(form, state, rules) {
  const value = valueOf(state);
  const valid = isValid(value, rules);
  renderChoices(form, state, rules);
  renderCustom(form, state, valid, rules);
  form.querySelector('[data-gift-total]').textContent = formatCOP(value);
  form.querySelector('[data-gift-submit]').disabled = !valid || !isForSale(rules);
  form.querySelector('[data-gift-hint]').textContent = hintOf(state, valid, rules);
}

export function readTexts(form) {
  const read = (name) => form.elements[name].value.trim();
  return {
    to: read('to') || GIFT_DEFAULTS.to,
    from: read('from') || GIFT_DEFAULTS.from,
    message: read('message'),
    recipient: read('to'),
    sender: read('from'),
  };
}

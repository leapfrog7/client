// Existing listed offer, extracted unchanged from PricingSection. Presentation data only.
// Payment, activation, validity and entitlement rules remain with their existing modules.
export const SUBSCRIPTION_OFFER = Object.freeze({
  originalPrice: 1499,
  regularPrice: 999,
  EARLY_BIRD_PRICE: 699,
  IS_EARLY_BIRD: true,
});
export const displayPrice = SUBSCRIPTION_OFFER.IS_EARLY_BIRD ? SUBSCRIPTION_OFFER.EARLY_BIRD_PRICE : SUBSCRIPTION_OFFER.regularPrice;

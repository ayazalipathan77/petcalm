/**
 * purchases.ts — Google Play Billing via cordova-plugin-purchase
 *
 * This replaces RevenueCat with a direct connection to Google Play.
 * cordova-plugin-purchase is pure Java, works with Java 17, no middleware.
 *
 * Product IDs must match exactly what you create in Google Play Console
 * under Monetize → Subscriptions / In-app products.
 */
import { Capacitor } from '@capacitor/core';

// ---------------------------------------------------------------------------
// Product catalogue
// ---------------------------------------------------------------------------
export const PLANS = {
  monthly:  { id: 'petcalm_monthly',  label: 'Monthly',  price: '$4.99',  period: '/mo',  trial: null },
  yearly:   { id: 'petcalm_yearly',   label: 'Yearly',   price: '$34.99', period: '/yr',  trial: '7-day free trial' },
  lifetime: { id: 'petcalm_lifetime', label: 'Lifetime', price: '$49.99', period: '',     trial: null },
} as const;

export type PlanId = keyof typeof PLANS;

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/** Safe accessor for the CdvPurchase global injected by the plugin */
const cdv = () => (window as any).CdvPurchase as any;

let _storeReady = false;

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Register products and initialise Google Play Billing.
 * Call once on app start. Safe no-op on web.
 */
export async function initPurchases(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  return new Promise<void>((resolve) => {
    // Capacitor fires 'deviceready' before React mounts; listen with capture.
    const init = () => {
      const CdvPurchase = cdv();
      if (!CdvPurchase) { resolve(); return; }

      const { store, ProductType, Platform } = CdvPurchase;

      store.register([
        { id: PLANS.monthly.id,  type: ProductType.PAID_SUBSCRIPTION, platform: Platform.GOOGLE_PLAY },
        { id: PLANS.yearly.id,   type: ProductType.PAID_SUBSCRIPTION, platform: Platform.GOOGLE_PLAY },
        { id: PLANS.lifetime.id, type: ProductType.NON_CONSUMABLE,    platform: Platform.GOOGLE_PLAY },
      ]);

      store.error((err: any) => console.warn('[IAP] error', err));

      store.ready(() => {
        _storeReady = true;
        resolve();
      });

      store.initialize([Platform.GOOGLE_PLAY]);
    };

    // In Capacitor the DOM is ready synchronously after the plugin bridge loads.
    if (document.readyState === 'complete') {
      init();
    } else {
      document.addEventListener('deviceready', init, { once: true });
    }
  });
}

/**
 * Returns true if the user owns any Pro product.
 * Browser dev override: localStorage.setItem('petcalm_dev_pro', 'true')
 */
export function checkIsPro(): boolean {
  if (!Capacitor.isNativePlatform()) {
    return localStorage.getItem('petcalm_dev_pro') === 'true';
  }
  const CdvPurchase = cdv();
  if (!CdvPurchase || !_storeReady) return false;
  const { store } = CdvPurchase;
  return Object.values(PLANS).some(p => store.get(p.id)?.owned === true);
}

/**
 * Async variant — resolves after the store is ready then checks ownership.
 * Used in ProContext on mount.
 */
export async function checkIsProAsync(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) {
    return localStorage.getItem('petcalm_dev_pro') === 'true';
  }
  // Wait up to 8 seconds for store to be ready
  if (!_storeReady) {
    await new Promise<void>(r => {
      const deadline = setTimeout(() => r(), 8000);
      const check = setInterval(() => {
        if (_storeReady) { clearInterval(check); clearTimeout(deadline); r(); }
      }, 200);
    });
  }
  return checkIsPro();
}

/**
 * Initiate a Google Play purchase flow for the given plan.
 * Returns true if the purchase succeeded (product is now owned).
 * Returns false if the user cancelled or an error occurred.
 */
export async function purchasePlan(planId: PlanId): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) {
    alert('In-app purchases are only available on your Android device.\n\nInstall the app to subscribe.');
    return false;
  }
  const CdvPurchase = cdv();
  if (!CdvPurchase || !_storeReady) {
    alert('Store is not ready yet. Please wait a moment and try again.');
    return false;
  }
  const { store, ErrorCode } = CdvPurchase;
  const product = store.get(PLANS[planId].id);
  if (!product) {
    alert('Product not found. Make sure you are connected to the internet.');
    return false;
  }
  try {
    await store.order(product);
    // Give Google Play a moment to acknowledge and update ownership
    await new Promise(r => setTimeout(r, 1500));
    return checkIsPro();
  } catch (err: any) {
    if (err?.code === ErrorCode?.PAYMENT_CANCELLED) return false;
    console.error('[IAP] purchasePlan failed:', err);
    return false;
  }
}

/**
 * Restore previously completed purchases (Google Play standard).
 * Returns true if a Pro product was found.
 */
export async function restorePurchases(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  const CdvPurchase = cdv();
  if (!CdvPurchase || !_storeReady) return false;
  const { store } = CdvPurchase;
  try {
    await store.restorePurchases();
    await new Promise(r => setTimeout(r, 1500));
    return checkIsPro();
  } catch {
    return false;
  }
}

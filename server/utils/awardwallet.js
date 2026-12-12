import { PROGRAM_PRESETS, setLiveValues } from "#shared/programs.js";

// AwardWallet publishes point values from its members' award bookings, free to use with attribution
// (https://awardwallet.com/point-mile-values). They're fetched on demand at most once a day and cached
// in storage; if AwardWallet can't be reached, the last cached values (or the presets' fallbacks) are used.
const ENDPOINT = "https://loyalty.awardwallet.com/v1/point-mile-values/list";
const CACHE_KEY = "valuations:awardwallet";
const MAX_AGE_MS = 24 * 60 * 60 * 1000;
// Nitro's Netlify handler doesn't keep the function alive after responding, so a stale request waits
// this long for the refresh before answering with the cached values.
const REFRESH_WAIT_MS = 3000;

// AwardWallet provider names for each preset.
export const AWARDWALLET_PROVIDERS = {
  "amex-mr": "Amex (Membership Rewards)",
  "chase-ur": "Chase (Ultimate Rewards)",
  "capital-one": "Capital One",
  "citi-ty": "Citibank (ThankYou Rewards)",
  bilt: "Bilt Rewards",
  hyatt: "Hyatt (World of Hyatt)",
  marriott: "Marriott (Bonvoy)",
  hilton: "Hilton (Honors)",
  ihg: "IHG Hotels & Resorts (One Rewards)",
  american: "American Airlines (AAdvantage)",
  delta: "Delta Air Lines (SkyMiles)",
  united: "United Airlines (Mileage Plus)",
  southwest: "Southwest Airlines (Rapid Rewards)",
  atmos: "Alaska Airlines (Atmos Rewards)",
  "wells-fargo": "Wells Fargo (Rewards)",
  "us-bank": "US Bank (Altitude Rewards)",
  "bank-of-america": "Bank Of America",
  "discover": "Discover Rewards",
  "choice": "Choice Hotels (Choice Privileges)",
  "wyndham": "Wyndham Rewards",
  "jetblue": "JetBlue Airways (TrueBlue)",
};

const parseValues = (data) => {
  const byName = new Map((data?.providers || []).map((provider) => [provider.provider, Number(provider.average_value)]));
  const values = {};
  for (const preset of PROGRAM_PRESETS) {
    const value = byName.get(AWARDWALLET_PROVIDERS[preset.id]);
    if (Number.isFinite(value) && value > 0 && value < 100) values[preset.id] = value;
  }
  return values;
};

const refresh = async (cached) => {
  const storage = useStorage("points");
  const response = await $fetch.raw(ENDPOINT, {
    headers: cached?.etag ? { "If-None-Match": cached.etag } : {},
    timeout: REFRESH_WAIT_MS,
    ignoreResponseError: true,
  });
  const fetchedAt = new Date().toISOString();

  if (response.status === 304 && cached) {
    const next = { ...cached, fetchedAt };
    await storage.setItem(CACHE_KEY, next);
    return next;
  }
  if (!response.ok) throw new Error(`AwardWallet responded ${response.status}`);

  const values = parseValues(response._data);
  if (!Object.keys(values).length) throw new Error("AwardWallet response had no matching programs");
  const next = { values, generatedAt: response._data?.meta?.generated_at || fetchedAt, fetchedAt, etag: response.headers.get("etag") || null };
  await storage.setItem(CACHE_KEY, next);
  return next;
};

let inFlight = null;

// Returns { values, generatedAt, fetchedAt } (or null if never fetched) and loads the values into
// the shared valuation helpers, so server-side totals use them too.
export const getAwardWalletValues = async () => {
  const storage = useStorage("points");
  let current = await storage.getItem(CACHE_KEY);

  if (!current || Date.now() - Date.parse(current.fetchedAt) > MAX_AGE_MS) {
    inFlight ||= refresh(current).finally(() => { inFlight = null; });
    const timedOut = new Promise((resolve) => setTimeout(resolve, REFRESH_WAIT_MS, null));
    try {
      current = (await Promise.race([inFlight, timedOut])) || current;
    } catch (error) {
      console.error("[points] AwardWallet refresh failed:", error?.message);
    }
  }

  setLiveValues("awardwallet", current?.values);
  return current ? { values: current.values, generatedAt: current.generatedAt, fetchedAt: current.fetchedAt } : null;
};

// Published valuations in cents per point. The user picks a source in settings; "custom" uses
// each program's own value. When refreshing a source, update its values and its dates together.
export const VALUATION_SOURCES = {
  tpg: {
    name: "The Points Guy",
    label: "December 2026 valuations",
    url: "https://thepointsguy.com/guide/monthly-valuations/",
    published: "2026-12-01",
    checked: "2026-12-11",
    summary: "Editors compare award prices with cash prices for good redemptions.",
  },
  nerdwallet: {
    name: "NerdWallet",
    label: "November 2026 valuations",
    url: "https://www.nerdwallet.com/travel/learn/airline-miles-and-hotel-points-valuations",
    published: "2026-11-16",
    checked: "2026-12-11",
    summary: "Real cash rates compared with award prices for typical bookings.",
  },
  awardwallet: {
    name: "AwardWallet",
    label: "Values from member bookings",
    url: "https://awardwallet.com/point-mile-values",
    live: true,
    attribution: "Point and mile values are calculated and managed by AwardWallet.",
    summary: "Averages of real award bookings made by AwardWallet members, refreshed daily. Higher, because members tend to redeem for good value.",
  },
  custom: {
    name: "Custom",
    summary: "Your own value per point for every program, based on how you actually redeem.",
  },
};

export const DEFAULT_SOURCE = "tpg";

// AwardWallet values here are fallbacks (its data from 2026-12-11); live values replace them once fetched.
// NerdWallet lists two values for Chase and Citi depending on the card held; the standard-card
// value is used here and the premium-card value is noted.
export const PROGRAM_PRESETS = [
  { id: "amex-mr", name: "Amex Membership Rewards", category: "card", values: { tpg: 2.0, nerdwallet: 1.3, awardwallet: 2.07 } },
  { id: "chase-ur", name: "Chase Ultimate Rewards", category: "card", values: { tpg: 2.1, nerdwallet: 1.4, awardwallet: 2.14 }, notes: { nerdwallet: "NerdWallet values these at 1.6¢ if you hold a Sapphire Reserve." } },
  { id: "capital-one", name: "Capital One Miles", category: "card", values: { tpg: 1.85, nerdwallet: 1.3, awardwallet: 2.11 } },
  { id: "citi-ty", name: "Citi ThankYou Points", category: "card", values: { tpg: 1.95, nerdwallet: 1.3, awardwallet: 2.37 }, notes: { nerdwallet: "NerdWallet values these at 1.9¢ with a Strata Elite or Strata Premier." } },
  { id: "bilt", name: "Bilt Rewards", category: "card", values: { tpg: 2.2, nerdwallet: 1.8, awardwallet: 2.17 } },
  { id: "hyatt", name: "World of Hyatt", category: "hotel", values: { tpg: 1.65, nerdwallet: 1.6, awardwallet: 2.19 } },
  { id: "marriott", name: "Marriott Bonvoy", category: "hotel", values: { tpg: 0.7, nerdwallet: 0.7, awardwallet: 0.93 } },
  { id: "hilton", name: "Hilton Honors", category: "hotel", values: { tpg: 0.4, nerdwallet: 0.4, awardwallet: 0.62 } },
  { id: "ihg", name: "IHG One Rewards", category: "hotel", values: { tpg: 0.55, nerdwallet: 0.6, awardwallet: 0.7 } },
  { id: "american", name: "American AAdvantage", category: "airline", values: { tpg: 1.45, nerdwallet: 1.9, awardwallet: 2.56 } },
  { id: "delta", name: "Delta SkyMiles", category: "airline", values: { tpg: 1.2, nerdwallet: 1.0, awardwallet: 1.43 } },
  { id: "united", name: "United MileagePlus", category: "airline", values: { tpg: 1.2, nerdwallet: 1.2, awardwallet: 2.18 } },
  { id: "southwest", name: "Southwest Rapid Rewards", category: "airline", values: { tpg: 1.25, nerdwallet: 1.4, awardwallet: 1.52 } },
  { id: "atmos", name: "Alaska Atmos Rewards", category: "airline", values: { tpg: 1.6, nerdwallet: 1.8, awardwallet: 2.4 } },
  // Common US programs, added 2026-12-11. Not every source values every program; when the chosen source has no value,
  // the program's own value is used.
  { id: "wells-fargo", name: "Wells Fargo Rewards", category: "card", values: { tpg: 1.8, nerdwallet: 1.4, awardwallet: 2.44 } },
  { id: "us-bank", name: "U.S. Bank Rewards", category: "card", values: { tpg: 1.6, awardwallet: 1 } },
  { id: "bank-of-america", name: "Bank of America Travel Rewards", category: "card", values: { nerdwallet: 1, awardwallet: 1 } },
  { id: "discover", name: "Discover Miles", category: "card", values: { nerdwallet: 1, awardwallet: 1 } },
  { id: "best-western", name: "Best Western Rewards", category: "hotel", values: { tpg: 0.6 } },
  { id: "choice", name: "Choice Privileges", category: "hotel", values: { tpg: 0.8, nerdwallet: 0.8, awardwallet: 1.21 } },
  { id: "wyndham", name: "Wyndham Rewards", category: "hotel", values: { tpg: 0.55, nerdwallet: 0.6, awardwallet: 1.34 } },
  { id: "frontier", name: "Frontier Miles", category: "airline", values: { tpg: 1.3 } },
  { id: "jetblue", name: "JetBlue TrueBlue", category: "airline", values: { tpg: 1.35, nerdwallet: 1.4, awardwallet: 1.24 } },
];

export const CATEGORIES = {
  card: "Credit card",
  airline: "Airline",
  hotel: "Hotel",
  other: "Other",
};

export const presetById = (id) => PROGRAM_PRESETS.find((preset) => preset.id === id) || null;

// Values fetched at runtime for live sources (AwardWallet), by preset id. They override the presets'
// fallback values. Set on the server when values are fetched and in the browser when the portfolio loads.
const liveValues = {};
export const setLiveValues = (source, values) => { liveValues[source] = values || {}; };

// The value used for a program under the chosen source. Programs without a preset, or a source
// without a value for them, fall back to the program's own value.
export const valuationFor = (program, source = DEFAULT_SOURCE) => {
  const sourced = source !== "custom" ? (liveValues[source]?.[program.presetId] ?? presetById(program.presetId)?.values[source]) : undefined;
  return sourced === undefined ? { centsPerPoint: program.centsPerPoint, source: "custom" } : { centsPerPoint: sourced, source };
};

export const programValue = (program, source) => (program.balance * valuationFor(program, source).centsPerPoint) / 100;

export const totalValue = (programs, source) => programs.reduce((sum, program) => sum + programValue(program, source), 0);

// Value of a reward or redemption's points at the chosen source, using its program when it still exists.
export const pointsValue = (pointsAmount, programs, programId, source) => {
  const program = programs.find((item) => item.id === programId);
  return program ? programValue({ ...program, balance: pointsAmount }, source) : 0;
};

const todayIso = () => new Date().toISOString().slice(0, 10);

export const certificateStatus = (certificate) => {
  if (certificate.usedAt) return "used";
  if (certificate.expiresAt && certificate.expiresAt < todayIso()) return "expired";
  return "available";
};

// An available free night is valued at its point cap; without a cap it isn't counted.
export const certificateValue = (certificate, programs, source) =>
  certificateStatus(certificate) === "available" && certificate.pointCap ? pointsValue(certificate.pointCap, programs, certificate.programId, source) : 0;

export const certificatesValue = (certificates, programs, source) => certificates.reduce((sum, item) => sum + certificateValue(item, programs, source), 0);

// Points balances plus available free nights.
export const portfolioValue = (portfolio, source) => totalValue(portfolio.programs, source) + certificatesValue(portfolio.certificates || [], portfolio.programs, source);

export const redemptionSavings = (redemption) => Math.max(0, redemption.cashPrice - redemption.feesPaid);

// Cents per point actually achieved: (cash price − taxes paid) ÷ points.
export const redemptionCentsPerPoint = (redemption) => (redemption.points ? (redemptionSavings(redemption) / redemption.points) * 100 : 0);

export const yearInReview = (portfolio, year, source) => {
  const inYear = (date) => typeof date === "string" && date.startsWith(String(year));
  const earned = portfolio.rewards.filter((reward) => inYear(reward.earnedAt));
  const redeemed = portfolio.redemptions.filter((redemption) => inYear(redemption.date));

  const byProgram = {};
  for (const reward of earned) {
    const entry = (byProgram[reward.programId] ||= { programId: reward.programId, name: reward.programName, points: 0, nights: 0, value: 0, rewards: 0 });
    entry.rewards += 1;
    if (reward.kind === "certificate") {
      // A free night counts toward value earned at its point cap.
      entry.nights += 1;
      entry.value += reward.pointCap ? pointsValue(reward.pointCap, portfolio.programs, reward.programId, source) : 0;
    } else {
      entry.points += reward.points;
      entry.value += pointsValue(reward.points, portfolio.programs, reward.programId, source);
    }
  }

  const certificates = portfolio.certificates || [];
  const nightsEarned = certificates.filter((item) => inYear(item.earnedAt));
  const nightsUsed = certificates.filter((item) => inYear(item.usedAt)).sort((a, b) => b.usedAt.localeCompare(a.usedAt));

  const pointsRedeemed = redeemed.reduce((sum, item) => sum + item.points, 0);
  const pointsSaved = redeemed.reduce((sum, item) => sum + redemptionSavings(item), 0);
  const nightsSaved = nightsUsed.reduce((sum, item) => sum + redemptionSavings(item), 0);

  return {
    year,
    rewardsEarned: earned.length,
    nightsEarned: nightsEarned.length,
    nightsUsed,
    nightsSaved,
    pointsEarned: earned.reduce((sum, reward) => sum + reward.points, 0),
    valueEarned: Object.values(byProgram).reduce((sum, entry) => sum + entry.value, 0),
    programs: Object.values(byProgram).sort((a, b) => b.value - a.value),
    redemptions: [...redeemed].sort((a, b) => b.date.localeCompare(a.date)),
    pointsRedeemed,
    // Cash saved counts points redemptions and free-night stays; value per point uses points redemptions only.
    cashSaved: pointsSaved + nightsSaved,
    averageCentsPerPoint: pointsRedeemed ? (pointsSaved / pointsRedeemed) * 100 : 0,
    bestRedemption: [...redeemed].sort((a, b) => redemptionCentsPerPoint(b) - redemptionCentsPerPoint(a))[0] || null,
  };
};

export const reviewYears = (portfolio) => {
  const years = new Set([new Date().getUTCFullYear()]);
  for (const reward of portfolio.rewards) if (reward.earnedAt) years.add(Number(reward.earnedAt.slice(0, 4)));
  for (const redemption of portfolio.redemptions) years.add(Number(redemption.date.slice(0, 4)));
  for (const certificate of portfolio.certificates || []) if (certificate.usedAt) years.add(Number(certificate.usedAt.slice(0, 4)));
  return [...years].sort((a, b) => b - a);
};

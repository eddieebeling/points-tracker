import { CATEGORIES, DEFAULT_SOURCE, PROGRAM_PRESETS, VALUATION_SOURCES, portfolioValue, presetById } from "#shared/programs.js";

const HISTORY_LIMIT = 730;

// All data is keyed by user id, so adding accounts later needs no data migration for the first user.
const keyFor = (userId) => `users:${userId}:portfolio`;

const emptyPortfolio = () => ({ version: 4, settings: { valuationSource: DEFAULT_SOURCE }, programs: [], rewards: [], redemptions: [], certificates: [], history: [], updatedAt: null });

// Version 1 programs had no presetId; link them to a preset by name.
const withPresetId = (program) => (program.presetId !== undefined ? program : { ...program, presetId: PROGRAM_PRESETS.find((preset) => preset.name === program.name)?.id ?? null });

export const readPortfolio = async (userId) => {
  const stored = await useStorage("points").getItem(keyFor(userId));
  const base = emptyPortfolio();
  if (!stored) return base;

  const { valuations: _ignored, ...rest } = stored;
  return {
    ...base,
    ...rest,
    version: base.version,
    settings: { ...base.settings, ...stored.settings },
    programs: (stored.programs || []).map(withPresetId),
    // Version 3 rewards were all points rewards.
    rewards: (stored.rewards || []).map((reward) => (reward.kind ? reward : { ...reward, kind: "points" })),
  };
};

// Responses carry the current live valuations alongside the portfolio; they're never stored with it.
export const writePortfolio = async (userId, { valuations: _ignored, ...portfolio }) => {
  const awardwallet = await getAwardWalletValues();
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const source = portfolio.settings.valuationSource;
  const total = Math.round(portfolioValue(portfolio, source) * 100) / 100;

  // One snapshot per day: the latest save of the day wins. The source is recorded so totals stay explainable.
  const history = portfolio.history.filter((entry) => entry.date !== today);
  history.push({ date: today, totalValue: total, source });

  const next = { ...portfolio, history: history.slice(-HISTORY_LIMIT), updatedAt: now.toISOString() };
  await useStorage("points").setItem(keyFor(userId), next);
  return { ...next, valuations: { awardwallet } };
};

// A program created from a preset with a zero balance, e.g. when a reward is added for a program
// you don't track yet. "Your value" is seeded from the first source that values the preset.
export const programFromPreset = (presetId, source) => {
  const preset = presetById(presetId);
  if (!preset) throw createError({ statusCode: 400, statusMessage: "Choose a program." });
  const seed = [source, DEFAULT_SOURCE, "nerdwallet", "awardwallet"].map((key) => preset.values[key]).find((value) => value !== undefined) ?? 1;
  return { id: crypto.randomUUID(), ...parseProgram({ name: preset.name, category: preset.category, presetId: preset.id, balance: 0, centsPerPoint: seed }), updatedAt: new Date().toISOString() };
};

export const parseProgram = (body) => {
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const category = Object.hasOwn(CATEGORIES, body?.category) ? body.category : "other";
  const presetId = presetById(body?.presetId) ? body.presetId : null;
  const balance = Number(body?.balance);
  const centsPerPoint = Number(body?.centsPerPoint);
  const notes = typeof body?.notes === "string" ? body.notes.trim().slice(0, 500) : "";
  const memberNumber = typeof body?.memberNumber === "string" ? body.memberNumber.trim() : "";

  if (memberNumber && !/^[A-Za-z0-9 -]{1,40}$/.test(memberNumber)) throw createError({ statusCode: 400, statusMessage: "Membership numbers can use letters, numbers, spaces, and dashes (40 characters at most)." });
  if (!name || name.length > 100) throw createError({ statusCode: 400, statusMessage: "Give the program a name." });
  if (!Number.isFinite(balance) || balance < 0 || balance > 1e10) throw createError({ statusCode: 400, statusMessage: "Balance must be zero or more." });
  if (!Number.isFinite(centsPerPoint) || centsPerPoint < 0 || centsPerPoint > 100) throw createError({ statusCode: 400, statusMessage: "Value per point must be between 0 and 100 cents." });

  return { name, category, presetId, balance: Math.round(balance), centsPerPoint, notes, memberNumber };
};

export const parseSettings = (body) => {
  if (!Object.hasOwn(VALUATION_SOURCES, body?.valuationSource)) {
    throw createError({ statusCode: 400, statusMessage: "Choose The Points Guy, NerdWallet, or Custom." });
  }
  return { valuationSource: body.valuationSource };
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const isDate = (value) => typeof value === "string" && DATE_PATTERN.test(value) && !Number.isNaN(Date.parse(value));
const today = () => new Date().toISOString().slice(0, 10);
const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const points = (value, label) => {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0 || number > 1e9) throw createError({ statusCode: 400, statusMessage: `${label} must be more than zero.` });
  return Math.round(number);
};
const money = (value, label) => {
  const number = Number(value ?? 0);
  if (!Number.isFinite(number) || number < 0 || number > 1e7) throw createError({ statusCode: 400, statusMessage: `${label} must be zero or more.` });
  return Math.round(number * 100) / 100;
};

export const findProgram = (portfolio, programId) => {
  const program = portfolio.programs.find((item) => item.id === programId);
  if (!program) throw createError({ statusCode: 400, statusMessage: "Choose one of your programs." });
  return program;
};

// Rewards and redemptions move points in and out of a program's balance; the balance never goes below zero.
// A program that has since been deleted is skipped, and its rewards and redemptions stay for the year in review.
export const adjustBalance = (portfolio, programId, delta) => {
  const program = portfolio.programs.find((item) => item.id === programId);
  if (program) {
    program.balance = Math.max(0, program.balance + delta);
    program.updatedAt = new Date().toISOString();
  }
};

// A reward is either points or a free night certificate. A certificate has no points of its own;
// it may have a point cap ("up to 35,000 points") and an expiration date.
export const parseReward = (body) => {
  const kind = body?.kind === "certificate" ? "certificate" : "points";
  const title = text(body?.title, 120);
  const requirement = text(body?.requirement, 300);
  const dueDate = body?.dueDate ? body.dueDate : null;
  if (!title) throw createError({ statusCode: 400, statusMessage: "Describe the reward." });
  if (dueDate !== null && !isDate(dueDate)) throw createError({ statusCode: 400, statusMessage: "Use a valid due date." });

  if (kind === "points") {
    return { kind, title, points: points(body?.points, "Reward points"), requirement, dueDate, pointCap: null, certExpiresAt: null };
  }

  const pointCap = body?.pointCap ? points(body.pointCap, "Point cap") : null;
  const certExpiresAt = body?.certExpiresAt ? body.certExpiresAt : null;
  if (certExpiresAt !== null && !isDate(certExpiresAt)) throw createError({ statusCode: 400, statusMessage: "Use a valid expiration date." });
  return { kind, title, points: 0, requirement, dueDate, pointCap, certExpiresAt };
};

// Earning a certificate reward puts a free night in the program's wallet.
export const addCertificateFor = (portfolio, reward) => {
  portfolio.certificates.push({
    id: crypto.randomUUID(),
    rewardId: reward.id,
    programId: reward.programId,
    programName: reward.programName,
    title: reward.title,
    pointCap: reward.pointCap,
    expiresAt: reward.certExpiresAt,
    earnedAt: reward.earnedAt,
    usedAt: null,
    usedFor: "",
    cashPrice: 0,
    feesPaid: 0,
  });
};

export const certificateFor = (portfolio, rewardId) => portfolio.certificates.find((item) => item.rewardId === rewardId) || null;

export const parseCertificateUse = (body) => {
  const usedFor = text(body?.usedFor, 120);
  const usedAt = body?.usedAt || today();
  if (!usedFor) throw createError({ statusCode: 400, statusMessage: "Say where you stayed." });
  if (!isDate(usedAt) || usedAt > today()) throw createError({ statusCode: 400, statusMessage: "The stay date can't be in the future." });
  return { usedFor, usedAt, cashPrice: money(body?.cashPrice, "Cash price"), feesPaid: money(body?.feesPaid, "Taxes and fees") };
};

export const parseEarnedAt = (value) => {
  const date = value || today();
  if (!isDate(date) || date > today()) throw createError({ statusCode: 400, statusMessage: "The earned date can't be in the future." });
  return date;
};

export const parseRedemption = (body) => {
  const title = text(body?.title, 120);
  const date = body?.date || today();
  if (!title) throw createError({ statusCode: 400, statusMessage: "Describe what you booked." });
  if (!isDate(date) || date > today()) throw createError({ statusCode: 400, statusMessage: "The redemption date can't be in the future." });
  return { title, points: points(body?.points, "Points used"), cashPrice: money(body?.cashPrice, "Cash price"), feesPaid: money(body?.feesPaid, "Taxes and fees"), date };
};

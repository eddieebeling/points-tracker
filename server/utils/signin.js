import { createHash, createHmac, randomInt, timingSafeEqual } from "node:crypto";

const CODE_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normalizeEmail = (value) => (typeof value === "string" ? value.trim().toLowerCase() : "");

export const assertEmail = (email) => {
  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    throw createError({ statusCode: 400, statusMessage: "Enter a valid email address." });
  }
};

const sha256 = (value) => createHash("sha256").update(value).digest("hex");
const keyFor = (email) => `signin:${sha256(email)}`;

// The owner keeps the original "owner" data key; anyone else gets an id derived from their email.
export const userIdFor = (event, email) => {
  const { ownerEmail } = useRuntimeConfig(event);
  return email === normalizeEmail(ownerEmail) ? "owner" : `u_${sha256(email).slice(0, 24)}`;
};

// Who gets a sign-in code: the owner, invited beta testers, or anyone once sign-ups are open.
// Everyone else sees the same "check your email" response, so the form doesn't reveal who's invited.
export const canSignIn = (event, email) => {
  const { ownerEmail, allowSignups, betaEmails } = useRuntimeConfig(event);
  if (email === normalizeEmail(ownerEmail) || allowSignups === true || allowSignups === "true") return true;
  return betaList(betaEmails).includes(email);
};

// NUXT_BETA_EMAILS may arrive as a string ("a@x.com, b@y.com") or, if it looks like JSON, already parsed.
const betaList = (value) => (Array.isArray(value) ? value : String(value || "").split(/[,\s]+/)).map((item) => normalizeEmail(String(item))).filter(Boolean);

const hashCode = (event, email, code) => createHmac("sha256", useRuntimeConfig(event).sessionSecret).update(`${email}:${code}`).digest();

// Creates and stores a new code unless one was sent in the last minute. Returns the code, or null when throttled.
export const issueCode = async (event, email) => {
  const storage = useStorage("points");
  const existing = await storage.getItem(keyFor(email));
  if (existing && Date.now() - existing.sentAt < RESEND_COOLDOWN_MS) return null;

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await storage.setItem(keyFor(email), {
    hash: hashCode(event, email, code).toString("hex"),
    expiresAt: Date.now() + CODE_TTL_MS,
    sentAt: Date.now(),
    attempts: 0,
  });
  return code;
};

// A code works once, within 10 minutes, and five wrong guesses use it up.
export const verifyCode = async (event, email, code) => {
  const storage = useStorage("points");
  const record = await storage.getItem(keyFor(email));
  const invalid = createError({ statusCode: 401, statusMessage: "That code didn't work. Check it, or send a new one." });

  if (!record || Date.now() > record.expiresAt || record.attempts >= MAX_ATTEMPTS) throw invalid;

  const matches = /^\d{6}$/.test(code) && timingSafeEqual(hashCode(event, email, code), Buffer.from(record.hash, "hex"));
  if (!matches) {
    await storage.setItem(keyFor(email), { ...record, attempts: record.attempts + 1 });
    throw invalid;
  }

  await storage.removeItem(keyFor(email));
};

// If the email can't be sent, forget the code so the next attempt isn't held back by the one-minute limit.
export const discardCode = (email) => useStorage("points").removeItem(keyFor(email));

export const sendCodeEmail = async (event, email, code) => {
  const { resendApiKey, emailFrom } = useRuntimeConfig(event);

  if (!resendApiKey) {
    if (import.meta.dev) {
      console.info(`[points] Sign-in code for ${email}: ${code}`);
      return;
    }
    throw createError({ statusCode: 500, statusMessage: "Email sign-in isn't configured yet." });
  }

  const text = `Your Points sign-in code is ${code}.\n\nIt expires in 10 minutes. If you didn't ask for it, you can ignore this email.`;
  await $fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${resendApiKey}` },
    body: {
      from: emailFrom,
      to: [email],
      subject: `${code} is your Points sign-in code`,
      text,
      html: `<p style="font:16px/1.6 Arial,sans-serif">Your Points sign-in code is</p><p style="font:700 32px/1.2 Georgia,serif;letter-spacing:.12em">${code}</p><p style="font:14px/1.6 Arial,sans-serif;color:#665b78">It expires in 10 minutes. If you didn't ask for it, you can ignore this email.</p>`,
    },
  }).catch((caught) => {
    // Resend's reason (e.g. unverified domain, invalid key) appears in Netlify's function logs.
    console.error("[points] Resend error", caught?.statusCode, JSON.stringify(caught?.data || caught?.message));
    throw createError({ statusCode: 502, statusMessage: "We couldn't send the email. Try again, or check the email settings." });
  });
};

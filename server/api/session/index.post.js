// Step 2: exchange the emailed code for a session.
export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const email = normalizeEmail(body?.email);
  const code = typeof body?.code === "string" ? body.code.replace(/\s/g, "") : "";
  assertEmail(email);

  if (!canSignIn(event, email)) {
    throw createError({ statusCode: 401, statusMessage: "That code didn't work. Check it, or send a new one." });
  }

  await verifyCode(event, email, code);

  const session = await useAppSession(event);
  await session.update({ userId: userIdFor(event, email), email });
  return { authenticated: true };
});

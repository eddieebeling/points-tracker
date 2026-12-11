import { createHash, timingSafeEqual } from "node:crypto";

const digest = (value) => createHash("sha256").update(String(value)).digest();

export default defineEventHandler(async (event) => {
  const { appPassword } = useRuntimeConfig(event);
  if (!appPassword) {
    throw createError({ statusCode: 500, statusMessage: "NUXT_APP_PASSWORD is not set." });
  }

  const { password } = (await readBody(event)) || {};
  const matches = timingSafeEqual(digest(password ?? ""), digest(appPassword));

  if (!matches) {
    // Slow down guessing; the functions are stateless, so this is the cheap defense available.
    await new Promise((resolve) => setTimeout(resolve, 750));
    throw createError({ statusCode: 401, statusMessage: "That password didn't match." });
  }

  const session = await useAppSession(event);
  await session.update({ userId: "owner" });
  return { authenticated: true };
});

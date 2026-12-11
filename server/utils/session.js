// Single-user for now: a successful login stores userId "owner" in a sealed cookie.
// When accounts arrive, the session keeps the same shape with a real user id.
export const useAppSession = (event) => {
  const { sessionSecret } = useRuntimeConfig(event);

  if (!sessionSecret || sessionSecret.length < 32) {
    throw createError({ statusCode: 500, statusMessage: "NUXT_SESSION_SECRET must be set to 32+ characters." });
  }

  return useSession(event, {
    name: "points-session",
    password: sessionSecret,
    maxAge: 60 * 60 * 24 * 30,
    cookie: { httpOnly: true, sameSite: "lax", secure: !import.meta.dev },
  });
};

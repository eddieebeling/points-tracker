// A successful sign-in stores the user's id and email in a sealed, httpOnly cookie for 30 days.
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

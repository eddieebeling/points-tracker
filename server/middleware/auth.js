// Every /api route except the session endpoints requires a signed-in user.
export default defineEventHandler(async (event) => {
  const path = getRequestURL(event).pathname;
  if (!path.startsWith("/api/") || path === "/api/session") return;

  const session = await useAppSession(event);
  if (!session.data.userId) {
    throw createError({ statusCode: 401, statusMessage: "Sign in to continue." });
  }

  event.context.userId = session.data.userId;
});

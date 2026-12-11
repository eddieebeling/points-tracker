export default defineEventHandler(async (event) => {
  const session = await useAppSession(event);
  return { authenticated: Boolean(session.data.userId), email: session.data.email || null };
});

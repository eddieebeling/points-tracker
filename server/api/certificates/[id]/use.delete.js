// Undo using a free night: it becomes available again (unless it has expired).
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const portfolio = await readPortfolio(event.context.userId);
  const certificate = portfolio.certificates.find((item) => item.id === id);
  if (!certificate) throw createError({ statusCode: 404, statusMessage: "Free night not found." });

  Object.assign(certificate, { usedAt: null, usedFor: "", cashPrice: 0, feesPaid: 0 });
  return writePortfolio(event.context.userId, portfolio);
});

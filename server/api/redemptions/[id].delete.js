// Deleting undoes the redemption: its points return to the balance.
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const portfolio = await readPortfolio(event.context.userId);
  const redemption = portfolio.redemptions.find((item) => item.id === id);
  if (!redemption) throw createError({ statusCode: 404, statusMessage: "Redemption not found." });

  adjustBalance(portfolio, redemption.programId, redemption.points);
  portfolio.redemptions = portfolio.redemptions.filter((item) => item.id !== id);
  return writePortfolio(event.context.userId, portfolio);
});

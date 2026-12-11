// Log points spent on travel: the points leave the balance, and the cash price minus taxes is what you saved.
export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const portfolio = await readPortfolio(event.context.userId);
  const program = findProgram(portfolio, body?.programId);
  const redemption = { id: crypto.randomUUID(), programId: program.id, programName: program.name, ...parseRedemption(body), createdAt: new Date().toISOString() };

  adjustBalance(portfolio, program.id, -redemption.points);
  portfolio.redemptions.push(redemption);
  return writePortfolio(event.context.userId, portfolio);
});

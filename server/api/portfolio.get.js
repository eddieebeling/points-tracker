export default defineEventHandler(async (event) => {
  const [portfolio, awardwallet] = await Promise.all([readPortfolio(event.context.userId), getAwardWalletValues()]);
  return { ...portfolio, valuations: { awardwallet } };
});

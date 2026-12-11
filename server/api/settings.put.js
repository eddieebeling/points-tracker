export default defineEventHandler(async (event) => {
  const settings = parseSettings(await readBody(event));
  const portfolio = await readPortfolio(event.context.userId);
  return writePortfolio(event.context.userId, { ...portfolio, settings: { ...portfolio.settings, ...settings } });
});

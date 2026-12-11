export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const portfolio = await readPortfolio(event.context.userId);
  const programs = portfolio.programs.filter((program) => program.id !== id);

  if (programs.length === portfolio.programs.length) throw createError({ statusCode: 404, statusMessage: "Program not found." });

  return writePortfolio(event.context.userId, { ...portfolio, programs });
});

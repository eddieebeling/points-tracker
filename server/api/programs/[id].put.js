export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const changes = parseProgram(await readBody(event));
  const portfolio = await readPortfolio(event.context.userId);
  const index = portfolio.programs.findIndex((program) => program.id === id);

  if (index === -1) throw createError({ statusCode: 404, statusMessage: "Program not found." });

  portfolio.programs[index] = { ...portfolio.programs[index], ...changes, updatedAt: new Date().toISOString() };
  return writePortfolio(event.context.userId, portfolio);
});

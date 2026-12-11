export default defineEventHandler(async (event) => {
  const program = parseProgram(await readBody(event));
  const portfolio = await readPortfolio(event.context.userId);

  portfolio.programs.push({ id: crypto.randomUUID(), ...program, updatedAt: new Date().toISOString() });
  return writePortfolio(event.context.userId, portfolio);
});

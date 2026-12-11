// Mark a free night as used. Its cash price minus taxes counts as savings in the year in review.
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const use = parseCertificateUse(await readBody(event));
  const portfolio = await readPortfolio(event.context.userId);
  const certificate = portfolio.certificates.find((item) => item.id === id);
  if (!certificate) throw createError({ statusCode: 404, statusMessage: "Free night not found." });

  Object.assign(certificate, use);
  return writePortfolio(event.context.userId, portfolio);
});

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const changes = parseReward(await readBody(event));
  const portfolio = await readPortfolio(event.context.userId);
  const reward = portfolio.rewards.find((item) => item.id === id);
  if (!reward) throw createError({ statusCode: 404, statusMessage: "Reward not found." });

  if (reward.earnedAt && changes.kind !== reward.kind) {
    throw createError({ statusCode: 400, statusMessage: "Uncheck this reward before changing its type." });
  }

  // Points this app added to the balance move with the edit; points that were already counted don't.
  if (reward.kind === "points" && reward.earnedAt && reward.addedToBalance) adjustBalance(portfolio, reward.programId, changes.points - reward.points);
  Object.assign(reward, changes);

  // Keep an earned, unused certificate in step with its reward.
  const certificate = certificateFor(portfolio, reward.id);
  if (certificate && !certificate.usedAt) Object.assign(certificate, { title: reward.title, pointCap: reward.pointCap, expiresAt: reward.certExpiresAt });
  return writePortfolio(event.context.userId, portfolio);
});

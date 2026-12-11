export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const changes = parseReward(await readBody(event));
  const portfolio = await readPortfolio(event.context.userId);
  const reward = portfolio.rewards.find((item) => item.id === id);
  if (!reward) throw createError({ statusCode: 404, statusMessage: "Reward not found." });

  // Points this app added to the balance move with the edit; points that were already counted don't.
  if (reward.earnedAt && reward.addedToBalance) adjustBalance(portfolio, reward.programId, changes.points - reward.points);
  Object.assign(reward, changes);
  return writePortfolio(event.context.userId, portfolio);
});

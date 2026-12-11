// Deleting undoes the reward: points this app added to the balance come back out.
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const portfolio = await readPortfolio(event.context.userId);
  const reward = portfolio.rewards.find((item) => item.id === id);
  if (!reward) throw createError({ statusCode: 404, statusMessage: "Reward not found." });

  if (reward.kind === "points" && reward.earnedAt && reward.addedToBalance) adjustBalance(portfolio, reward.programId, -reward.points);

  // An unused free night goes with its reward; a used one stays, so the stay remains in your history.
  portfolio.certificates = portfolio.certificates
    .filter((item) => item.rewardId !== reward.id || item.usedAt)
    .map((item) => (item.rewardId === reward.id ? { ...item, rewardId: null } : item));
  portfolio.rewards = portfolio.rewards.filter((item) => item.id !== id);
  return writePortfolio(event.context.userId, portfolio);
});

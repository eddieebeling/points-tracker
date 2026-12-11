// Check a reward off (its points join the program balance) or un-check it (they come back out).
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const body = await readBody(event);
  const portfolio = await readPortfolio(event.context.userId);
  const reward = portfolio.rewards.find((item) => item.id === id);
  if (!reward) throw createError({ statusCode: 404, statusMessage: "Reward not found." });

  const earned = Boolean(body?.earned);
  if (earned && !reward.earnedAt) {
    reward.earnedAt = parseEarnedAt(body?.earnedAt);
    reward.addedToBalance = true;
    adjustBalance(portfolio, reward.programId, reward.points);
  } else if (!earned && reward.earnedAt) {
    // Un-checking means it isn't earned, so its points come out of the balance either way.
    reward.earnedAt = null;
    reward.addedToBalance = false;
    adjustBalance(portfolio, reward.programId, -reward.points);
  }

  return writePortfolio(event.context.userId, portfolio);
});

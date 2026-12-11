// Create a reward to earn. With status "earned", it is logged as already earned:
// addToBalance false means its points are already counted in the program balance.
// addedToBalance records whether this app put the points in, so deleting or editing only reverses what it added.
export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const portfolio = await readPortfolio(event.context.userId);
  const program = findProgram(portfolio, body?.programId);
  const reward = { id: crypto.randomUUID(), programId: program.id, programName: program.name, ...parseReward(body), earnedAt: null, addedToBalance: false, createdAt: new Date().toISOString() };

  if (body?.status === "earned") {
    reward.earnedAt = parseEarnedAt(body.earnedAt);
    if (reward.kind === "certificate") {
      addCertificateFor(portfolio, reward);
    } else if (body.addToBalance) {
      adjustBalance(portfolio, program.id, reward.points);
      reward.addedToBalance = true;
    }
  }

  portfolio.rewards.push(reward);
  return writePortfolio(event.context.userId, portfolio);
});

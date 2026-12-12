// Create a reward to earn, for one of your programs or (with presetId) a listed program you don't track yet. With status "earned", it is logged as already earned:
// addToBalance false means its points are already counted in the program balance.
// addedToBalance records whether this app put the points in, so deleting or editing only reverses what it added.
export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const portfolio = await readPortfolio(event.context.userId);
  // A reward for a listed program you don't track yet adds that program (balance 0), unless you already have it.
  let program;
  if (!body?.programId && body?.presetId) {
    program = portfolio.programs.find((item) => item.presetId === body.presetId);
    if (!program) {
      program = programFromPreset(body.presetId, portfolio.settings.valuationSource);
      portfolio.programs.push(program);
    }
  } else {
    program = findProgram(portfolio, body?.programId);
  }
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

export const usePortfolio = () => {
  const portfolio = useState("portfolio", () => null);
  const error = useState("portfolio-error", () => "");

  const run = async (request) => {
    error.value = "";
    try {
      portfolio.value = await request();
    } catch (caught) {
      if (caught?.statusCode === 401) return navigateTo("/login");
      error.value = caught?.data?.statusMessage || caught?.statusMessage || "Something went wrong. Try again.";
      throw caught;
    }
  };

  return {
    portfolio,
    error,
    load: () => run(() => $fetch("/api/portfolio")),
    addProgram: (program) => run(() => $fetch("/api/programs", { method: "POST", body: program })),
    updateProgram: (id, program) => run(() => $fetch(`/api/programs/${id}`, { method: "PUT", body: program })),
    removeProgram: (id) => run(() => $fetch(`/api/programs/${id}`, { method: "DELETE" })),
    addReward: (reward) => run(() => $fetch("/api/rewards", { method: "POST", body: reward })),
    updateReward: (id, reward) => run(() => $fetch(`/api/rewards/${id}`, { method: "PUT", body: reward })),
    setRewardEarned: (id, earned) => run(() => $fetch(`/api/rewards/${id}/earned`, { method: "PUT", body: { earned } })),
    removeReward: (id) => run(() => $fetch(`/api/rewards/${id}`, { method: "DELETE" })),
    addRedemption: (redemption) => run(() => $fetch("/api/redemptions", { method: "POST", body: redemption })),
    removeRedemption: (id) => run(() => $fetch(`/api/redemptions/${id}`, { method: "DELETE" })),
    setSource: (valuationSource) => run(() => $fetch("/api/settings", { method: "PUT", body: { valuationSource } })),
  };
};

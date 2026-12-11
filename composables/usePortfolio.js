import { setLiveValues } from "#shared/programs.js";

export const usePortfolio = () => {
  const portfolio = useState("portfolio", () => null);
  const error = useState("portfolio-error", () => "");
  const loading = useState("portfolio-loading", () => null);

  const run = async (request) => {
    error.value = "";
    try {
      const next = await request();
      // Live valuations (AwardWallet) arrive with every response; load them before views recompute.
      if (next?.valuations) setLiveValues("awardwallet", next.valuations.awardwallet?.values);
      portfolio.value = next;
      return portfolio.value;
    } catch (caught) {
      if (caught?.statusCode === 401) {
        useState("authenticated").value = false;
        await navigateTo("/login", { replace: true });
        return null;
      }
      error.value = caught?.data?.statusMessage || caught?.statusMessage || "Something went wrong. Try again.";
      throw caught;
    }
  };

  const load = () => run(() => $fetch("/api/portfolio"));

  // Load once and share across views; concurrent callers wait on the same request.
  const ensureLoaded = () => {
    if (portfolio.value) return Promise.resolve(portfolio.value);
    loading.value ||= load().finally(() => { loading.value = null; });
    return loading.value;
  };

  const source = computed(() => portfolio.value?.settings?.valuationSource || "tpg");
  const valuations = computed(() => portfolio.value?.valuations || {});

  return {
    portfolio,
    error,
    source,
    valuations,
    load,
    ensureLoaded,
    addProgram: (program) => run(() => $fetch("/api/programs", { method: "POST", body: program })),
    updateProgram: (id, program) => run(() => $fetch(`/api/programs/${id}`, { method: "PUT", body: program })),
    removeProgram: (id) => run(() => $fetch(`/api/programs/${id}`, { method: "DELETE" })),
    addReward: (reward) => run(() => $fetch("/api/rewards", { method: "POST", body: reward })),
    updateReward: (id, reward) => run(() => $fetch(`/api/rewards/${id}`, { method: "PUT", body: reward })),
    setRewardEarned: (id, earned) => run(() => $fetch(`/api/rewards/${id}/earned`, { method: "PUT", body: { earned } })),
    removeReward: (id) => run(() => $fetch(`/api/rewards/${id}`, { method: "DELETE" })),
    addRedemption: (redemption) => run(() => $fetch("/api/redemptions", { method: "POST", body: redemption })),
    removeRedemption: (id) => run(() => $fetch(`/api/redemptions/${id}`, { method: "DELETE" })),
    useCertificate: (id, use) => run(() => $fetch(`/api/certificates/${id}/use`, { method: "PUT", body: use })),
    unuseCertificate: (id) => run(() => $fetch(`/api/certificates/${id}/use`, { method: "DELETE" })),
    setSource: (valuationSource) => run(() => $fetch("/api/settings", { method: "PUT", body: { valuationSource } })),
  };
};

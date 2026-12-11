// Session state is checked with the server once per app load, then kept in memory.
// Any API call that returns 401 clears it and sends the user to sign in (see usePortfolio).
export const useSession = () => {
  const authenticated = useState("authenticated", () => null);

  const check = async () => {
    if (authenticated.value === null) {
      authenticated.value = (await $fetch("/api/session")).authenticated;
    }
    return authenticated.value;
  };

  const signIn = async (password) => {
    await $fetch("/api/session", { method: "POST", body: { password } });
    authenticated.value = true;
  };

  const signOut = async () => {
    await $fetch("/api/session", { method: "DELETE" });
    authenticated.value = false;
    useState("portfolio").value = null;
    await navigateTo("/login", { replace: true });
  };

  return { authenticated, check, signIn, signOut };
};

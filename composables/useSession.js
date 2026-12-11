// Session state is checked with the server once per app load, then kept in memory.
// Any API call that returns 401 clears it and sends the user to sign in (see usePortfolio).
export const useSession = () => {
  const authenticated = useState("authenticated", () => null);
  const email = useState("session-email", () => null);

  const check = async () => {
    if (authenticated.value === null) {
      const session = await $fetch("/api/session");
      authenticated.value = session.authenticated;
      email.value = session.email;
    }
    return authenticated.value;
  };

  const requestCode = (address) => $fetch("/api/session/code", { method: "POST", body: { email: address } });

  const signIn = async (address, code) => {
    await $fetch("/api/session", { method: "POST", body: { email: address, code } });
    authenticated.value = true;
    email.value = address.trim().toLowerCase();
  };

  const signOut = async () => {
    await $fetch("/api/session", { method: "DELETE" });
    authenticated.value = false;
    email.value = null;
    useState("portfolio").value = null;
    await navigateTo("/login", { replace: true });
  };

  return { authenticated, email, check, requestCode, signIn, signOut };
};

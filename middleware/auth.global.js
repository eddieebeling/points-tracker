export default defineNuxtRouteMiddleware(async (to) => {
  const authenticated = await useSession().check();

  if (!authenticated && to.path !== "/login") return navigateTo("/login", { replace: true });
  if (authenticated && to.path === "/login") return navigateTo("/", { replace: true });
});

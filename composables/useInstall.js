// Whether and how this device can install the app. Chromium browsers fire `beforeinstallprompt`,
// which is kept so an Install button can show the browser's own prompt. iOS has no install API,
// so iPhone and iPad get instructions instead. Listening starts in plugins/install.client.js.
const promptEvent = shallowRef(null);
const installed = ref(false);
let listening = false;

const DISMISSED_KEY = "points-install-tip-dismissed";

export const listenForInstall = () => {
  if (listening) return;
  listening = true;
  installed.value = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  window.addEventListener("beforeinstallprompt", (event) => {
    // Show our own Install button instead of Chrome's mini-infobar.
    event.preventDefault();
    promptEvent.value = event;
  });
  window.addEventListener("appinstalled", () => {
    installed.value = true;
    promptEvent.value = null;
  });
};

const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export const useInstall = () => {
  const tipDismissed = useState("install-tip-dismissed", () => localStorage.getItem(DISMISSED_KEY) === "1");

  // installed | prompt (browser can install) | ios (manual steps) | unsupported
  const mode = computed(() => {
    if (installed.value) return "installed";
    if (promptEvent.value) return "prompt";
    return isIos() ? "ios" : "unsupported";
  });

  const install = async () => {
    const event = promptEvent.value;
    if (!event) return;
    event.prompt();
    const { outcome } = await event.userChoice;
    // A prompt event can only be used once.
    promptEvent.value = null;
    if (outcome === "accepted") installed.value = true;
  };

  const dismissTip = () => {
    tipDismissed.value = true;
    localStorage.setItem(DISMISSED_KEY, "1");
  };

  return { mode, install, tipDismissed, dismissTip };
};

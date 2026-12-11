// Start listening right away: `beforeinstallprompt` can fire before any view mounts.
export default defineNuxtPlugin(() => listenForInstall());

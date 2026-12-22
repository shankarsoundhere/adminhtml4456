if ("serviceWorker" in navigator) {
  let refreshing = false;

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });

  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register(
        "./service-worker.js",
        { scope: "./" }
      );

      console.log("Admin PWA Ready");
      registration.update().catch(() => {});
    } catch (error) {
      console.log("Admin PWA Error:", error);
    }
  });
}

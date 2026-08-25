export const publishMessage = (message, type = "info") => {
  window.dispatchEvent(
    new CustomEvent("skillswap-message", {
      detail: { message, type, id: Date.now() },
    })
  );
};

const PAGE_TRANSITION_MS = 360;

export function initLetter({ onComplete } = {}) {
  const pages = Array.from(document.querySelectorAll(".letter-page"));
  const previousButton = document.querySelector("#previousPage");
  const nextButton = document.querySelector("#nextPage");
  const pageIndicator = document.querySelector("#pageIndicator");

  if (!pages.length || !previousButton || !nextButton || !pageIndicator) {
    console.error("[LETTER] One or more letter elements are missing.");
    return { reset() {}, destroy() {} };
  }

  let currentPage = 0;
  let isAnimating = false;
  let isComplete = false;
  let completionTimer = 0;

  function updateControls() {
    previousButton.disabled = currentPage === 0 || isAnimating || isComplete;
    nextButton.disabled = isAnimating || isComplete;
    pageIndicator.textContent = `${String(currentPage + 1).padStart(2, "0")} — ${String(pages.length).padStart(2, "0")}`;
    nextButton.textContent = currentPage === pages.length - 1 ? "One last thing →" : "Next page →";
  }

  function setPageVisibility() {
    pages.forEach((page, index) => {
      const active = index === currentPage;
      page.classList.toggle("is-active", active);
      page.classList.remove("is-leaving");
      page.setAttribute("aria-hidden", String(!active));
    });
    updateControls();
  }

  function moveTo(targetPage) {
    if (isAnimating || isComplete || targetPage < 0 || targetPage >= pages.length || targetPage === currentPage) return;

    isAnimating = true;
    updateControls();

    const outgoing = pages[currentPage];
    const incoming = pages[targetPage];

    outgoing.classList.remove("is-active");
    outgoing.classList.add("is-leaving");
    outgoing.setAttribute("aria-hidden", "true");

    incoming.classList.add("is-active");
    incoming.setAttribute("aria-hidden", "false");

    currentPage = targetPage;
    updateControls();

    window.setTimeout(() => {
      outgoing.classList.remove("is-leaving");
      isAnimating = false;
      updateControls();
    }, PAGE_TRANSITION_MS);
  }

  function handlePrevious() {
    moveTo(currentPage - 1);
  }

  function handleNext() {
    if (isAnimating || isComplete) return;

    if (currentPage < pages.length - 1) {
      moveTo(currentPage + 1);
      return;
    }

    isComplete = true;
    updateControls();
    nextButton.textContent = "♡";
    console.log("[LETTER] Letter completed.");
    completionTimer = window.setTimeout(() => {
      if (typeof onComplete === "function") onComplete();
    }, 420);
  }

  function reset() {
    window.clearTimeout(completionTimer);
    currentPage = 0;
    isAnimating = false;
    isComplete = false;
    setPageVisibility();
  }

  previousButton.addEventListener("click", handlePrevious);
  nextButton.addEventListener("click", handleNext);
  setPageVisibility();

  return {
    reset,
    destroy() {
      window.clearTimeout(completionTimer);
      previousButton.removeEventListener("click", handlePrevious);
      nextButton.removeEventListener("click", handleNext);
    }
  };
}

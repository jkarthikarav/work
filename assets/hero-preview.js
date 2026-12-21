// Run before the shared slider setup so both versions use the same behavior.
(() => {
  const preview = document.getElementById("video-hero");
  const original = document.querySelector(".hero-inner");
  if (!preview || !original) return;

  const copy = original.cloneNode(true);
  const title = copy.querySelector("h1");
  const heading = document.createElement("h2");
  heading.className = title.className;
  heading.textContent = title.textContent;
  title.replaceWith(heading);

  const greeting = document.getElementById("greeting");
  const mirror = copy.querySelector("#greeting");
  mirror.removeAttribute("id");
  new MutationObserver(() => {
    mirror.textContent = greeting.textContent;
  }).observe(greeting, { childList: true });

  preview.append(copy);
  preview.hidden = false;

  const video = preview.querySelector("video");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  function update() {
    if (!visible || document.hidden || reduced.matches) {
      video.pause();
    } else {
      video.muted = true;
      video.play().catch(() => {}); // Keep the dark background if autoplay is blocked.
    }
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(preview);
  reduced.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  if (location.hash === "#video-hero") preview.scrollIntoView({ behavior: "instant" });
})();

const greetingElement = document.getElementById("greeting");

if (greetingElement && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const greetings = [
    "Hello, I'm Karthik",
    "Ciao, sono Karthi",
    "Hola, soy Kartik",
    "Привет я Картйк",
    "Bonjour, Appelez-moi Kartik",
  ];

  const characters = 'FGHIJcde=Afgckzlm"nop,qrsab' + "пнтЭряждииоевфбіиїтпд";
  let currentGreetingIndex = 0;

  function scrambleText(targetElement, newText) {
    const currentText = targetElement.textContent;
    const scramble = setInterval(() => {
      let scrambledText = "";

      for (let i = 0; i < newText.length; i++) {
        if (newText[i] === " ") {
          scrambledText += " ";
        } else if (currentText[i] && currentText[i] !== " " && Math.random() <= 0.5) {
          scrambledText += currentText[i];
        } else {
          scrambledText += characters.charAt(Math.floor(Math.random() * characters.length));
        }
      }

      targetElement.textContent = scrambledText;
    }, 50);

    setTimeout(() => {
      clearInterval(scramble);
      targetElement.textContent = newText;
    }, 1000);
  }

  function changeGreeting() {
    // Choose uniformly from the other greetings without repeating the current one.
    const offset = 1 + Math.floor(Math.random() * (greetings.length - 1));
    currentGreetingIndex = (currentGreetingIndex + offset) % greetings.length;
    scrambleText(greetingElement, greetings[currentGreetingIndex]);
  }

  setInterval(changeGreeting, 4000);
  changeGreeting();
}

const backToTop = document.querySelector(".page-back-top");

if (backToTop) {
  const intro = document.querySelector(".about-intro");
  const footer = document.querySelector(".site-footer");

  function updateBackToTop() {
    const introReached = intro.getBoundingClientRect().top <= 0;
    const footerVisible = footer.getBoundingClientRect().top < window.innerHeight;
    backToTop.hidden = !introReached || footerVisible;
  }

  window.addEventListener("scroll", updateBackToTop, { passive: true });
  window.addEventListener("resize", updateBackToTop);
  window.addEventListener("pageshow", updateBackToTop);
  updateBackToTop();
}

const navigation = document.querySelector(".site-navigation");
const pageHero = document.querySelector("main > :is(.hero, .hero-bottom)");

if (navigation && pageHero) {
  function updateNavigation() {
    const heroVisible = String(pageHero.getBoundingClientRect().bottom > 0);
    if (navigation.dataset.heroVisible !== heroVisible) {
      navigation.dataset.heroVisible = heroVisible;
    }
  }

  window.addEventListener("scroll", updateNavigation, { passive: true });
  window.addEventListener("resize", updateNavigation);
  window.addEventListener("pageshow", updateNavigation);
  new ResizeObserver(updateNavigation).observe(pageHero);
  updateNavigation();
}

function startVerticalSlider(container) {
  const slides = [...container.children];
  const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
  const interval = 20000;
  let index = 0;
  let timer;
  let animations = [];

  function schedule(delay = interval) {
    clearTimeout(timer);
    if (!motion.matches || document.hidden || container.matches(":focus-within") ||
        (matchMedia("(hover: hover)").matches && container.matches(":hover"))) return;
    timer = setTimeout(advance, delay);
  }

  function advance() {
    const previous = slides[index];
    index = (index + 1) % slides.length;
    const next = slides[index];
    const options = { duration: 700, easing: "cubic-bezier(.65,0,.25,1)" };
    previous.inert = true;
    next.inert = false;
    previous.style.visibility = "hidden";
    next.style.visibility = "visible";
    animations = [
      previous.animate([
        { transform: "translateY(0)", visibility: "visible" },
        { transform: "translateY(calc(-100% - 1rem))", visibility: "visible" }
      ], options),
      next.animate([
        { transform: "translateY(calc(100% + 1rem))" },
        { transform: "translateY(0)" }
      ], options)
    ];
    schedule();
  }

  function reset() {
    animations.forEach(animation => animation.cancel());
    slides.forEach(slide => {
      slide.inert = false;
      slide.style.removeProperty("visibility");
    });
    index = 0;
    schedule(interval + Number(container.dataset.offset || 0));
  }

  container.addEventListener("mouseenter", () => schedule());
  container.addEventListener("mouseleave", () => schedule());
  container.addEventListener("focusin", () => clearTimeout(timer));
  container.addEventListener("focusout", () => setTimeout(() => schedule(), 0));
  document.addEventListener("visibilitychange", () => schedule());
  motion.addEventListener("change", reset);
  reset();
}

document.querySelectorAll(".vertical-slider").forEach(startVerticalSlider);

document.querySelectorAll(".video-background > video").forEach(video => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  function update() {
    if (!visible || document.hidden || reduced.matches) {
      video.pause();
    } else {
      video.muted = true;
      video.play().catch(() => {}); // Keep the poster if autoplay is blocked.
    }
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(video);
  reduced.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
});

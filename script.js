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

  function advance() {
    // Keep each slider on its original cadence, even when a tick is skipped.
    timer = setTimeout(advance, interval);
    if (document.hidden || container.matches(":focus-within")) return;

    const previous = slides[index];
    index = (index + 1) % slides.length;
    const next = slides[index];
    const options = { duration: 700, easing: "cubic-bezier(.65,0,.25,1)" };
    previous.inert = true;
    next.inert = false;
    previous.style.visibility = "hidden";
    next.style.visibility = "visible";
    // Expand the gradient beyond the viewport at both ends of the slide
    // so stationary borders remain sharp. The mask disappears on finish.
    const maskImage = "linear-gradient(transparent, black 12%, black 88%, transparent)";
    animations = [
      container.animate([
        { maskImage, maskSize: "100% 132%" },
        { maskImage, maskSize: "100% 100%", offset: 0.18 },
        { maskImage, maskSize: "100% 100%", offset: 0.82 },
        { maskImage, maskSize: "100% 132%" }
      ], { duration: options.duration }),
      previous.animate([
        { transform: "translateY(0)", visibility: "visible" },
        { transform: "translateY(calc(-100% - 1rem))", visibility: "visible" }
      ], options),
      next.animate([
        { transform: "translateY(calc(100% + 1rem))" },
        { transform: "translateY(0)" }
      ], options)
    ];
  }

  function reset() {
    clearTimeout(timer);
    animations.forEach(animation => animation.cancel());
    slides.forEach(slide => {
      slide.inert = false;
      slide.style.removeProperty("visibility");
    });
    index = 0;
    if (motion.matches) {
      timer = setTimeout(advance, interval + Number(container.dataset.offset || 0));
    }
  }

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

document.querySelectorAll(".scroll-sequence").forEach(section => {
  const frame = section.querySelector(".scroll-frame");
  const items = [...frame.querySelectorAll("li")];
  const scales = frame.querySelectorAll(".bearing");
  const motion = matchMedia("screen and (min-height: 30rem) and (prefers-reduced-motion: no-preference)");
  let active = -1;
  let pending = false;

  function render() {
    pending = false;
    if (!motion.matches) return;
    const distance = section.offsetHeight - frame.offsetHeight;
    const progress = Math.min(1, Math.max(0, -section.getBoundingClientRect().top / distance));
    const position = progress * (items.length - 1);
    const index = Math.round(position);
    if (index !== active) {
      items.forEach((item, i) => item.classList.toggle("is-current", i === index));
      active = index;
    }
    const shift = "calc(" + (-9 * (position % 1)) + " * var(--step))";
    scales.forEach(scale => scale.style.setProperty("--shift", shift));
  }

  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(render);
  }

  function configure() {
    section.classList.toggle("is-pinned", motion.matches);
    if (motion.matches) {
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      render();
    } else {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    }
  }

  motion.addEventListener("change", configure);
  window.addEventListener("pageshow", schedule);
  configure();
});

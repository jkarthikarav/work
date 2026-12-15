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

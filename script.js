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

// Each pair of triangles meets the next pair at a diamond-shaped facet.
function headerFacets() {
  const top = [0, 17, 39, 60, 81, 100].map(x => [x, 0]);
  const bottom = [0, 22, 36, 64, 78, 100].map(x => [x, 100]);
  const centers = [[8, 43], [29, 61], [48, 39], [71, 55], [92, 46]];
  const shapes = [[top[0], centers[0], bottom[0]]];
  centers.forEach((point, i) => {
    shapes.push([top[i], top[i + 1], point], [bottom[i], bottom[i + 1], point]);
    if (i > 0) shapes.push([centers[i - 1], top[i], point, bottom[i]]);
  });
  shapes.push([top[5], bottom[5], centers[4]]);
  return shapes;
}

function createHeaderShards(header) {
  const layer = document.createElement("div");
  layer.className = "header-shards";
  layer.setAttribute("aria-hidden", "true");
  layer.inert = true;

  const pieces = headerFacets().map((points, i) => {
    const piece = document.createElement("div");
    piece.className = header.className;
    piece.append(...Array.from(header.children, child => child.cloneNode(true)));
    const x = points.reduce((sum, p) => sum + p[0], 0) / points.length;
    const y = points.reduce((sum, p) => sum + p[1], 0) / points.length;
    piece.style.clipPath = "polygon(" + points.map(p => p.join("% ") + "%").join(", ") + ")";
    piece.style.transformOrigin = x + "% " + y + "%";
    layer.append(piece);
    return {
      piece,
      dx: (x - 50) * .52,
      dy: y > 70 ? 15 + i % 8 : -22 - (i * 7) % 18,
      spin: (i % 2 ? 1 : -1) * (5 + i % 9)
    };
  });
  header.after(layer);
  return { layer, pieces };
}

if (navigation && pageHero) {
  const header = navigation.querySelector(".site-header");
  const motion = window.matchMedia("(min-width: 969px) and (prefers-reduced-motion: no-preference)");
  let shards;
  let frame;
  let lastTime;
  let spread = 0;
  let target = null;

  function settle() {
    cancelAnimationFrame(frame);
    shards?.layer.remove();
    shards = null;
    spread = target;
  }

  function animateHeader(now) {
    // Keep one reversible timeline, even when scrolling back across the hero.
    const step = Math.max(0, now - lastTime) / 450;
    lastTime = now;
    spread = target ? Math.min(1, spread + step) : Math.max(0, spread - step);
    if (spread === target) {
      settle();
      return;
    }
    const amount = spread * spread * (3 - 2 * spread);
    for (const { piece, dx, dy, spin } of shards.pieces) {
      piece.style.transform = `translate(${dx * amount}px, ${dy * amount}px) rotate(${spin * amount}deg)`;
      piece.style.opacity = 1 - amount;
    }
    frame = requestAnimationFrame(animateHeader);
  }

  function updateNavigation() {
    const next = pageHero.getBoundingClientRect().bottom > 0 ? 1 : 0;
    if (next === target) return;
    const initial = target === null;
    target = next;
    navigation.dataset.heroVisible = String(Boolean(target));
    if (initial || !motion.matches) {
      settle();
    } else if (!shards) {
      shards = createHeaderShards(header);
      lastTime = performance.now();
      animateHeader(lastTime);
    }
  }

  motion.addEventListener("change", settle);
  window.addEventListener("scroll", updateNavigation, { passive: true });
  window.addEventListener("resize", updateNavigation);
  window.addEventListener("pageshow", updateNavigation);
  new ResizeObserver(updateNavigation).observe(pageHero);
  updateNavigation();
}

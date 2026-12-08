/**
 * AnimateBox.dev — Stagger Text (HTML/JS)
 * https://animatebox.dev
 *
 * 3D per-character flip with staggered delay on hover or enter.
 * © AnimateBox.dev — free / licensed use per product terms.
 */

const DEFAULTS = {
  /** Headline text; falls back to root textContent */
  text: null,
  /** near-black / white only by default */
  color: null,
  flipColor: null,
  /** Seconds between each character start */
  staggerDuration: 0.05,
  /** Wave origin */
  staggerFrom: "first", // first | last | center | random
  /** hover = pointer enter; enter = play once on mount */
  animation: "hover", // hover | enter
  /** Cube flip axis */
  rotateDirection: "top", // top | bottom | left | right
  /** Flip duration per character (seconds) */
  duration: 0.55,
  /** CSS easing — spring-like default */
  ease: "cubic-bezier(0.22, 1, 0.36, 1)",
  /** CSS perspective on the root */
  perspective: null,
  /** Align words: start | center | end */
  align: "center",
};

/**
 * Build resting / flipped transforms for a cube element.
 * Left/right use measured half-width so the cube depth matches the glyph.
 * @param {string} dir
 * @param {number} halfPx
 */
function cubeTransforms(dir, halfPx) {
  const half = `${Math.max(halfPx, 0.5)}px`;

  if (dir === "bottom") {
    return {
      resting: "translateZ(-0.5lh) rotateX(0deg)",
      flipped: "translateZ(-0.5lh) rotateX(-90deg)",
    };
  }
  if (dir === "left") {
    return {
      resting: `translateZ(-${half}) rotateY(0deg)`,
      flipped: `translateZ(-${half}) rotateY(90deg)`,
    };
  }
  if (dir === "right") {
    return {
      resting: `translateZ(-${half}) rotateY(0deg)`,
      flipped: `translateZ(-${half}) rotateY(-90deg)`,
    };
  }
  // top (default)
  return {
    resting: "translateZ(-0.5lh) rotateX(0deg)",
    flipped: "translateZ(-0.5lh) rotateX(90deg)",
  };
}

const HAS_SEGMENTER =
  typeof Intl !== "undefined" && typeof Intl.Segmenter === "function";

/**
 * @param {string} text
 * @returns {string[]}
 */
function splitIntoCharacters(text) {
  if (HAS_SEGMENTER) {
    const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

/**
 * @param {string} content
 * @returns {{ characters: string[]; needsSpace: boolean }[]}
 */
function splitWords(content) {
  const words = content.split(" ");
  return words.map((word, index) => ({
    characters: splitIntoCharacters(word),
    needsSpace: index !== words.length - 1,
  }));
}

/**
 * @param {number} index
 * @param {number} total
 * @param {string} from
 * @param {number} step
 * @param {number} [randomPivot]
 */
function getStaggerDelay(index, total, from, step, randomPivot) {
  if (from === "last") return (total - 1 - index) * step;
  if (from === "center") {
    const center = Math.floor(total / 2);
    return Math.abs(center - index) * step;
  }
  if (from === "random") {
    const pivot =
      typeof randomPivot === "number"
        ? randomPivot
        : Math.floor(Math.random() * total);
    return Math.abs(pivot - index) * step;
  }
  return index * step;
}

/**
 * @param {HTMLElement} root
 * @param {typeof DEFAULTS} opts
 */
function applyTheme(root, opts) {
  if (opts.color) root.style.setProperty("--ab-stagger-color", opts.color);
  if (opts.flipColor) {
    root.style.setProperty("--ab-stagger-flip-color", opts.flipColor);
  } else if (opts.color) {
    root.style.setProperty("--ab-stagger-flip-color", opts.color);
  }
  if (opts.perspective) {
    root.style.setProperty(
      "--ab-stagger-perspective",
      typeof opts.perspective === "number"
        ? `${opts.perspective}px`
        : String(opts.perspective)
    );
  }
  if (opts.align === "start" || opts.align === "left") {
    root.style.setProperty("--ab-stagger-align", "flex-start");
  } else if (opts.align === "end" || opts.align === "right") {
    root.style.setProperty("--ab-stagger-align", "flex-end");
  } else {
    root.style.setProperty("--ab-stagger-align", "center");
  }
}

/**
 * Measure each glyph and set --ab-stagger-half for Y-axis cube depth.
 * @param {HTMLElement[]} charEls
 */
function measureHalves(charEls) {
  for (const charEl of charEls) {
    const half = Math.max(charEl.offsetWidth / 2, 0.5);
    charEl.style.setProperty("--ab-stagger-half", `${half}px`);
  }
}

/**
 * @param {HTMLElement} root
 * @param {string} content
 * @returns {{ cubeEls: HTMLElement[]; charEls: HTMLElement[] }}
 */
function buildMarkup(root, content) {
  root.replaceChildren();
  root.setAttribute("aria-label", content);

  const parts = splitWords(content);
  /** @type {HTMLElement[]} */
  const cubeEls = [];
  /** @type {HTMLElement[]} */
  const charEls = [];

  for (const word of parts) {
    const wordEl = document.createElement("span");
    wordEl.className = "ab-stagger-text__word";
    wordEl.setAttribute("aria-hidden", "true");

    for (const char of word.characters) {
      const charEl = document.createElement("span");
      charEl.className = "ab-stagger-text__char";

      const cube = document.createElement("span");
      cube.className = "ab-stagger-text__cube";

      const front = document.createElement("span");
      front.className = "ab-stagger-text__face ab-stagger-text__face--front";
      front.textContent = char;

      const back = document.createElement("span");
      back.className = "ab-stagger-text__face ab-stagger-text__face--back";
      back.textContent = char;

      cube.append(front, back);
      charEl.append(cube);
      wordEl.append(charEl);
      charEls.push(charEl);
      cubeEls.push(cube);
    }

    root.append(wordEl);

    if (word.needsSpace) {
      const space = document.createElement("span");
      space.className = "ab-stagger-text__space";
      space.setAttribute("aria-hidden", "true");
      space.textContent = " ";
      root.append(space);
    }
  }

  // Width is available after attach; half-depth drives left/right cubes
  measureHalves(charEls);

  return { cubeEls, charEls };
}

/**
 * @param {HTMLElement | string} target
 * @param {Partial<typeof DEFAULTS>} options
 * @returns {{ destroy: () => void; setOptions: (next: object) => void; play: () => Promise<void> }}
 */
function createStaggerText(target, options = {}) {
  const root =
    typeof target === "string" ? document.querySelector(target) : target;
  if (!root) throw new Error("createStaggerText: root element not found");

  const opts = { ...DEFAULTS, ...options };
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /** @type {HTMLElement[]} */
  let cubeEls = [];
  /** @type {HTMLElement[]} */
  let charEls = [];
  /** @type {Animation[]} */
  let activeAnims = [];
  let isAnimating = false;
  let canTriggerHover = true;
  let destroyed = false;
  let randomPivot = 0;
  /** @type {ResizeObserver | null} */
  let ro = null;

  root.classList.add("ab-stagger-text");
  root.dataset.animatebox = "stagger-text";
  root.dataset.abBrand = "AnimateBox.dev";
  root.dataset.dir = opts.rotateDirection;
  root.dataset.trigger = opts.animation;
  root.dataset.reduced = reducedMotion ? "true" : "false";

  applyTheme(root, opts);

  const content =
    (opts.text != null && String(opts.text)) ||
    (root.textContent || "").trim() ||
    "Hover me";

  ({ cubeEls, charEls } = buildMarkup(root, content));

  // Re-measure after fonts settle (half-width for left/right)
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (destroyed) return;
      measureHalves(charEls);
    });
  }

  if (typeof ResizeObserver !== "undefined") {
    ro = new ResizeObserver(() => {
      if (destroyed) return;
      measureHalves(charEls);
    });
    ro.observe(root);
  }

  /**
   * @returns {Promise<void>}
   */
  async function play() {
    if (destroyed || isAnimating || reducedMotion) return;
    if (!cubeEls.length) return;

    isAnimating = true;
    measureHalves(charEls);

    const dir = opts.rotateDirection;
    const total = cubeEls.length;
    randomPivot = Math.floor(Math.random() * total);

    const delays = cubeEls.map((_, index) =>
      getStaggerDelay(
        index,
        total,
        opts.staggerFrom,
        opts.staggerDuration,
        randomPivot
      )
    );

    activeAnims.forEach((a) => a.cancel());
    activeAnims = [];

    const durationMs = Math.max(0, opts.duration) * 1000;

    try {
      const flips = cubeEls.map((el, index) => {
        const half = (charEls[index] && charEls[index].offsetWidth / 2) || 0.5;
        const { resting, flipped } = cubeTransforms(dir, half);

        const anim = el.animate(
          [{ transform: resting }, { transform: flipped }],
          {
            duration: durationMs,
            delay: delays[index] * 1000,
            easing: opts.ease,
            fill: "forwards",
          }
        );
        activeAnims.push(anim);
        return anim.finished.catch(() => {});
      });

      await Promise.all(flips);
      if (destroyed) return;

      // Snap back instantly on pointer leave
      cubeEls.forEach((el, index) => {
        el.getAnimations().forEach((a) => a.cancel());
        const half = (charEls[index] && charEls[index].offsetWidth / 2) || 0.5;
        el.style.transform = cubeTransforms(dir, half).resting;
      });
      requestAnimationFrame(() => {
        if (destroyed) return;
        cubeEls.forEach((el) => {
          el.style.transform = "";
        });
      });
    } finally {
      activeAnims = [];
      if (!destroyed) isAnimating = false;
    }
  }

  function onPointerEnter() {
    if (opts.animation !== "hover" || !canTriggerHover) return;
    canTriggerHover = false;
    play();
  }

  function onPointerLeave() {
    canTriggerHover = true;
  }

  if (!reducedMotion && opts.animation === "hover") {
    root.addEventListener("pointerenter", onPointerEnter);
    root.addEventListener("pointerleave", onPointerLeave);
  }

  if (!reducedMotion && opts.animation === "enter") {
    requestAnimationFrame(() => {
      if (!destroyed) play();
    });
  }

  return {
    play,
    setOptions(next) {
      Object.assign(opts, next);
      root.dataset.dir = opts.rotateDirection;
      root.dataset.trigger = opts.animation;
      applyTheme(root, opts);

      if (next.text != null) {
        ({ cubeEls, charEls } = buildMarkup(root, String(next.text)));
      } else {
        measureHalves(charEls);
      }
    },
    destroy() {
      destroyed = true;
      activeAnims.forEach((a) => a.cancel());
      activeAnims = [];
      if (ro) {
        ro.disconnect();
        ro = null;
      }
      root.removeEventListener("pointerenter", onPointerEnter);
      root.removeEventListener("pointerleave", onPointerLeave);
      root.replaceChildren();
      root.removeAttribute("aria-label");
      delete root.dataset.animatebox;
      delete root.dataset.abBrand;
      delete root.dataset.dir;
      delete root.dataset.trigger;
      delete root.dataset.reduced;
      root.classList.remove("ab-stagger-text");
    },
  };
}

globalThis.createStaggerText = createStaggerText;

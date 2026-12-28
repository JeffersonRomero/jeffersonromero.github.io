const rotationDelay = 9000;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

document.querySelectorAll("[data-carousel]").forEach((carousel) => {
  const slides = [...carousel.querySelectorAll("[data-slide]")];
  const project = carousel.closest("article");
  const assignment = project.querySelector("[data-current-assignment]");
  let index = 0;
  let playing = !reducedMotion.matches;
  let visible = false;
  let hovered = false;
  let timer;

  const controls = document.createElement("div");
  controls.className = "carousel-controls";
  controls.innerHTML = `
    <button type="button" data-previous aria-label="Previous slide">←</button>
    <output aria-live="off">1 / ${slides.length}</output>
    <button type="button" data-next aria-label="Next slide">→</button>
    <button type="button" data-toggle></button>
  `;
  carousel.append(controls);

  const counter = controls.querySelector("output");
  const toggle = controls.querySelector("[data-toggle]");

  function schedule() {
    window.clearTimeout(timer);
    if (playing && visible && !hovered && !project.contains(document.activeElement) && !document.hidden) {
      timer = window.setTimeout(() => showSlide(index + 1), rotationDelay);
    }
  }

  function setPlaying(value) {
    playing = value;
    toggle.textContent = playing ? "Pause" : "Play";
    toggle.setAttribute("aria-label", playing ? "Pause slide rotation" : "Play slide rotation");
    counter.setAttribute("aria-live", playing ? "off" : "polite");
    schedule();
  }

  function showSlide(next) {
    slides[index].hidden = true;
    index = (next + slides.length) % slides.length;
    const slide = slides[index];
    slide.hidden = false;
    if (assignment) {
      assignment.href = slide.dataset.assignmentUrl;
      assignment.textContent = slide.dataset.assignmentLabel;
    }
    counter.textContent = `${index + 1} / ${slides.length}`;
    schedule();
  }

  controls.querySelector("[data-previous]").addEventListener("click", () => {
    setPlaying(false);
    showSlide(index - 1);
  });
  controls.querySelector("[data-next]").addEventListener("click", () => {
    setPlaying(false);
    showSlide(index + 1);
  });
  toggle.addEventListener("click", () => setPlaying(!playing));
  project.addEventListener("pointerenter", (event) => {
    hovered = event.pointerType === "mouse";
    schedule();
  });
  project.addEventListener("pointerleave", () => {
    hovered = false;
    schedule();
  });
  project.addEventListener("focusin", schedule);
  project.addEventListener("focusout", () => window.requestAnimationFrame(schedule));
  document.addEventListener("visibilitychange", schedule);
  reducedMotion.addEventListener("change", (event) => {
    if (event.matches) setPlaying(false);
  });

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }, { threshold: 0.35 });
  observer.observe(carousel);
  setPlaying(playing);
});

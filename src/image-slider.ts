import './styles/image-slider.css';

for (const slider of document.querySelectorAll<HTMLElement>('[data-image-slider]')) {
  const track = slider.querySelector<HTMLElement>('.image-slider__track')!;
  const slides = Array.from(slider.querySelectorAll<HTMLElement>('.image-slider__slide'));
  const bullets = Array.from(slider.querySelectorAll<HTMLButtonElement>('.image-slider__bullet'));
  const announcement = slider.querySelector<HTMLElement>('[role="status"]')!;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let frame = 0;

  function updateCurrent() {
    const index = Math.round(track.scrollLeft / track.clientWidth);
    if (index === current || !slides[index]) return;
    current = index;
    bullets.forEach((bullet, i) => {
      if (i === current) bullet.setAttribute('aria-current', 'true');
      else bullet.removeAttribute('aria-current');
    });
    announcement.textContent = `Слайд ${slides[current].getAttribute('aria-label')}`;
  }

  function goTo(index: number) {
    const target = (index + slides.length) % slides.length;
    track.scrollTo({ left: target * track.clientWidth, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    return target;
  }

  bullets.forEach((bullet, index) => bullet.addEventListener('click', () => goTo(index)));
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(updateCurrent);
  }, { passive: true });

  slider.addEventListener('keydown', (event) => {
    const index = event.key === 'ArrowRight' ? current + 1
      : event.key === 'ArrowLeft' ? current - 1
      : event.key === 'Home' ? 0
      : event.key === 'End' ? slides.length - 1 : undefined;
    if (index === undefined) return;
    event.preventDefault();
    const target = goTo(index);
    if (bullets.includes(document.activeElement as HTMLButtonElement)) bullets[target].focus({ preventScroll: true });
  });

  new ResizeObserver(() => {
    track.scrollTo({ left: current * track.clientWidth, behavior: 'instant' });
  }).observe(track);
}

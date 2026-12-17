(() => {
  const track = document.querySelector('.track');
  const slides = Array.from(track.children);
  const status = document.querySelector('#slide-status');
  let idle;
  const step = () => slides[1].offsetLeft - slides[0].offsetLeft;
  const count = () => Math.max(1, Math.round(track.clientWidth / step()));
  const position = () => Math.round(track.scrollLeft / step());
  let target = null;
  function move(by) {
    const end = slides.length - count();
    let next = (target ?? position()) + by;
    if (next > end) next = 0;
    if (next < 0) next = end;
    target = next;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({left: next * step(), behavior: reduce ? 'instant' : 'smooth'});
  }
  track.addEventListener('scroll', () => {
    clearTimeout(idle);
    idle = setTimeout(() => {
      target = null;
      status.textContent = slides.slice(position(), position() + count())
        .map(slide => slide.querySelector('h3').textContent).join(', ');
    }, 150);
  }, {passive:true});
  document.querySelector('.previous').onclick = () => move(-1);
  document.querySelector('.following').onclick = () => move(1);
  document.querySelector('.features').addEventListener('keydown', event => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const by = event.key === 'ArrowRight' ? 1 : -1;
    const slide = event.target.closest('.slide');
    if (slide) {
      const index = (slides.indexOf(slide) + by + slides.length) % slides.length;
      slides[index].querySelector('a').focus({preventScroll:true});
      track.scrollTo({left: Math.min(index, slides.length - count()) * step()});
    } else move(by);
  });
})();


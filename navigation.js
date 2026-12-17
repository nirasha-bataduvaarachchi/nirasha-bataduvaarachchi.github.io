// The horizontal list stays open on phones. The menu exposes all sections at once.
(() => {
  document.documentElement.classList.add('enhanced');
  const nav = document.querySelector('#tabs');
  const menu = document.querySelector('.menu');
  const masthead = document.querySelector('.masthead');
  const active = nav.querySelector('[aria-current]');
  function fadeEdges() {
    nav.style.setProperty('--start', nav.scrollLeft > 2 ? 'transparent' : 'black');
    nav.style.setProperty('--end', nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 2 ? 'transparent' : 'black');
  }
  nav.addEventListener('scroll', fadeEdges, {passive:true});
  function centerTab() {
    nav.scrollLeft = active.offsetLeft - nav.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
    fadeEdges();
  }
  function setOpen(open) {
    masthead.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Collapse sections' : 'Show all sections');
    if (!open) centerTab();
  }
  menu.onclick = () => setOpen(!masthead.classList.contains('open'));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && masthead.classList.contains('open')) {
      setOpen(false);
      menu.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!masthead.contains(event.target) && masthead.classList.contains('open')) setOpen(false);
  });
  window.addEventListener('pageshow', () => setOpen(false));
  window.addEventListener('resize', () => { if (!masthead.classList.contains('open')) centerTab() });
  document.fonts.ready.then(centerTab);
})();


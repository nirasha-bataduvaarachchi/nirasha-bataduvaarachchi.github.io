(() => {
  const filters = Array.from(document.querySelectorAll('[data-filter]'));
  const events = Array.from(document.querySelectorAll('.collection'));
  const total = document.querySelector('#total');
  const pager = document.querySelector('.pagination');
  const pageNumbers = document.querySelector('.page-numbers');
  const prev = pager.querySelector('.previous'), next = pager.querySelector('.following');
  const perPage = 6;
  let current = 'all', page = 1;
  function render() {
    const [filter, number] = location.hash.slice(1).split('/');
    const anchor = events.find(event => event.id === filter);
    current = filters.some(b => b.dataset.filter === filter) ? filter : 'all';
    const shown = events.filter(card => current === 'all' ||
      card.dataset.categories.toLowerCase().split(' ').includes(current));
    const pages = Math.ceil(shown.length / perPage);
    page = anchor ? Math.floor(events.indexOf(anchor)/perPage)+1 :
      Math.min(pages, Math.max(1, parseInt(number, 10) || 1));
    const visible = shown.slice((page-1)*perPage, page*perPage);
    filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === current)));
    for (const card of events) {
      card.hidden = !visible.includes(card);
      const link = card.querySelector('a');
      link.setAttribute('href', 'album-' + card.id + '.html' +
        (current === 'all' && page === 1 ? '' : '?from=' + current + '-' + page));
    }
    const photos = shown.reduce((sum, c) => sum + Number(c.dataset.count), 0);
    total.textContent = shown.length + ' events · ' + photos + ' photos';
    pager.hidden = pages < 2;
    prev.disabled = page === 1;
    next.disabled = page === pages;
    pageNumbers.replaceChildren();
    for(let i=1; i<=pages; i++) {
      const btn = document.createElement('button');
      btn.className = 'round';
      btn.textContent = i;
      btn.setAttribute('aria-label', 'Page ' + i);
      if (i === page) btn.setAttribute('aria-current','page');
      btn.onclick = () => change(current, i, true);
      pageNumbers.append(btn);
    }
    if (anchor) requestAnimationFrame(() => anchor.scrollIntoView({block:'center'}));
  }
  function change(filter, n, goTop=false) {
    const hash = '#' + filter + (n > 1 ? '/' + n : '');
    if (location.hash !== hash) history.pushState(null,'',hash);
    render();
    if (goTop) {
      window.scrollTo(0,0);
      filters.find(btn => btn.dataset.filter === current).focus({preventScroll:true});
    }
  }
  filters.forEach(btn => btn.onclick = () => change(btn.dataset.filter,1));
  prev.onclick = () => change(current, page-1, true);
  next.onclick = () => change(current, page+1, true);
  window.addEventListener('hashchange', render);
  render();
})();


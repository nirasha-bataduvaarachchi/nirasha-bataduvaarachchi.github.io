(() => {
  const filters = document.querySelectorAll('.filters button');
  const input = document.querySelector('.search input');
  const all = Array.from(document.querySelectorAll('.paper'));
  const message = document.getElementById('paper-count');
  const none = document.querySelector('.no-results');
  let year = filters[1].dataset.year;
  function render() {
    const words = input.value.toLowerCase().trim().split(/\s+/);
    filters.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.year===year)));
    let count=0;
    for (const paper of all) {
      const searchable = (paper.textContent+' '+paper.querySelector('a').href).toLowerCase();
      const match = (year==='All years' || paper.dataset.year===year) && words.every(w => searchable.includes(w));
      paper.hidden = !match;
      if (match) count++;
    }
    message.textContent = count + ' of ' + all.length + ' publications';
    none.hidden = count!==0;
  }
  filters.forEach(btn => btn.onclick = () => {year=btn.dataset.year; render()});
  input.oninput = () => {year='All years'; render()};
  none.querySelector('button').onclick = () => {input.value=''; input.oninput(); input.focus()};
  render();
})();


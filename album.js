(() => {
  const viewer = document.getElementById('viewer');
  const photos = Array.from(document.querySelectorAll('.thumb'));
  const enlarge = document.querySelector('.enlarge');
  const preview = enlarge.querySelector('img');
  const full = document.getElementById('full-photo');
  const frame = document.querySelector('.light-image');
  const zoomBtn = viewer.querySelector('.zoom');
  const from = new URLSearchParams(location.search).get('from');
  if (from && /^(all|awards|leadership|internships|presentations|conferences)-[123]$/.test(from)) {
    const [category, page] = from.split('-');
    document.querySelector('.back').href = 'gallery.html#' + category + (page === '1' ? '' : '/' + page);
  }
  let index = 0;
  function zoom(on, x=.5, y=.5) {
    if (on) {
      const {w,h} = {w:Number(photos[index].dataset.width),h:Number(photos[index].dataset.height)};
      const fit = Math.min(frame.clientWidth/w,frame.clientHeight/h,1);
      frame.style.setProperty('--magnified-width',Math.round(w * Math.max(1,fit*2))+'px');
    }
    frame.classList.toggle('zoomed',on);
    zoomBtn.setAttribute('aria-label',on ? 'Zoom out' : 'Zoom in');
    zoomBtn.title = on ? 'Zoom out' : 'Zoom in';
    viewer.classList.toggle('magnified', on);
    if (on) {
      frame.scrollLeft = x * frame.scrollWidth - frame.clientWidth/2;
      frame.scrollTop = y * frame.scrollHeight - frame.clientHeight/2;
    } else frame.scrollTo(0,0);
  }
  function loadFullPhoto() {
    const thumb = photos[index];
    zoom(false);
    full.alt = thumb.dataset.caption;
    full.width = Number(thumb.dataset.width);
    full.style.setProperty('--native-width',thumb.dataset.width+'px');
    full.height = Number(thumb.dataset.height);
    const original = new Image();
    original.onload = () => {
      if (thumb === photos[index] && viewer.open) full.src = original.src;
    };
    original.src = thumb.href;
    full.src = original.complete && original.naturalWidth ? original.src : thumb.dataset.preview;
    viewer.querySelector('.original').href = thumb.href;
  }
  function select(n) {
    index = (n+photos.length) % photos.length;
    const active = photos[index];
    const data = active.dataset;
    photos.forEach(p => p.setAttribute('aria-current',String(p===active)));
    preview.alt = data.caption;
    preview.width = Number(data.width);
    preview.height = Number(data.height);
    preview.srcset = data.preview + ' 440w, ' + data.large + ' ' + Math.min(840,Number(data.width)) + 'w';
    preview.src = data.preview;
    enlarge.href = active.href;
    for (const node of document.querySelectorAll('.caption')) node.textContent = data.caption;
    for (const node of document.querySelectorAll('.photo-index')) node.textContent = (index+1)+' / '+photos.length;
    if (viewer.open) loadFullPhoto();
  }
  photos.forEach((photo, n) => photo.onclick = e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    select(n);
  });
  document.querySelectorAll('.previous').forEach(btn => btn.onclick = () => select(index-1));
  document.querySelectorAll('.following').forEach(btn => btn.onclick = () => select(index+1));
  enlarge.onclick = e => {
    if (!viewer.showModal || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    viewer.showModal();
    document.documentElement.classList.add('viewing');
    loadFullPhoto();
  };
  zoomBtn.onclick = () => zoom(!frame.classList.contains('zoomed'));
  full.onclick = e => {
    const rect = full.getBoundingClientRect();
    zoom(!frame.classList.contains('zoomed'), (e.clientX-rect.x)/rect.width, (e.clientY-rect.y)/rect.height);
  };
  viewer.querySelector('.close').onclick = () => viewer.close();
  viewer.addEventListener('click',e => {
    if (e.target===viewer || e.target===frame) viewer.close();
  });
  viewer.addEventListener('close', () => {
    zoom(false);
    document.documentElement.classList.remove('viewing');
    enlarge.focus({preventScroll:true});
  });
  document.addEventListener('keydown',e => {
    if (e.altKey || e.ctrlKey || e.shiftKey || e.metaKey || photos.length < 2) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      if (frame.classList.contains('zoomed')) return;
      e.preventDefault();
      select(index + (e.key==='ArrowRight' ? 1 : -1));
      if (e.target.closest('.thumb')) photos[index].focus({preventScroll:true});
    }
  });
  // Leave native page scrolling and pinch gestures intact.
  for (const area of [enlarge,frame]) {
    let start = null, lastSwipe = -Infinity;
    area.addEventListener('touchstart', e => {
      start = e.touches.length===1 && !frame.classList.contains('zoomed') ? e.touches[0] : null;
    }, {passive:true});
    area.addEventListener('touchend', e => {
      if (!start || photos.length<2) return;
      const dx = e.changedTouches[0].clientX-start.clientX, dy = e.changedTouches[0].clientY-start.clientY;
      start=null;
      if (Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.6) {
        select(index+(dx<0 ? 1 : -1));
        lastSwipe = performance.now();
      }
    }, {passive:true});
    area.addEventListener('click', e => {
      if (performance.now()-lastSwipe<350) {
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    },true);
  }
})();


(function(){
  const CATALOG_BASE = 'https://aa612758-glitch.github.io/snapphone-catalog/';
  const PAGE_SIZE = 24;
  const root = document.getElementById('catalogRoot');
  if(!root) return;

  const slug = root.dataset.brand;
  const storeUrl = root.dataset.store || 'https://www.snapphoneksa.com/landing/ar/products';
  const brandName = root.dataset.name || slug;

  const countEl = document.getElementById('catCount');
  const searchEl = document.getElementById('catSearch');
  const clrEl = document.getElementById('catClear');
  const pillsEl = document.getElementById('catPills');
  const gridEl = document.getElementById('catGrid');
  const moreBtn = document.getElementById('catMore');

  let allItems = [];
  let filtered = [];
  let activeCat = 'الكل';
  let query = '';
  let shown = PAGE_SIZE;

  const esc = s => String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const imgUrl = path => CATALOG_BASE + encodeURI(path);

  // Build modal once
  const modal = document.createElement('div');
  modal.className = 'pmod';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.innerHTML = `
    <div class="psheet">
      <div class="phead">
        <span class="eyb" style="margin:0">${esc(brandName)}</span>
        <button type="button" class="pclose" aria-label="إغلاق">×</button>
      </div>
      <div class="pstage"><img id="pmImg" src="" alt=""></div>
      <div class="pthumbs" id="pmThumbs"></div>
      <div class="pmeta" id="pmMeta"></div>
      <h3 id="pmTitle"></h3>
      <p class="pdesc" id="pmDesc"></p>
      <div class="pacts">
        <a class="go-s" href="${esc(storeUrl)}" target="_blank" rel="noopener">الذهاب إلى المتجر ←</a>
        <a class="go-c" href="tel:920035427">اطلب بالجملة</a>
      </div>
    </div>`;
  document.body.appendChild(modal);

  const pmImg = modal.querySelector('#pmImg');
  const pmThumbs = modal.querySelector('#pmThumbs');
  const pmMeta = modal.querySelector('#pmMeta');
  const pmTitle = modal.querySelector('#pmTitle');
  const pmDesc = modal.querySelector('#pmDesc');
  const closeModal = () => { modal.classList.remove('open'); document.body.style.overflow = ''; };

  modal.querySelector('.pclose').onclick = closeModal;
  modal.onclick = e => { if(e.target === modal) closeModal(); };
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && modal.classList.contains('open')) closeModal(); });

  function openProduct(item){
    const imgs = item.i || [];
    pmImg.src = imgs[0] ? imgUrl(imgs[0]) : '';
    pmImg.alt = item.n || item.m;
    pmThumbs.innerHTML = imgs.length > 1
      ? imgs.map((im, idx) => `<button type="button" class="pthumb${idx===0?' on':''}" data-idx="${idx}"><img src="${imgUrl(im)}" alt="" loading="lazy"></button>`).join('')
      : '';
    pmThumbs.querySelectorAll('.pthumb').forEach(btn => {
      btn.onclick = () => {
        pmThumbs.querySelectorAll('.pthumb').forEach(b => b.classList.remove('on'));
        btn.classList.add('on');
        pmImg.src = imgUrl(imgs[+btn.dataset.idx]);
      };
    });
    pmMeta.innerHTML =
      (item.m ? `<span dir="ltr">#${esc(item.m)}</span>` : '') +
      (item.c ? `<span>${esc(item.c)}</span>` : '') +
      (item.p ? `<span>Premium</span>` : '');
    pmTitle.textContent = item.n || item.m;
    pmDesc.textContent = item.d || '';
    pmDesc.style.display = item.d ? 'block' : 'none';
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function buildCategories(){
    const counts = new Map();
    allItems.forEach(p => counts.set(p.c, (counts.get(p.c) || 0) + 1));
    const cats = [['الكل', allItems.length], ...[...counts.entries()].sort((a,b) => b[1] - a[1])];
    pillsEl.innerHTML = cats.map(([c, n]) =>
      `<button type="button" class="cpill${c===activeCat?' on':''}" data-c="${esc(c)}">${esc(c)}<small>(${n})</small></button>`
    ).join('');
    pillsEl.querySelectorAll('.cpill').forEach(b => {
      b.onclick = () => {
        activeCat = b.dataset.c;
        shown = PAGE_SIZE;
        pillsEl.querySelectorAll('.cpill').forEach(x => x.classList.toggle('on', x.dataset.c === activeCat));
        applyFilter();
      };
    });
  }

  function applyFilter(){
    const q = query.trim().toLowerCase();
    filtered = allItems.filter(p => {
      if(activeCat !== 'الكل' && p.c !== activeCat) return false;
      if(!q) return true;
      return (p.n && p.n.toLowerCase().includes(q)) ||
             (p.m && p.m.toLowerCase().includes(q)) ||
             (p.c && p.c.toLowerCase().includes(q));
    });
    countEl.textContent = `${filtered.length} منتج`;
    renderGrid();
  }

  function renderGrid(){
    if(!filtered.length){
      gridEl.innerHTML = '<div class="empty-st">لا توجد منتجات مطابقة لبحثك.</div>';
      moreBtn.style.display = 'none';
      return;
    }
    const slice = filtered.slice(0, shown);
    gridEl.innerHTML = slice.map((p, idx) => `
      <button type="button" class="pcard" data-idx="${idx}">
        <div class="thumb">
          ${p.m ? `<span class="mcode">${esc(p.m)}</span>` : ''}
          <img src="${imgUrl(p.i[0])}" alt="${esc(p.n || p.m)}" loading="lazy" decoding="async">
          ${p.i.length > 1 ? `<span class="icnt">${p.i.length} صور</span>` : ''}
        </div>
        <div class="pbody">
          <span class="pcat">${esc(p.c)}</span>
          <span class="pname">${esc(p.n || p.m)}</span>
        </div>
      </button>`).join('');

    gridEl.querySelectorAll('.pcard').forEach(card => {
      card.onclick = () => openProduct(slice[+card.dataset.idx]);
    });

    const rem = filtered.length - slice.length;
    if(rem > 0){
      moreBtn.style.display = 'flex';
      moreBtn.textContent = `عرض المزيد (${rem} منتج متبقي)`;
    } else {
      moreBtn.style.display = 'none';
    }
  }

  moreBtn.onclick = () => {
    shown += PAGE_SIZE;
    renderGrid();
  };

  searchEl.oninput = () => {
    query = searchEl.value;
    clrEl.classList.toggle('show', query.length > 0);
    shown = PAGE_SIZE;
    applyFilter();
  };
  clrEl.onclick = () => {
    searchEl.value = '';
    query = '';
    clrEl.classList.remove('show');
    shown = PAGE_SIZE;
    applyFilter();
    searchEl.focus();
  };

  fetch(`data/${slug}.json`)
    .then(r => { if(!r.ok) throw new Error(r.status); return r.json(); })
    .then(items => {
      allItems = items;
      buildCategories();
      applyFilter();
    })
    .catch(() => {
      gridEl.innerHTML = '<div class="empty-st">تعذّر تحميل المنتجات حالياً، يمكنك تصفّحها مباشرة من المتجر.</div>';
    });
})();

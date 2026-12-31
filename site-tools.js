(function(){
  const CATALOG_BASE = 'https://aa612758-glitch.github.io/snapphone-catalog/';
  const BRANDS = [
    {slug:'spon', name:'SPON', color:'#E55A24', page:'brands/spon.html', store:'https://spspon.com/'},
    {slug:'isnup', name:'iSNUP', color:'#4B6087', page:'brands/isnup.html', store:'https://isnupksa.com/'},
    {slug:'golden-plus', name:'GOLDEN PLUS', color:'#C4911F', page:'brands/golden-plus.html', store:'https://www.snapphoneksa.com/landing/ar/products/Golden%20plus'},
    {slug:'s-top', name:'S-TOP', color:'#EE9A2C', page:'brands/s-top.html', store:'https://www.snapphoneksa.com/landing/ar/products/S%20Top'},
    {slug:'xlord', name:'XLORD', color:'#A62426', page:'brands/xlord.html', store:'https://xlord.sa/shop/'}
  ];

  const XLORD_ITEMS = [
    {m:'XLORD-VIP', c:'بكجات الحماية', n:'بكج الحماية المتكامل من XLORD — ضمان ضد الكسر مدى الحياة', i:['a/bx-xlord-l.webp'], _local:true},
    {m:'XLORD-PRO', c:'أفلام حماية الشاشة', n:'أفلام حماية شاشة XLORD المقاومة للصدمات والخدوش', i:['a/bx-xlord-r.webp'], _local:true},
    {m:'XLORD-SHOP', c:'المتجر الرسمي', n:'تصفّح جميع منتجات وبكجات XLORD في المتجر الرسمي', i:['a/lg-xlord.webp'], _local:true, _ext:'https://xlord.sa/shop/'}
  ];

  let catalogPromise = null;
  let allProducts = [];

  const esc = s => String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const imgUrl = path => CATALOG_BASE + encodeURI(path);
  const norm = s => String(s || '').toLowerCase()
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .replace(/[\u064B-\u0652]/g, '').trim();

  function loadCatalog(){
    if(catalogPromise) return catalogPromise;
    catalogPromise = Promise.all(BRANDS.map(b => {
      if(b.slug === 'xlord') return Promise.resolve(XLORD_ITEMS.map(p => ({...p, _b: b})));
      return fetch(`brands/data/${b.slug}.json`)
        .then(r => r.ok ? r.json() : [])
        .then(arr => arr.map(p => ({...p, _b: b})))
        .catch(() => []);
    })).then(groups => {
      allProducts = groups.flat();
      return allProducts;
    });
    return catalogPromise;
  }

  function searchProducts(rawQuery, brandSlug){
    const q = norm(rawQuery);
    const words = q.split(/\s+/).filter(Boolean);
    return allProducts.filter(p => {
      if(brandSlug && brandSlug !== 'all' && p._b.slug !== brandSlug) return false;
      if(!words.length) return true;
      const hay = norm(`${p.n} ${p.m} ${p.c} ${p._b.name}`);
      return words.every(w => hay.includes(w));
    });
  }

  // ==================== 1. GLOBAL SEARCH MODAL ====================
  const searchModal = document.createElement('div');
  searchModal.className = 'st-ov';
  searchModal.id = 'searchModal';
  searchModal.setAttribute('role', 'dialog');
  searchModal.setAttribute('aria-modal', 'true');
  searchModal.innerHTML = `
    <div class="st-sheet">
      <div class="st-hd">
        <div class="st-hd-t">
          <div class="st-av"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></div>
          <div><b>بحث في منتجات سناب فون</b><small>ابحث في 777 منتجاً من جميع العلامات</small></div>
        </div>
        <button type="button" class="st-x" id="closeSearch" aria-label="إغلاق">×</button>
      </div>
      <div class="st-sbar">
        <div class="st-sbox">
          <svg class="st-sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input class="st-sin" id="gSearchIn" type="search" placeholder="مثال: باور بنك، شاحن، سماعة، 500214..." autocomplete="off">
          <button type="button" class="st-sclr" id="gSearchClr" aria-label="مسح">×</button>
        </div>
        <div class="st-bfil" id="gBrandFil">
          <button type="button" class="on" data-b="all">الكل</button>
          ${BRANDS.map(b => `<button type="button" data-b="${b.slug}">${b.name}</button>`).join('')}
        </div>
      </div>
      <div class="st-smeta"><span id="gSearchCount">جارٍ التجهيز...</span><a href="${CATALOG_BASE}" target="_blank" rel="noopener" style="color:#E35A24">فتح الكتالوج الكامل ←</a></div>
      <div class="st-sres" id="gSearchRes"></div>
    </div>`;
  document.body.appendChild(searchModal);

  const gIn = searchModal.querySelector('#gSearchIn');
  const gClr = searchModal.querySelector('#gSearchClr');
  const gRes = searchModal.querySelector('#gSearchRes');
  const gCnt = searchModal.querySelector('#gSearchCount');
  let activeBrand = 'all';

  function renderSearch(){
    const list = searchProducts(gIn.value, activeBrand);
    gCnt.textContent = `${list.length} منتج`;
    if(!list.length){
      gRes.innerHTML = `<div class="st-empty">لا توجد نتائج مطابقة لـ «${esc(gIn.value)}».<br><a href="${CATALOG_BASE}" target="_blank" rel="noopener" style="color:#E35A24;display:inline-block;margin-top:8px">تصفّح الكتالوج الكامل ←</a></div>`;
      return;
    }
    const top = list.slice(0, 30);
    gRes.innerHTML = top.map(p => {
      const href = p._ext || `${p._b.page}#catalog`;
      const extra = p._ext ? ' target="_blank" rel="noopener"' : '';
      const src = p._local ? p.i[0] : imgUrl(p.i[0]);
      return `
      <a class="st-item" href="${href}"${extra}>
        <div class="th"><img src="${src}" alt="${esc(p.n)}" loading="lazy" decoding="async"></div>
        <div>
          <div class="tags"><span class="bdg" style="background:${p._b.color}">${esc(p._b.name)}</span><span class="cat">${esc(p.c)}</span></div>
          <div class="nm">${esc(p.n || p.m)}</div>
          ${p.m ? `<span class="mc">#${esc(p.m)}</span>` : ''}
        </div>
      </a>`;
    }).join('') + (activeBrand === 'xlord' ? `<div class="st-empty" style="padding:14px"><a href="https://xlord.sa/shop/" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:6px;background:linear-gradient(160deg,#B3302F,#861A1E);color:#fff;padding:10px 18px;border-radius:999px;font-weight:900">فتح متجر XLORD الرسمي ←</a></div>` : '') + (list.length > 30 ? `<div class="st-empty" style="padding:12px">يتم عرض أول 30 نتيجة — اكتب كلمة أدق لتصفية ${list.length} منتج</div>` : '');
  }

  function openSearch(){
    searchModal.classList.add('open');
    document.body.style.overflow = 'hidden';
    gRes.innerHTML = '<div class="st-empty">جارٍ تحميل الكتالوج...</div>';
    loadCatalog().then(() => { renderSearch(); gIn.focus(); });
  }
  function closeSearch(){
    searchModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  const openSearchBtn = document.getElementById('openSearch');
  if(openSearchBtn) openSearchBtn.onclick = openSearch;
  searchModal.querySelector('#closeSearch').onclick = closeSearch;
  searchModal.onclick = e => { if(e.target === searchModal) closeSearch(); };

  gIn.oninput = () => {
    gClr.classList.toggle('show', gIn.value.length > 0);
    renderSearch();
  };
  gClr.onclick = () => {
    gIn.value = '';
    gClr.classList.remove('show');
    renderSearch();
    gIn.focus();
  };
  searchModal.querySelectorAll('#gBrandFil button').forEach(btn => {
    btn.onclick = () => {
      activeBrand = btn.dataset.b;
      searchModal.querySelectorAll('#gBrandFil button').forEach(b => b.classList.toggle('on', b.dataset.b === activeBrand));
      renderSearch();
    };
  });

  // ==================== 2. SNAPHONE SMART AI BOT ====================
  const fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'ai-fab';
  fab.setAttribute('aria-label', 'مساعد سناب فون الذكي');
  fab.innerHTML = `<span class="dot"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2"><rect x="3" y="8" width="18" height="11" rx="4"/><path d="M12 8V4M9 13h.01M15 13h.01M8 4h8"/></svg></span><span>مساعد ذكي</span>`;
  document.body.appendChild(fab);

  const botModal = document.createElement('div');
  botModal.className = 'st-ov';
  botModal.id = 'aiModal';
  botModal.setAttribute('role', 'dialog');
  botModal.setAttribute('aria-modal', 'true');
  botModal.innerHTML = `
    <div class="st-sheet">
      <div class="st-hd">
        <div class="st-hd-t">
          <div class="st-av"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2"><rect x="3" y="8" width="18" height="11" rx="4"/><path d="M12 8V4M9 13h.01M15 13h.01M8 4h8"/></svg></div>
          <div><b>مساعد سناب فون الذكي</b><small>ترشيح منتجات · جملة · فروع · ضمان</small></div>
        </div>
        <button type="button" class="st-x" id="closeAi" aria-label="إغلاق">×</button>
      </div>
      <div class="ai-msgs" id="aiMsgs"></div>
      <div class="ai-quick" id="aiQuick">
        <button type="button" data-q="عايز باور بنك">باور بنك</button>
        <button type="button" data-q="شاحن سريع">شواحن سريعة</button>
        <button type="button" data-q="عايز اشتغل جملة">أسعار الجملة</button>
        <button type="button" data-q="فروع سناب فون">الفروع</button>
        <button type="button" data-q="الضمان">الضمان</button>
        <button type="button" data-q="الكتالوج">الكتالوج</button>
      </div>
      <form class="ai-form" id="aiForm">
        <input id="aiIn" type="text" placeholder="اسأل عن منتج، براند، فرع، أو جملة..." autocomplete="off">
        <button type="submit" aria-label="إرسال"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/></svg></button>
      </form>
    </div>`;
  document.body.appendChild(botModal);

  const aiMsgs = botModal.querySelector('#aiMsgs');
  const aiIn = botModal.querySelector('#aiIn');
  let greeted = false;

  function addMsg(role, text, extraHtml){
    const div = document.createElement('div');
    div.className = `ai-m ${role}`;
    div.textContent = text;
    if(extraHtml){
      const wrap = document.createElement('div');
      wrap.innerHTML = extraHtml;
      div.appendChild(wrap);
    }
    aiMsgs.appendChild(div);
    aiMsgs.scrollTop = aiMsgs.scrollHeight;
  }

  function replyTo(raw){
    const q = norm(raw);
    if(!q) return;

    // 1. Wholesale / Trade
    if(/(جمله|تاجر|موزع|اسعار|مبيعات|توريد|مورد)/.test(q)){
      addMsg('bot',
        'أهلاً بك شريكاً مع سناب فون! نوفّر توريد الجملة لـ 5 علامات تجارية معتمدة من 7 فروع في المملكة.',
        `<div class="ai-links"><a class="alt" href="tel:920035427">اتصال: 920035427</a><a href="mailto:sales@snapphoneksa.com">إيميل المبيعات</a><a href="${CATALOG_BASE}" target="_blank" rel="noopener">فتح الكتالوج</a></div>`
      );
      return;
    }

    // 2. Warranty
    if(/(ضمان|كسر|تسجيل|فحص|سيريال)/.test(q)){
      addMsg('bot',
        'يمكنك تسجيل ضمان منتجك الجديد أو فحص حالة الضمان بالرقم التسلسلي مباشرة. كما تتميز علامة XLORD بضمان الحماية ضد الكسر مدى الحياة.',
        `<div class="ai-links"><a class="alt" href="https://www.snapphoneksa.com/landing/ar/add-warranty" target="_blank" rel="noopener">تسجيل ضمان</a><a href="https://www.snapphoneksa.com/landing/ar/warranty-check" target="_blank" rel="noopener">فحص الضمان</a><a href="brands/xlord.html">XLORD</a></div>`
      );
      return;
    }

    // 3. Branches / Hours
    if(/(فرع|فروع|عنوان|موقع|جده|الرياض|الدمام|تبوك|نجران|ساعات|مواعيد|دوام)/.test(q)){
      addMsg('bot',
        'لدينا 7 فروع في 5 مدن:\n• جدة (فرعان - شارع فلسطين - مركز سعودي تيك)\n• الرياض (فرعان - البطحاء - عمائر الراجحي)\n• الدمام (حي الاتصالات - طريق الملك فهد)\n• تبوك (حي العزيزية - مجمع دانية)\n• نجران (حي الفيصلية - طريق الملك سلمان)\n\nساعات العمل: السبت - الخميس 9 ص - 10 م · الجمعة 2 م - 10 م.',
        `<div class="ai-links"><a href="#branches" id="aiGoBr">عرض الخريطة والفروع</a><a class="alt" href="tel:920035427">920035427</a></div>`
      );
      const goBr = aiMsgs.querySelector('#aiGoBr');
      if(goBr) goBr.onclick = () => closeBot();
      return;
    }

    // 4. Catalog
    if(/(كتالوج|catalog|كل المنتجات)/.test(q)){
      addMsg('bot',
        'يمكنك تصفّح الكتالوج الكامل لجميع منتجات سناب فون بالصور وأرقام الموديلات من هنا:',
        `<div class="ai-links"><a class="alt" href="${CATALOG_BASE}" target="_blank" rel="noopener">فتح كتالوج سناب فون ←</a></div>`
      );
      return;
    }

    // 5. XLORD specific
    if(/(xlord|اكس لورد|اكسلورد|حمايه ضد الكسر)/.test(q)){
      addMsg('bot',
        'XLORD هي علامة عالمية حصرية رائدة في أفلام وبكجات الحماية، وأول من أطلق ضمان الحماية ضد الكسر مدى الحياة.',
        `<div class="ai-links"><a href="brands/xlord.html">صفحة XLORD</a><a class="alt" href="https://xlord.sa/shop/" target="_blank" rel="noopener">متجر XLORD ←</a></div>`
      );
      return;
    }

    // 6. Smart product search across all 777 products
    const stopWords = ['عايز','ابغى','ابي','اريد','عندكم','منتج','منتجات','افضل','احسن','قوي','ممتاز','ممكن','وش','ايه','عن','في','من','على','لي'];
    const cleaned = q.split(/\s+/).filter(w => w.length > 1 && !stopWords.includes(w)).join(' ') || q;

    loadCatalog().then(() => {
      let hits = searchProducts(cleaned, 'all');
      if(!hits.length && cleaned.includes(' ')){
        const firstWord = cleaned.split(/\s+/)[0];
        hits = searchProducts(firstWord, 'all');
      }
      if(hits.length){
        const sample = hits.slice(0, 4);
        const cardsHtml = `<div class="ai-cards">${sample.map(p => `
          <a class="ai-pc" href="${p._ext || p._b.page + '#catalog'}"${p._ext ? ' target="_blank" rel="noopener"' : ''}>
            <img src="${p._local ? p.i[0] : imgUrl(p.i[0])}" alt="${esc(p.n)}" loading="lazy">
            <div><b>${esc(p.n || p.m)}</b><small>${esc(p._b.name)} · ${esc(p.c)}${p.m ? ' · #' + esc(p.m) : ''}</small></div>
          </a>`).join('')}</div>
          <div class="ai-links"><a href="${sample[0]._b.page}#catalog">عرض الكل (${hits.length} منتج)</a><a class="alt" href="${CATALOG_BASE}" target="_blank" rel="noopener">الكتالوج الكامل</a></div>`;
        addMsg('bot', `لقيت لك ${hits.length} منتج مطابق، دي أبرز الترشيحات:`, cardsHtml);
      } else {
        addMsg('bot',
          'أهلاً بك! لم أجد منتجاً بنفس الكلمة بالضبط. يمكنك البحث برقم الموديل أو نوع المنتج (مثل: شاحن، باور بنك، سماعة، كيبل، استاند) أو التواصل مباشرة مع المبيعات:',
          `<div class="ai-links"><a href="${CATALOG_BASE}" target="_blank" rel="noopener">تصفّح الكتالوج</a><a class="alt" href="tel:920035427">اتصل 920035427</a></div>`
        );
      }
    });
  }

  function openBot(){
    botModal.classList.add('open');
    document.body.style.overflow = 'hidden';
    loadCatalog();
    if(!greeted){
      greeted = true;
      addMsg('bot', 'أهلاً بك في سناب فون! أنا مساعدك الذكي، أقدر أرشّح لك منتجات من الكتالوج (777 منتجاً)، أو أساعدك في أسعار الجملة والفروع والضمان. كيف أقدر أخدمك؟');
    }
    setTimeout(() => aiIn.focus(), 120);
  }
  function closeBot(){
    botModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  fab.onclick = openBot;
  botModal.querySelector('#closeAi').onclick = closeBot;
  botModal.onclick = e => { if(e.target === botModal) closeBot(); };

  botModal.querySelectorAll('#aiQuick button').forEach(b => {
    b.onclick = () => {
      const q = b.dataset.q;
      addMsg('usr', q);
      replyTo(q);
    };
  });

  botModal.querySelector('#aiForm').onsubmit = e => {
    e.preventDefault();
    const val = aiIn.value.trim();
    if(!val) return;
    aiIn.value = '';
    addMsg('usr', val);
    replyTo(val);
  };

  document.addEventListener('keydown', e => {
    if(e.key === 'Escape'){
      if(searchModal.classList.contains('open')) closeSearch();
      if(botModal.classList.contains('open')) closeBot();
    }
  });
})();

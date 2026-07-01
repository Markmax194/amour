// =============================================
// XKAPE — shop.js
// Renders products from localStorage + search
// =============================================

const searchInput = document.getElementById('searchInput');
const clearBtn    = document.getElementById('clearBtn');
const countNum    = document.getElementById('countNum');
const emptyState  = document.getElementById('emptyState');
const emptyQuery  = document.getElementById('emptyQuery');
const shopGrid    = document.getElementById('shopGrid');

// Load products from localStorage (set by admin.js)
let allProducts = JSON.parse(localStorage.getItem('xkape_products') || '[]')
  .filter(p => p.status === 'Active');

// ---- Build card HTML ----
function buildCard(p, index) {
  const tagHtml = p.tag
    ? `<span class="card-tag ${p.tag === 'New' ? 'new' : ''}">${p.tag}</span>`
    : '';

  const photos  = p.photos || [];
  const hasPhoto = photos.length > 0;

  const imgHtml = hasPhoto
    ? photos.map((src, i) => `<div class="sc-slide ${i===0?'active':''}" data-idx="${i}"><img src="${src}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;display:block;"/></div>`).join('')
    : `<div class="sc-slide active"><i class="fa-solid fa-image" style="font-size:3rem;color:#ccc;margin:auto;"></i></div>`;

  const navHtml = photos.length > 1 ? `
    <button class="sc-prev" onclick="scPrev(this)" type="button"><i class="fa-solid fa-chevron-left"></i></button>
    <button class="sc-next" onclick="scNext(this)" type="button"><i class="fa-solid fa-chevron-right"></i></button>
    <div class="sc-dots">${photos.map((_,i)=>`<span class="sc-dot ${i===0?'active':''}" data-idx="${i}"></span>`).join('')}</div>` : '';

  return `
    <div class="shop-card"
         data-name="${p.name.toLowerCase()}"
         data-line="${(p.line || '').toLowerCase()}"
         data-desc="${p.desc.toLowerCase()}">
      <div class="shop-card-img ${p.style || 'cyan'} sc-wrap" style="${hasPhoto ? 'padding:0;overflow:hidden;position:relative;' : 'display:flex;align-items:center;justify-content:center;'}">
        ${imgHtml}
        ${tagHtml}
        ${navHtml}
      </div>
      <div class="shop-card-body">
        ${p.line ? `<span class="line-label">${p.line}</span>` : ''}
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <div class="card-footer">
          <span class="price">UGX ${Number(p.price).toLocaleString()}</span>
          <button class="btn-sm">Add to Cart</button>
        </div>
      </div>
    </div>`;
}

// ---- Render grid ----
function renderShop(filtered) {
  if (!shopGrid) return;

  if (filtered.length === 0) {
    shopGrid.style.display = 'none';
    emptyState.style.display = 'block';
    if (emptyQuery) emptyQuery.textContent = searchInput?.value.trim() || '';
  } else {
    shopGrid.style.display = 'grid';
    emptyState.style.display = 'none';
    shopGrid.innerHTML = filtered.map((p, i) => buildCard(p, i)).join('');
  }

  if (countNum) countNum.textContent = filtered.length;
}

// ---- Filter ----
function filterProducts() {
  const query = (searchInput?.value || '').trim().toLowerCase();

  if (clearBtn) clearBtn.classList.toggle('visible', query.length > 0);

  const filtered = allProducts.filter(p => {
    return p.name.toLowerCase().includes(query) ||
           (p.line || '').toLowerCase().includes(query) ||
           p.desc.toLowerCase().includes(query);
  });

  renderShop(filtered);
}

// ---- Events ----
if (searchInput) searchInput.addEventListener('input', filterProducts);

if (clearBtn) {
  clearBtn.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    filterProducts();
    searchInput?.focus();
  });
}

// ---- Init ----
renderShop(allProducts);

// =============================================
// PRODUCT CARD MINI-CAROUSEL
// =============================================
function scPrev(btn) {
  const wrap   = btn.closest('.sc-wrap');
  const slides = wrap.querySelectorAll('.sc-slide');
  const dots   = wrap.querySelectorAll('.sc-dot');
  let cur = [...slides].findIndex(s => s.classList.contains('active'));
  slides[cur].classList.remove('active');
  if (dots[cur]) dots[cur].classList.remove('active');
  cur = (cur - 1 + slides.length) % slides.length;
  slides[cur].classList.add('active');
  if (dots[cur]) dots[cur].classList.add('active');
}

function scNext(btn) {
  const wrap   = btn.closest('.sc-wrap');
  const slides = wrap.querySelectorAll('.sc-slide');
  const dots   = wrap.querySelectorAll('.sc-dot');
  let cur = [...slides].findIndex(s => s.classList.contains('active'));
  slides[cur].classList.remove('active');
  if (dots[cur]) dots[cur].classList.remove('active');
  cur = (cur + 1) % slides.length;
  slides[cur].classList.add('active');
  if (dots[cur]) dots[cur].classList.add('active');
}
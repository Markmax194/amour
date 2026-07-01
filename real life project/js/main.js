// =============================================
// XKAPE — main.js
// Featured products on index + newsletter toast
// =============================================

// ---- Featured products on index.html ----
const featuredGrid   = document.getElementById('featuredGrid');
const noProductsMsg  = document.getElementById('noProductsMsg');

if (featuredGrid) {
  const products = JSON.parse(localStorage.getItem('xkape_products') || '[]')
    .filter(p => p.status === 'Active')
    .slice(-3)      // show latest 3
    .reverse();

  if (products.length === 0) {
    featuredGrid.style.display   = 'none';
    if (noProductsMsg) noProductsMsg.style.display = 'flex';
  } else {
    if (noProductsMsg) noProductsMsg.style.display = 'none';
    featuredGrid.innerHTML = products.map(p => {
      const tagHtml = p.tag
        ? `<span class="card-tag ${p.tag === 'New' ? 'new' : ''}">${p.tag}</span>`
        : '';
      const imgHtml = p.photo
        ? `<img src="${p.photo}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;display:block;"/>`
        : `<i class="fa-solid fa-image" style="font-size:3rem;color:#ccc;"></i>`;

      return `
        <div class="product-card">
          <div class="card-img ${p.style || 'cyan'}" style="${p.photo ? 'padding:0;overflow:hidden;' : ''}">
            ${imgHtml}
            ${tagHtml}
          </div>
          <div class="card-body">
            ${p.line ? `<span class="line-label" style="font-size:0.65rem;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:var(--cyan-dark);background:var(--cyan-dim);padding:2px 8px;border-radius:4px;display:inline-block;margin-bottom:0.4rem;">${p.line}</span>` : ''}
            <h3>${p.name}</h3>
            <p>${p.desc}</p>
            <div class="card-footer">
              <span class="price">UGX ${Number(p.price).toLocaleString()}</span>
              <a href="shop.html" class="btn-sm">Explore</a>
            </div>
          </div>
        </div>`;
    }).join('');
  }
}

// ---- Newsletter toast ----
const newsletterBtn   = document.querySelector('.newsletter-form button');
const newsletterInput = document.querySelector('.newsletter-form input');

if (newsletterBtn && newsletterInput) {
  newsletterBtn.addEventListener('click', () => {
    const email = newsletterInput.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email)               { showToast('Please enter your email address.', 'error'); return; }
    if (!emailRegex.test(email)) { showToast('Please enter a valid email address.', 'error'); return; }
    showToast("You're on the list! 🔥", 'success');
    newsletterInput.value = '';
  });
}

// ---- Toast ----
function showToast(message, type = 'success') {
  const existing = document.querySelector('.xkape-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'xkape-toast';
  toast.textContent = message;
  toast.style.cssText = `
    position:fixed;bottom:2rem;right:2rem;
    background:${type === 'success' ? '#0D0D0D' : '#e74c3c'};
    color:#fff;padding:0.75rem 1.4rem;border-radius:8px;
    font-family:'Barlow',sans-serif;font-size:0.88rem;font-weight:600;
    z-index:9999;box-shadow:0 8px 24px rgba(0,0,0,0.2);
    animation:slideUp 0.3s ease;`;

  if (!document.getElementById('toast-style')) {
    const style = document.createElement('style');
    style.id = 'toast-style';
    style.textContent = `@keyframes slideUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}`;
    document.head.appendChild(style);
  }

  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

// ---- Active nav link ----
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-item').forEach(link => {
  if (link.getAttribute('href') === currentPage) {
    document.querySelectorAll('.nav-item').forEach(l => l.classList.remove('active'));
    link.classList.add('active');
  }
});
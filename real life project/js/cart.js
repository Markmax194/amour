// =============================================
// XKAPE — cart.js
// Cart: storage, render, qty, remove, checkout
// =============================================

const DELIVERY_FEE = 5000;
const PROMO_CODES  = { 'XKAPE10': 0.10, 'ESCAPE20': 0.20 };

let cart        = JSON.parse(localStorage.getItem('xkape_cart') || '[]');
let promoApplied = null;

// =============================================
// STORAGE
// =============================================
function saveCart() {
  localStorage.setItem('xkape_cart', JSON.stringify(cart));
  updateCartBadges();
}

// =============================================
// BADGE — update all cart count badges sitewide
// =============================================
function updateCartBadges() {
  const total = cart.reduce((sum, item) => sum + item.qty, 0);

  // Sidebar badge on cart.html
  const sidebarBadge = document.getElementById('sidebarCartCount');
  if (sidebarBadge) {
    sidebarBadge.textContent    = total;
    sidebarBadge.style.display  = total > 0 ? 'flex' : 'none';
  }
}

// =============================================
// ADD TO CART (called from shop.js / main.js)
// =============================================
function addToCart(productIndex) {
  const products = JSON.parse(localStorage.getItem('xkape_products') || '[]');
  const product  = products[productIndex];
  if (!product) return;

  const existing = cart.find(i => i.index === productIndex);
  if (existing) {
    existing.qty = Math.min(existing.qty + 1, 10);
  } else {
    cart.push({
      index: productIndex,
      name:  product.name,
      line:  product.line  || '',
      price: product.price,
      photo: product.photos?.[0] || null,
      style: product.style || 'cyan',
      qty:   1,
    });
  }

  saveCart();
  showCartToast(product.name);
}

function showCartToast(name) {
  const existing = document.querySelector('.xkape-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className   = 'xkape-toast';
  toast.innerHTML   = `<i class="fa-solid fa-cart-shopping" style="color:var(--cyan)"></i> <strong>${name}</strong> added to cart`;
  toast.style.cssText = `
    position:fixed; bottom:2rem; right:2rem;
    background:#0D0D0D; color:#fff;
    padding:0.75rem 1.2rem; border-radius:8px;
    font-family:'Barlow',sans-serif; font-size:0.85rem; font-weight:600;
    z-index:9999; box-shadow:0 8px 24px rgba(0,0,0,0.2);
    display:flex; align-items:center; gap:0.6rem;
    animation:toastIn 0.3s ease; max-width:300px;`;

  if (!document.getElementById('toast-kf')) {
    const s = document.createElement('style');
    s.id = 'toast-kf';
    s.textContent = `@keyframes toastIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}`;
    document.head.appendChild(s);
  }

  document.body.appendChild(toast);

  // "View Cart" link inside toast
  const link = document.createElement('a');
  link.href      = 'cart.html';
  link.textContent = 'View';
  link.style.cssText = 'color:var(--cyan);font-weight:700;text-decoration:none;margin-left:auto;white-space:nowrap;font-size:0.82rem;';
  toast.appendChild(link);

  setTimeout(() => toast.remove(), 3500);
}

// =============================================
// CART PAGE RENDER (only runs on cart.html)
// =============================================
function renderCart() {
  const cartEmpty  = document.getElementById('cartEmpty');
  const cartLayout = document.getElementById('cartLayout');
  const cartList   = document.getElementById('cartList');
  const countEl    = document.getElementById('cartItemCount');
  if (!cartEmpty || !cartLayout) return;

  if (cart.length === 0) {
    cartEmpty.style.display  = 'flex';
    cartLayout.style.display = 'none';
    return;
  }

  cartEmpty.style.display  = 'none';
  cartLayout.style.display = 'grid';
  if (countEl) countEl.textContent = cart.reduce((s, i) => s + i.qty, 0);

  cartList.innerHTML = cart.map((item, i) => {
    const thumb = item.photo
      ? `<img src="${item.photo}" alt="${item.name}"/>`
      : `<i class="fa-solid fa-image"></i>`;
    return `
      <div class="cart-item" id="cartItem-${i}">
        <div class="cart-item-img">${thumb}</div>
        <div class="cart-item-info">
          ${item.line ? `<div class="cart-item-line">${item.line}</div>` : ''}
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">UGX ${Number(item.price).toLocaleString()}</div>
        </div>
        <div class="cart-item-controls">
          <div class="qty-stepper">
            <button class="qty-btn" onclick="changeQty(${i}, -1)"><i class="fa-solid fa-minus"></i></button>
            <div class="qty-value" id="qty-${i}">${item.qty}</div>
            <button class="qty-btn" onclick="changeQty(${i}, 1)"><i class="fa-solid fa-plus"></i></button>
          </div>
          <button class="remove-btn" onclick="removeItem(${i})" title="Remove">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>`;
  }).join('');

  updateSummary();
}

// =============================================
// QTY + REMOVE
// =============================================
function changeQty(index, delta) {
  cart[index].qty = Math.max(1, Math.min(10, cart[index].qty + delta));
  saveCart();
  const qtyEl = document.getElementById('qty-' + index);
  if (qtyEl) qtyEl.textContent = cart[index].qty;
  updateSummary();
  const countEl = document.getElementById('cartItemCount');
  if (countEl) countEl.textContent = cart.reduce((s, i) => s + i.qty, 0);
}

function removeItem(index) {
  cart.splice(index, 1);
  saveCart();
  renderCart();
}

// Clear all
const clearBtn = document.getElementById('clearCartBtn');
if (clearBtn) {
  clearBtn.addEventListener('click', () => {
    if (!confirm('Remove all items from cart?')) return;
    cart = [];
    saveCart();
    renderCart();
  });
}

// =============================================
// SUMMARY CALCULATION
// =============================================
function updateSummary() {
  const subtotal  = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
  let   discount  = 0;

  if (promoApplied) {
    discount = Math.round(subtotal * PROMO_CODES[promoApplied]);
  }

  const total = subtotal + DELIVERY_FEE - discount;

  const subEl  = document.getElementById('summarySubtotal');
  const totEl  = document.getElementById('summaryTotal');
  const discEl = document.getElementById('summaryDiscount');
  const discRow= document.getElementById('discountRow');

  if (subEl)  subEl.textContent  = 'UGX ' + subtotal.toLocaleString();
  if (totEl)  totEl.textContent  = 'UGX ' + total.toLocaleString();

  if (discount > 0 && discEl && discRow) {
    discEl.textContent    = '— UGX ' + discount.toLocaleString();
    discRow.style.display = 'flex';
  } else if (discRow) {
    discRow.style.display = 'none';
  }
}

// =============================================
// PROMO CODE
// =============================================
function applyPromo() {
  const input   = document.getElementById('promoInput');
  const hint    = document.getElementById('promoHint');
  const code    = input?.value.trim().toUpperCase();

  if (!code) return;

  if (PROMO_CODES[code]) {
    promoApplied       = code;
    const pct          = PROMO_CODES[code] * 100;
    hint.textContent   = `✓ Promo applied — ${pct}% off!`;
    hint.className     = 'promo-hint success';
    updateSummary();
  } else {
    hint.textContent   = '✗ Invalid or expired promo code.';
    hint.className     = 'promo-hint error';
  }
}

// =============================================
// CHECKOUT
// =============================================
function handleCheckout() {
  if (cart.length === 0) return;

  const payment = document.querySelector('input[name="payment"]:checked')?.value || 'cash';
  const session = JSON.parse(localStorage.getItem('xkape_session') || 'null');

  // Build order object
  const subtotal = cart.reduce((s, i) => s + (i.price * i.qty), 0);
  const discount = promoApplied ? Math.round(subtotal * PROMO_CODES[promoApplied]) : 0;
  const total    = subtotal + DELIVERY_FEE - discount;
  const ref      = 'XKP-' + Date.now().toString(36).toUpperCase();

  const order = {
    ref,
    customer: session ? `${session.fname || ''} ${session.email}`.trim() : 'Guest',
    items:    cart.map(i => `${i.name} x${i.qty}`).join(', '),
    product:  cart[0]?.name + (cart.length > 1 ? ` +${cart.length - 1} more` : ''),
    amount:   total,
    payment,
    status:   'Pending',
    date:     new Date().toLocaleDateString('en-UG', { day:'2-digit', month:'short', year:'numeric' }),
  };

  // Save order to localStorage
  const orders = JSON.parse(localStorage.getItem('xkape_orders') || '[]');
  orders.push(order);
  localStorage.setItem('xkape_orders', JSON.stringify(orders));

  // Register customer if logged in and not already saved
  if (session) {
    const users = JSON.parse(localStorage.getItem('xkape_users') || '[]');
    const exists = users.find(u => u.email === session.email);
    if (!exists) {
      users.push({ ...session, joined: order.date });
      localStorage.setItem('xkape_users', JSON.stringify(users));
    }
  }

  // Clear cart
  cart = [];
  saveCart();

  // Show success overlay
  const overlay = document.getElementById('orderSuccessOverlay');
  const refEl   = document.getElementById('orderRef');
  if (overlay) overlay.style.display = 'flex';
  if (refEl)   refEl.textContent     = ref;
}

// =============================================
// INIT
// =============================================
updateCartBadges();
renderCart();
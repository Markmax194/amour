// =============================================
// XKAPE — admin.js
// Admin Dashboard: navigation, product CRUD,
// multi-photo carousel, reply modal, stats
// =============================================

// ---- STATE ----
let products         = JSON.parse(localStorage.getItem('xkape_products') || '[]');
let orders           = JSON.parse(localStorage.getItem('xkape_orders')   || '[]');
let customers        = JSON.parse(localStorage.getItem('xkape_users')    || '[]');
let messages         = JSON.parse(localStorage.getItem('xkape_messages') || '[]');
let editingIndex     = null;
let deleteIndex      = null;
let currentPhotos    = [];   // array of base64 strings
let carouselIndex    = 0;

// Seed default messages if none exist
if (messages.length === 0) {
  messages = [
    { id:1, sender:'Jordan Okello',  topic:'Custom Order',     date:'07 Jun 2024', text:"Hi, I'd like to order a custom pair in navy blue and white for my school team of 15. Can you help?", read:false },
    { id:2, sender:'Aisha Namukasa', topic:'Return / Exchange', date:'06 Jun 2024', text:'My shoes came in size 42 but I ordered size 41. Please let me know how to exchange.', read:false },
    { id:3, sender:'Brian Tumwine',  topic:'Order Enquiry',    date:'05 Jun 2024', text:"I placed an order three days ago and haven't received any updates. What's the status?", read:false },
    { id:4, sender:'Lydia Atim',     topic:'XKAPE Membership', date:'04 Jun 2024', text:'How do I sign up for the XKAPE membership to get early access?', read:true  },
  ];
  localStorage.setItem('xkape_messages', JSON.stringify(messages));
}

// =============================================
// SIDEBAR + MOBILE NAV
// =============================================
const adminSidebar   = document.getElementById('adminSidebar');
const adminOverlay   = document.getElementById('adminOverlay');
const adminHamburger = document.getElementById('adminHamburger');

adminHamburger.addEventListener('click', () => {
  adminSidebar.classList.toggle('open');
  adminOverlay.classList.toggle('active');
});
adminOverlay.addEventListener('click', () => {
  adminSidebar.classList.remove('open');
  adminOverlay.classList.remove('active');
});

document.querySelectorAll('.admin-nav-item[data-section]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    goSection(link.dataset.section);
    if (window.innerWidth <= 768) {
      adminSidebar.classList.remove('open');
      adminOverlay.classList.remove('active');
    }
  });
});

function goSection(name) {
  document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.admin-nav-item[data-section]').forEach(l => l.classList.remove('active'));
  const section = document.getElementById('section-' + name);
  if (section) section.classList.add('active');
  const navItem = document.querySelector(`.admin-nav-item[data-section="${name}"]`);
  if (navItem) navItem.classList.add('active');
}

// =============================================
// DATE
// =============================================
const dateEl = document.getElementById('todayDate');
if (dateEl) {
  dateEl.textContent = new Date().toLocaleDateString('en-UG', {
    weekday:'short', day:'numeric', month:'long', year:'numeric'
  });
}

// =============================================
// STATS
// =============================================
function renderStats() {
  // Products
  const statP = document.getElementById('statProducts');
  if (statP) statP.textContent = products.length;

  // Orders
  const statO = document.getElementById('statOrders');
  if (statO) statO.textContent = orders.length;

  // Customers (from signup data)
  const statC = document.getElementById('statCustomers');
  if (statC) statC.textContent = customers.length;

  // Revenue — sum of all order amounts
  const statR = document.getElementById('statRevenue');
  if (statR) {
    const total = orders.reduce((sum, o) => sum + (Number(o.amount) || 0), 0);
    statR.textContent = total > 0
      ? 'UGX ' + (total >= 1000000
          ? (total / 1000000).toFixed(1) + 'M'
          : total.toLocaleString())
      : 'UGX 0';
  }
}

// =============================================
// MULTI-PHOTO UPLOAD + CAROUSEL
// =============================================
function previewPhotos(input) {
  const files = Array.from(input.files);

  if (files.length < 3) {
    showToast('Please upload at least 3 photos.', 'error');
    input.value = '';
    return;
  }
  if (files.length > 10) {
    showToast('Maximum 10 photos allowed.', 'error');
    input.value = '';
    return;
  }

  const oversized = files.filter(f => f.size > 2 * 1024 * 1024);
  if (oversized.length > 0) {
    showToast(`${oversized.length} photo(s) exceed 2MB limit.`, 'error');
    input.value = '';
    return;
  }

  // Read all files as base64
  currentPhotos = [];
  let loaded = 0;

  files.forEach((file, i) => {
    const reader = new FileReader();
    reader.onload = function(e) {
      currentPhotos[i] = e.target.result;
      loaded++;
      if (loaded === files.length) buildCarousel();
    };
    reader.readAsDataURL(file);
  });
}

function buildCarousel() {
  carouselIndex = 0;

  const placeholder  = document.getElementById('photoPlaceholder');
  const carouselWrap = document.getElementById('photoCarouselWrap');
  const carousel     = document.getElementById('photoCarousel');
  const thumbs       = document.getElementById('carouselThumbs');

  if (!carousel) return;

  // Hide placeholder, show carousel
  if (placeholder)  placeholder.style.display  = 'none';
  if (carouselWrap) carouselWrap.style.display = 'block';

  // Main slides
  carousel.innerHTML = currentPhotos.map((src, i) => `
    <div class="carousel-slide ${i === 0 ? 'active' : ''}" data-index="${i}">
      <img src="${src}" alt="Product photo ${i+1}"/>
    </div>`).join('');

  // Thumbnails
  thumbs.innerHTML = currentPhotos.map((src, i) => `
    <div class="carousel-thumb ${i === 0 ? 'active' : ''}" data-index="${i}" onclick="goSlide(${i})">
      <img src="${src}" alt="Thumb ${i+1}"/>
    </div>`).join('');

  updateCarouselCounter();
}

function updateCarouselCounter() {
  const cur   = document.getElementById('carouselCurrent');
  const total = document.getElementById('carouselTotal');
  if (cur)   cur.textContent   = carouselIndex + 1;
  if (total) total.textContent = currentPhotos.length;
}

function goSlide(index) {
  carouselIndex = index;
  document.querySelectorAll('.carousel-slide').forEach((s, i) => s.classList.toggle('active', i === index));
  document.querySelectorAll('.carousel-thumb').forEach((t, i) => t.classList.toggle('active', i === index));
  updateCarouselCounter();
}

function carouselPrev() {
  const newIndex = (carouselIndex - 1 + currentPhotos.length) % currentPhotos.length;
  goSlide(newIndex);
}

function carouselNext() {
  const newIndex = (carouselIndex + 1) % currentPhotos.length;
  goSlide(newIndex);
}

function resetPhotoUpload() {
  currentPhotos = [];
  carouselIndex = 0;

  const placeholder  = document.getElementById('photoPlaceholder');
  const carouselWrap = document.getElementById('photoCarouselWrap');
  const carousel     = document.getElementById('photoCarousel');
  const thumbs       = document.getElementById('carouselThumbs');

  if (placeholder)  placeholder.style.display  = 'flex';
  if (carouselWrap) carouselWrap.style.display = 'none';
  if (carousel)     carousel.innerHTML         = '';
  if (thumbs)       thumbs.innerHTML           = '';

  const input = document.getElementById('prodPhoto');
  if (input) input.value = '';
}

function loadExistingPhotos(photos) {
  // photos = array of base64 strings
  if (!photos || photos.length === 0) { resetPhotoUpload(); return; }
  currentPhotos = photos;
  buildCarousel();
}

// =============================================
// PRODUCT TABLE RENDER
// =============================================
function saveToStorage() {
  localStorage.setItem('xkape_products', JSON.stringify(products));
}

function renderProductTable() {
  const tbody  = document.getElementById('productTableBody');
  const ovBody = document.getElementById('overviewProductBody');
  const statEl = document.getElementById('statProducts');
  const search = (document.getElementById('productSearch')?.value || '').toLowerCase();
  const lineVal = document.getElementById('lineFilter')?.value || '';

  if (statEl) statEl.textContent = products.length;

  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search) ||
                        (p.line || '').toLowerCase().includes(search) ||
                        (p.desc || '').toLowerCase().includes(search);
    const matchLine = !lineVal || p.line === lineVal;
    return matchSearch && matchLine;
  });

  if (tbody) {
    if (filtered.length === 0) {
      tbody.innerHTML = products.length === 0
        ? `<tr><td colspan="7" class="table-empty">No products added yet. Click <strong>Add Product</strong> to get started.</td></tr>`
        : `<tr><td colspan="7" class="table-empty">No products match your search.</td></tr>`;
    } else {
      tbody.innerHTML = filtered.map(p => {
        const ri = products.indexOf(p);
        const tagHtml = p.tag
          ? `<span class="tag-badge ${p.tag.toLowerCase()}">${p.tag}</span>`
          : `<span style="color:#bbb;font-size:0.75rem;">—</span>`;
        const statusClass = p.status === 'Active' ? 'active' : p.status === 'Draft' ? 'draft' : 'out';
        const firstPhoto  = p.photos?.[0] || null;
        const thumbHtml   = firstPhoto
          ? `<img src="${firstPhoto}" style="width:36px;height:36px;border-radius:6px;object-fit:cover;border:1px solid var(--border);flex-shrink:0;"/>`
          : `<div style="width:36px;height:36px;border-radius:6px;background:var(--bg3);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;color:#ccc;font-size:0.8rem;flex-shrink:0;"><i class="fa-solid fa-image"></i></div>`;
        const photoCount  = p.photos?.length || 0;

        return `
          <tr>
            <td>${ri + 1}</td>
            <td>
              <div style="display:flex;align-items:center;gap:0.6rem;">
                ${thumbHtml}
                <div>
                  <strong>${p.name}</strong>
                  ${photoCount > 0 ? `<div style="font-size:0.68rem;color:var(--muted);margin-top:1px;"><i class="fa-solid fa-images"></i> ${photoCount} photo${photoCount>1?'s':''}</div>` : ''}
                </div>
              </div>
            </td>
            <td>${p.line || '—'}</td>
            <td>UGX ${Number(p.price).toLocaleString()}</td>
            <td>${tagHtml}</td>
            <td><span class="status-badge ${statusClass}">${p.status}</span></td>
            <td>
              <div class="action-btns">
                <button class="action-btn edit" title="Edit" onclick="openEditModal(${ri})"><i class="fa-solid fa-pen"></i></button>
                <button class="action-btn delete" title="Delete" onclick="openDeleteModal(${ri})"><i class="fa-solid fa-trash"></i></button>
              </div>
            </td>
          </tr>`;
      }).join('');
    }
  }

  // Overview table — latest 5
  if (ovBody) {
    const recent = products.slice(-5).reverse();
    if (recent.length === 0) {
      ovBody.innerHTML = `<tr><td colspan="4" class="table-empty">No products yet. <a href="#" onclick="goSection('products');openAddModal()">Add one →</a></td></tr>`;
    } else {
      ovBody.innerHTML = recent.map(p => {
        const sc = p.status === 'Active' ? 'active' : p.status === 'Draft' ? 'draft' : 'out';
        return `<tr>
          <td><strong>${p.name}</strong></td>
          <td>${p.line || '—'}</td>
          <td>UGX ${Number(p.price).toLocaleString()}</td>
          <td><span class="status-badge ${sc}">${p.status}</span></td>
        </tr>`;
      }).join('');
    }
  }
}

function filterAdminProducts() { renderProductTable(); }

// =============================================
// ORDERS TABLE
// =============================================
function renderOrdersTable() {
  const tbody = document.getElementById('ordersTableBody');
  if (!tbody) return;
  if (orders.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="table-empty">No orders yet.</td></tr>`;
  } else {
    tbody.innerHTML = orders.map((o, i) => `
      <tr>
        <td>#ORD-${String(i+1).padStart(3,'0')}</td>
        <td>${o.customer || '—'}</td>
        <td>${o.product  || '—'}</td>
        <td>UGX ${Number(o.amount || 0).toLocaleString()}</td>
        <td><span class="status-badge ${o.status?.toLowerCase() || 'pending'}">${o.status || 'Pending'}</span></td>
        <td>${o.date || '—'}</td>
      </tr>`).join('');
  }
}

// =============================================
// CUSTOMERS TABLE
// =============================================
function renderCustomersTable() {
  const tbody = document.getElementById('customersTableBody');
  if (!tbody) return;
  if (customers.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="table-empty">No customers yet.</td></tr>`;
  } else {
    tbody.innerHTML = customers.map((c, i) => `
      <tr>
        <td>${i+1}</td>
        <td>${c.fname || ''} ${c.lname || ''}</td>
        <td>${c.email || '—'}</td>
        <td>${c.phone || '—'}</td>
        <td>${c.joined || '—'}</td>
        <td>0</td>
      </tr>`).join('');
  }
}

// =============================================
// MESSAGES
// =============================================
function renderMessages() {
  const list = document.getElementById('messagesList');
  if (!list) return;

  if (messages.length === 0) {
    list.innerHTML = `<div class="table-empty" style="padding:3rem;text-align:center;color:var(--muted);">No messages yet.</div>`;
    return;
  }

  list.innerHTML = messages.map(m => `
    <div class="message-card ${m.read ? '' : 'unread'}" id="msg-${m.id}">
      <div class="msg-meta">
        <strong>${m.sender}</strong>
        <span class="msg-topic">${m.topic}</span>
        <span class="msg-date">${m.date}</span>
        ${!m.read ? '<span class="unread-dot"></span>' : ''}
      </div>
      <p>${m.text}</p>
      <button class="msg-reply-btn" onclick="handleReply(${m.id})">
        Reply <i class="fa-solid fa-reply"></i>
      </button>
    </div>`).join('');

  updateMsgBadge();
}

function handleReply(id) {
  const msg = messages.find(m => m.id === id);
  if (!msg) return;

  // Mark as read
  msg.read = true;
  localStorage.setItem('xkape_messages', JSON.stringify(messages));

  // Update card UI
  const card = document.getElementById('msg-' + id);
  if (card) {
    card.classList.remove('unread');
    const dot = card.querySelector('.unread-dot');
    if (dot) dot.remove();
  }

  updateMsgBadge();
  openReplyModal(msg.sender, msg.topic);
}

function updateMsgBadge() {
  const unread = messages.filter(m => !m.read).length;
  const badge  = document.getElementById('msgBadge');
  if (badge) {
    badge.textContent    = unread;
    badge.style.display  = unread > 0 ? 'flex' : 'none';
  }
}

// =============================================
// ADD / EDIT MODAL
// =============================================
function openAddModal() {
  editingIndex = null;
  document.getElementById('modalTitle').textContent = 'Add New Product';
  document.getElementById('modalSaveBtn').innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Save Product';
  clearModalFields();
  clearModalErrors();
  document.getElementById('productModal').classList.add('active');
}

function openEditModal(index) {
  editingIndex = index;
  const p = products[index];

  document.getElementById('modalTitle').textContent = 'Edit Product';
  document.getElementById('modalSaveBtn').innerHTML = '<i class="fa-solid fa-pen"></i> Update Product';

  document.getElementById('prodName').value   = p.name   || '';
  document.getElementById('prodLine').value   = p.line   || '';
  document.getElementById('prodPrice').value  = p.price  || '';
  document.getElementById('prodTag').value    = p.tag    || '';
  document.getElementById('prodDesc').value   = p.desc   || '';
  document.getElementById('prodStyle').value  = p.style  || 'cyan';
  document.getElementById('prodStatus').value = p.status || 'Active';

  loadExistingPhotos(p.photos || []);
  clearModalErrors();
  document.getElementById('productModal').classList.add('active');
}

function closeModal() {
  document.getElementById('productModal').classList.remove('active');
  editingIndex = null;
}

function clearModalFields() {
  document.getElementById('prodName').value   = '';
  document.getElementById('prodLine').value   = '';
  document.getElementById('prodPrice').value  = '';
  document.getElementById('prodDesc').value   = '';
  document.getElementById('prodTag').value    = '';
  document.getElementById('prodStyle').value  = 'cyan';
  document.getElementById('prodStatus').value = 'Active';
  resetPhotoUpload();
}

function clearModalErrors() {
  document.querySelectorAll('#productModal .field-error').forEach(e => e.remove());
  document.querySelectorAll('#productModal .error').forEach(e => e.classList.remove('error'));
}

function setModalError(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('error');
  let err = el.parentElement.querySelector('.field-error');
  if (!err) { err = document.createElement('span'); err.className = 'field-error'; el.parentElement.appendChild(err); }
  err.textContent = msg;
}

function saveProduct() {
  clearModalErrors();

  const name   = document.getElementById('prodName').value.trim();
  const line   = document.getElementById('prodLine').value;
  const price  = document.getElementById('prodPrice').value.trim();
  const tag    = document.getElementById('prodTag').value;
  const desc   = document.getElementById('prodDesc').value.trim();
  const style  = document.getElementById('prodStyle').value;
  const status = document.getElementById('prodStatus').value;

  let valid = true;
  if (!name)                                 { setModalError('prodName',  'Product name is required.');        valid = false; }
  if (!price || isNaN(price) || +price <= 0) { setModalError('prodPrice', 'Enter a valid price.');             valid = false; }
  if (!desc)                                 { setModalError('prodDesc',  'Description is required.');         valid = false; }
  if (currentPhotos.length < 3)              { showToast('Upload at least 3 product photos.', 'error');        valid = false; }
  if (!valid) return;

  const product = { name, line, price: Number(price), tag, desc, style, status, photos: currentPhotos };

  if (editingIndex !== null) {
    products[editingIndex] = product;
    showToast('Product updated successfully.', 'success');
  } else {
    products.push(product);
    showToast('Product added successfully.', 'success');
  }

  saveToStorage();
  renderProductTable();
  renderStats();
  closeModal();
}

// =============================================
// DELETE MODAL
// =============================================
function openDeleteModal(index) {
  deleteIndex = index;
  document.getElementById('deleteProductName').textContent = products[index].name;
  document.getElementById('deleteModal').classList.add('active');
}

function closeDeleteModal() {
  document.getElementById('deleteModal').classList.remove('active');
  deleteIndex = null;
}

document.getElementById('confirmDeleteBtn').addEventListener('click', () => {
  if (deleteIndex === null) return;
  const name = products[deleteIndex].name;
  products.splice(deleteIndex, 1);
  saveToStorage();
  renderProductTable();
  renderStats();
  closeDeleteModal();
  showToast(`"${name}" deleted.`, 'error');
});

// =============================================
// REPLY MODAL
// =============================================
function openReplyModal(senderName, topic) {
  document.getElementById('replyTo').textContent    = senderName;
  document.getElementById('replyTopic').textContent = topic;
  document.getElementById('replyText').value        = '';
  clearReplyError();
  document.getElementById('replyModal').classList.add('active');
}

function closeReplyModal() {
  const modal = document.getElementById('replyModal');
  if (modal) modal.classList.remove('active');
}

function sendReply() {
  const text = document.getElementById('replyText').value.trim();
  if (!text) {
    clearReplyError();
    const err = document.createElement('span');
    err.className   = 'field-error';
    err.textContent = 'Reply cannot be empty.';
    document.getElementById('replyText').insertAdjacentElement('afterend', err);
    return;
  }
  closeReplyModal();
  showToast('Reply sent successfully.', 'success');
}

function clearReplyError() {
  const err = document.querySelector('#replyModal .field-error');
  if (err) err.remove();
}

// Close modals on overlay click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) { closeModal(); closeDeleteModal(); closeReplyModal(); }
  });
});

// =============================================
// TOAST
// =============================================
function showToast(message, type = 'success') {
  const existing = document.querySelector('.xkape-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className   = 'xkape-toast';
  toast.textContent = message;
  toast.style.cssText = `
    position:fixed;bottom:2rem;right:2rem;
    background:${type==='success'?'#0D0D0D':type==='error'?'#e74c3c':'#00C9C8'};
    color:#fff;padding:0.75rem 1.4rem;border-radius:8px;
    font-family:'Barlow',sans-serif;font-size:0.88rem;font-weight:600;
    z-index:9999;box-shadow:0 8px 24px rgba(0,0,0,0.2);
    animation:toastIn 0.3s ease;max-width:320px;`;

  if (!document.getElementById('toast-kf')) {
    const s = document.createElement('style');
    s.id = 'toast-kf';
    s.textContent = `@keyframes toastIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}`;
    document.head.appendChild(s);
  }

  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// =============================================
// INIT
// =============================================
renderProductTable();
renderOrdersTable();
renderCustomersTable();
renderMessages();
renderStats();
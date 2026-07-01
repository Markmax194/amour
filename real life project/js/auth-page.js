// =============================================
// XKAPE — auth-page.js
// Handles: tab switching, login, signup,
// admin login, password strength, show/hide
// =============================================

// =============================================
// UTILITIES
// =============================================

function togglePw(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isHidden = input.type === 'password';
  input.type = isHidden ? 'text' : 'password';
  btn.querySelector('i').className = isHidden
    ? 'fa-solid fa-eye-slash'
    : 'fa-solid fa-eye';
}

function setError(inputId, msg) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const wrap = input.closest('.input-wrap') || input.parentElement;
  wrap.classList.add('error');
  let err = wrap.parentElement.querySelector('.field-error');
  if (!err) {
    err = document.createElement('span');
    err.className = 'field-error';
    wrap.insertAdjacentElement('afterend', err);
  }
  err.textContent = msg;
}

function clearError(inputId) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const wrap = input.closest('.input-wrap') || input.parentElement;
  wrap.classList.remove('error');
  const err = wrap.parentElement.querySelector('.field-error');
  if (err) err.remove();
}

function clearAllErrors(ids) {
  ids.forEach(id => clearError(id));
}

function validateEmail(val) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
}

// Clear errors on input
function bindClearOnInput(ids) {
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', () => clearError(id));
  });
}

// =============================================
// TAB SWITCHING (auth.html)
// =============================================
function switchTab(tab) {
  const loginForm  = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  const loginTab   = document.getElementById('loginTab');
  const signupTab  = document.getElementById('signupTab');
  if (!loginForm || !signupForm) return;

  if (tab === 'login') {
    loginForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
    loginTab.classList.add('active');
    signupTab.classList.remove('active');
  } else {
    signupForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
    signupTab.classList.add('active');
    loginTab.classList.remove('active');
  }
}

// =============================================
// PASSWORD STRENGTH (signup)
// =============================================
function checkStrength(val) {
  const bar   = document.getElementById('pwBar');
  const label = document.getElementById('pwLabel');
  if (!bar || !label) return;

  let score = 0;
  if (val.length >= 8)              score++;
  if (/[A-Z]/.test(val))            score++;
  if (/[0-9]/.test(val))            score++;
  if (/[^A-Za-z0-9]/.test(val))    score++;

  const levels = [
    { pct: '0%',   color: 'transparent', text: '' },
    { pct: '25%',  color: '#e74c3c',     text: 'Weak' },
    { pct: '50%',  color: '#e67e22',     text: 'Fair' },
    { pct: '75%',  color: '#f1c40f',     text: 'Good' },
    { pct: '100%', color: '#00b894',     text: 'Strong' },
  ];

  const level = val.length === 0 ? levels[0] : levels[score] || levels[1];
  bar.style.width      = level.pct;
  bar.style.background = level.color;
  label.textContent    = level.text;
  label.style.color    = level.color;
}

// =============================================
// LOGIN (auth.html)
// =============================================
function handleLogin() {
  const emailVal = document.getElementById('loginEmail')?.value.trim();
  const pwVal    = document.getElementById('loginPassword')?.value;
  clearAllErrors(['loginEmail', 'loginPassword']);

  let valid = true;
  if (!emailVal)               { setError('loginEmail',    'Email is required.');            valid = false; }
  else if (!validateEmail(emailVal)) { setError('loginEmail', 'Enter a valid email address.'); valid = false; }
  if (!pwVal)                  { setError('loginPassword', 'Password is required.');         valid = false; }
  if (!valid) return;

  // Save user session
  const users = JSON.parse(localStorage.getItem('xkape_users') || '[]');
  const user  = users.find(u => u.email === emailVal);
  const name  = user ? user.fname : emailVal.split('@')[0];
  localStorage.setItem('xkape_session', JSON.stringify({ email: emailVal, fname: name, role: 'User' }));

  showSuccess(`Welcome back, ${name}!`, 'Redirecting you to the shop…', 'shop.html');
}

// =============================================
// SIGNUP (auth.html)
// =============================================
function handleSignup() {
  const fname   = document.getElementById('signupFname')?.value.trim();
  const lname   = document.getElementById('signupLname')?.value.trim();
  const email   = document.getElementById('signupEmail')?.value.trim();
  const phone   = document.getElementById('signupPhone')?.value.trim();
  const pw      = document.getElementById('signupPassword')?.value;
  const confirm = document.getElementById('signupConfirm')?.value;
  const agreed  = document.getElementById('agreeTerms')?.checked;

  clearAllErrors(['signupFname','signupLname','signupEmail','signupPassword','signupConfirm']);

  let valid = true;

  if (!fname)  { setError('signupFname',    'First name is required.');          valid = false; }
  if (!lname)  { setError('signupLname',    'Last name is required.');           valid = false; }

  if (!email)               { setError('signupEmail', 'Email is required.');             valid = false; }
  else if (!validateEmail(email)) { setError('signupEmail', 'Enter a valid email.'); valid = false; }

  if (!pw)              { setError('signupPassword', 'Password is required.');           valid = false; }
  else if (pw.length < 8) { setError('signupPassword', 'Password must be at least 8 characters.'); valid = false; }

  if (!confirm)         { setError('signupConfirm', 'Please confirm your password.');    valid = false; }
  else if (pw !== confirm) { setError('signupConfirm', 'Passwords do not match.');       valid = false; }

  if (!agreed) {
    showInlineError('You must agree to the Terms and Privacy Policy.');
    valid = false;
  }

  if (!valid) return;

  // Save user to localStorage (demo)
  const users = JSON.parse(localStorage.getItem('xkape_users') || '[]');
  const exists = users.find(u => u.email === email);
  if (exists) {
    setError('signupEmail', 'An account with this email already exists.');
    return;
  }
  users.push({ fname, lname, email, phone });
  localStorage.setItem('xkape_users', JSON.stringify(users));

  // Save session
  localStorage.setItem('xkape_session', JSON.stringify({ email, fname, role: 'User' }));

  showSuccess(`Welcome, ${fname}!`, 'Your account has been created. Redirecting…', 'shop.html');
}

// =============================================
// ADMIN LOGIN (admin-login.html)
// =============================================
function handleAdminLogin() {
  const email    = document.getElementById('adminEmail')?.value.trim();
  const password = document.getElementById('adminPassword')?.value;
  const code     = document.getElementById('adminCode')?.value.trim();
  const errorEl  = document.getElementById('adminError');
  const errorMsg = document.getElementById('adminErrorMsg');

  // Hide previous error
  if (errorEl) errorEl.classList.add('hidden');

  // Validation
  if (!email || !password || !code) {
    if (errorEl && errorMsg) {
      errorMsg.textContent = 'All fields are required.';
      errorEl.classList.remove('hidden');
    }
    return;
  }

  // Demo credentials — in production replace with real auth
  const ADMIN_EMAIL    = 'admin@xkape.ug';
  const ADMIN_PASSWORD = 'Admin@2024';
  const ADMIN_CODE     = '123456';

  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD && code === ADMIN_CODE) {
    // Store admin session
    localStorage.setItem('xkape_admin', JSON.stringify({ email, role: 'Super Admin' }));

    // Show loading state on button
    const btn = document.querySelector('.admin-submit');
    if (btn) {
      btn.innerHTML = '<span>Entering…</span><i class="fa-solid fa-spinner fa-spin"></i>';
      btn.disabled = true;
    }

    setTimeout(() => { window.location.href = 'admin.html'; }, 1000);
  } else {
    if (errorEl && errorMsg) {
      errorMsg.textContent = 'Invalid email, password, or access code.';
      errorEl.classList.remove('hidden');
    }

    // Shake animation on card
    const card = document.querySelector('.admin-login-card');
    if (card) {
      card.style.animation = 'shake 0.4s ease';
      setTimeout(() => { card.style.animation = ''; }, 400);
    }
  }
}

// =============================================
// SUCCESS STATE
// =============================================
function showSuccess(title, msg, redirect) {
  const loginForm  = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  const tabs       = document.querySelector('.auth-tabs');
  const success    = document.getElementById('authSuccess');
  const titleEl    = document.getElementById('successTitle');
  const msgEl      = document.getElementById('successMsg');

  if (loginForm)  loginForm.classList.add('hidden');
  if (signupForm) signupForm.classList.add('hidden');
  if (tabs)       tabs.style.display = 'none';
  if (success)    success.classList.remove('hidden');
  if (titleEl)    titleEl.textContent = title;
  if (msgEl)      msgEl.textContent   = msg;

  setTimeout(() => { window.location.href = redirect; }, 2000);
}

// =============================================
// INLINE ERROR (for checkbox / general)
// =============================================
function showInlineError(msg) {
  let el = document.getElementById('inlineError');
  if (!el) {
    el = document.createElement('p');
    el.id = 'inlineError';
    el.style.cssText = 'font-size:0.78rem;color:#e74c3c;font-weight:600;text-align:center;';
    const btn = document.querySelector('#signupForm .auth-submit');
    if (btn) btn.insertAdjacentElement('beforebegin', el);
  }
  el.textContent = msg;
  setTimeout(() => { if (el) el.remove(); }, 3000);
}

// =============================================
// ADMIN SESSION GUARD (admin.html)
// =============================================
if (window.location.pathname.includes('admin.html')) {
  const session = localStorage.getItem('xkape_admin');
  if (!session) {
    window.location.href = 'admin-login.html';
  } else {
    const admin = JSON.parse(session);
    const nameEl = document.getElementById('adminName');
    if (nameEl) nameEl.textContent = admin.email.split('@')[0];
  }
}

// =============================================
// SHAKE KEYFRAME INJECTION
// =============================================
(function injectShake() {
  if (document.getElementById('shake-style')) return;
  const s = document.createElement('style');
  s.id = 'shake-style';
  s.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20%       { transform: translateX(-8px); }
      40%       { transform: translateX(8px); }
      60%       { transform: translateX(-5px); }
      80%       { transform: translateX(5px); }
    }`;
  document.head.appendChild(s);
})();

// =============================================
// BIND CLEAR-ON-INPUT
// =============================================
bindClearOnInput([
  'loginEmail','loginPassword',
  'signupFname','signupLname','signupEmail',
  'signupPassword','signupConfirm',
  'adminEmail','adminPassword','adminCode'
]);
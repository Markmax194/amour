// =============================================
// XKAPE — auth.js
// Sidebar auth state — reads from localStorage
// session set by auth-page.js on login/signup
// =============================================

const authBtn          = document.getElementById('authBtn');
const authIcon         = document.getElementById('authIcon');
const authLabel        = document.getElementById('authLabel');
const accountBadge     = document.getElementById('accountBadge');
const accountTypeLabel = document.getElementById('accountTypeLabel');
const badgeIcon        = accountBadge ? accountBadge.querySelector('i') : null;

// ---- Read session ----
function getSession() {
  // Check admin session first
  const admin = localStorage.getItem('xkape_admin');
  if (admin) return { ...JSON.parse(admin), role: 'Admin' };

  // Then check user session
  const user = localStorage.getItem('xkape_session');
  if (user) return { ...JSON.parse(user), role: 'User' };

  return null;
}

// ---- Render sidebar auth ----
function renderAuth() {
  const session = getSession();

  if (session) {
    // Logged in
    if (authLabel)        authLabel.textContent  = 'Logout';
    if (authIcon)         authIcon.className     = 'fa-solid fa-right-from-bracket';
    if (authBtn)          authBtn.classList.add('logged-in');
    if (accountBadge)     accountBadge.style.display = 'flex';
    if (accountTypeLabel) accountTypeLabel.textContent = session.role;
    if (badgeIcon)        badgeIcon.className = session.role === 'Admin'
                            ? 'fa-solid fa-user-shield'
                            : 'fa-solid fa-user';
  } else {
    // Logged out
    if (authLabel)    authLabel.textContent = 'Login';
    if (authIcon)     authIcon.className    = 'fa-solid fa-right-to-bracket';
    if (authBtn)      authBtn.classList.remove('logged-in');
    if (accountBadge) accountBadge.style.display = 'none';
  }
}

// ---- Auth button click ----
if (authBtn) {
  authBtn.addEventListener('click', () => {
    const session = getSession();
    if (session) {
      // Logout — clear all sessions
      localStorage.removeItem('xkape_session');
      localStorage.removeItem('xkape_admin');
      renderAuth();
    } else {
      // Redirect to login page
      window.location.href = 'auth.html';
    }
  });
}

// ---- Init ----
renderAuth();
// =============================================
// XKAPE — contact.js
// Contact form validation
// =============================================

const submitBtn   = document.getElementById('submitBtn');
const formSuccess = document.getElementById('formSuccess');

const fname   = document.getElementById('fname');
const lname   = document.getElementById('lname');
const email   = document.getElementById('email');
const subject = document.getElementById('subject');
const message = document.getElementById('message');

function validateEmail(val) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
}

function setError(input, msg) {
  input.style.borderColor = '#e74c3c';
  let err = input.parentElement.querySelector('.field-error');
  if (!err) {
    err = document.createElement('span');
    err.className = 'field-error';
    err.style.cssText = 'font-size:0.75rem;color:#e74c3c;margin-top:2px;';
    input.parentElement.appendChild(err);
  }
  err.textContent = msg;
}

function clearError(input) {
  input.style.borderColor = '';
  const err = input.parentElement.querySelector('.field-error');
  if (err) err.remove();
}

[fname, lname, email, subject, message].forEach(el => {
  el.addEventListener('input', () => clearError(el));
});

submitBtn.addEventListener('click', () => {
  let valid = true;

  if (!fname.value.trim()) { setError(fname, 'First name is required.'); valid = false; }
  if (!lname.value.trim()) { setError(lname, 'Last name is required.'); valid = false; }

  if (!email.value.trim()) {
    setError(email, 'Email is required.'); valid = false;
  } else if (!validateEmail(email.value.trim())) {
    setError(email, 'Enter a valid email address.'); valid = false;
  }

  if (!subject.value) { setError(subject, 'Please select a topic.'); valid = false; }
  if (!message.value.trim()) { setError(message, 'Message cannot be empty.'); valid = false; }

  if (!valid) return;

  // Simulate submission
  submitBtn.disabled = true;
  submitBtn.querySelector('#submitLabel').textContent = 'Sending…';

  setTimeout(() => {
    submitBtn.style.display = 'none';
    formSuccess.style.display = 'flex';
    fname.value = lname.value = email.value = message.value = '';
    subject.value = '';
  }, 1200);
});
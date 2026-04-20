/* auth.js — handles login and register forms */

const showError = (id, msg) => {
  const el = document.getElementById(id);
  if (el) { el.textContent = msg; el.classList.remove('hidden'); }
};
const hideError = (id) => {
  const el = document.getElementById(id);
  if (el) el.classList.add('hidden');
};
const setLoading = (btnId, loading) => {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.disabled = loading;
  const text    = btn.querySelector('.btn-text');
  const spinner = btn.querySelector('.btn-spinner');
  if (text)    text.classList.toggle('hidden', loading);
  if (spinner) spinner.classList.toggle('hidden', !loading);
};

// ── Login Form ──────────────────────────────────────────────────
const loginForm = document.getElementById('login-form');
if (loginForm) {
  // Redirect if already logged in
  if (localStorage.getItem('hms_token')) window.location.href = '/dashboard.html';

  // Password toggle
  document.getElementById('toggle-password')?.addEventListener('click', () => {
    const pw = document.getElementById('password');
    pw.type = pw.type === 'password' ? 'text' : 'password';
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError('login-error');
    setLoading('login-btn', true);

    const email    = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    try {
      const { data } = await API.auth.login({ email, password });
      localStorage.setItem('hms_token', data.token);
      localStorage.setItem('hms_user',  JSON.stringify(data.user));
      window.location.href = '/dashboard.html';
    } catch (err) {
      showError('login-error', err.message || 'Login failed. Please try again.');
    } finally {
      setLoading('login-btn', false);
    }
  });
}

// ── Register Form ───────────────────────────────────────────────
const registerForm = document.getElementById('register-form');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError('register-error');
    document.getElementById('register-success').classList.add('hidden');
    setLoading('register-btn', true);

    const name     = document.getElementById('name').value.trim();
    const email    = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const role     = document.getElementById('role').value;

    try {
      await API.auth.register({ name, email, password, role });
      const successEl = document.getElementById('register-success');
      successEl.textContent = 'Account created! Redirecting to login…';
      successEl.classList.remove('hidden');
      registerForm.reset();
      setTimeout(() => { window.location.href = '/login.html'; }, 1800);
    } catch (err) {
      showError('register-error', err.message || 'Registration failed.');
    } finally {
      setLoading('register-btn', false);
    }
  });
}

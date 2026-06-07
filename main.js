/* ===== API CONFIGURATION ===== */
const API_BASE = window.location.hostname === 'localhost' 
  ? 'http://localhost:5000' 
  : 'https://YOUR_RENDER_BACKEND_URL';  // <-- Render URL yahan aayega

/* ===================================
   MARUTIE Astro Vastu Solution
   Main JavaScript
   =================================== */

// ===== STARS GENERATOR =====
const starsContainer = document.getElementById('stars');
if (starsContainer) {
  for (let i = 0; i < 50; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    star.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:${Math.random()*4}s;animation-duration:${2+Math.random()*3}s`;
    starsContainer.appendChild(star);
  }
}

// ===== CART STATE =====
let cart = JSON.parse(localStorage.getItem('marutie_cart') || '[]');
let notifTimer = null;
updateCart();

function showNotif(msg) {
  const n = document.getElementById('notif');
  if (!n) return;
  n.textContent = msg;
  n.classList.add('show');
  clearTimeout(notifTimer);
  notifTimer = setTimeout(() => n.classList.remove('show'), 3000);
}

function addToCart(name, price, icon) {
  const existing = cart.find(i => i.name === name);
  if (existing) { showNotif(name + ' already in cart!'); return; }
  cart.push({ name, price, icon });
  localStorage.setItem('marutie_cart', JSON.stringify(cart));
  updateCart();
  showNotif('Added to cart — ' + name);
}

function removeFromCart(idx) {
  cart.splice(idx, 1);
  localStorage.setItem('marutie_cart', JSON.stringify(cart));
  updateCart();
}

function updateCart() {
  const count = document.getElementById('cartCount');
  const items = document.getElementById('cartItems');
  const footer = document.getElementById('cartFooter');
  if (!count) return;
  count.textContent = cart.length;
  cart.length > 0 ? count.classList.add('show') : count.classList.remove('show');
  if (!items) return;
  if (cart.length === 0) {
    items.innerHTML = '<div class="cart-empty"><span>🛒</span><p>Your cart is empty</p></div>';
    if (footer) footer.style.display = 'none';
  } else {
    items.innerHTML = cart.map((item, idx) =>
      `<div class="cart-item">
        <div class="cart-item-img">${item.icon}</div>
        <div class="cart-item-info"><h4>${item.name}</h4><p>${item.price}</p></div>
        <button class="cart-item-remove" onclick="removeFromCart(${idx})">✕</button>
      </div>`
    ).join('');
    if (footer) footer.style.display = 'block';
  }
}

function toggleCart() {
  document.getElementById('cartSidebar')?.classList.toggle('active');
  document.getElementById('cartOverlay')?.classList.toggle('active');
}

function toggleWishlist(btn) {
  btn.textContent = btn.textContent === '♡' ? '♥' : '♡';
  btn.style.color = btn.textContent === '♥' ? '#C9A96E' : 'rgba(255,255,255,0.4)';
  showNotif(btn.textContent === '♥' ? 'Added to wishlist!' : 'Removed from wishlist');
}

// ===== AUTH MODAL =====
function openModal(e, tab) {
  if (e) e.preventDefault();
  const modal = document.getElementById('authModal');
  if (!modal) return;
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
  switchTab(tab || 'login');
}

function closeModal() {
  document.getElementById('authModal')?.classList.remove('active');
  document.body.style.overflow = '';
}

function switchTab(tab) {
  document.querySelectorAll('.modal-tab').forEach((t, i) =>
    t.classList.toggle('active', (i === 0 && tab === 'login') || (i === 1 && tab === 'register'))
  );
  document.getElementById('loginForm')?.classList.toggle('active', tab === 'login');
  document.getElementById('registerForm')?.classList.toggle('active', tab === 'register');
}

function handleLogin() {
  const email = document.getElementById('loginEmail')?.value?.trim();
  const pass = document.getElementById('loginPass')?.value;
  if (!email || !pass) { showNotif('Please fill all fields'); return; }

  fetch(API_BASE + '/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: pass })
  })
    .then(res => res.json())
    .then(data => {
      if (data.token) {
        localStorage.setItem('marutie_token', data.token);
        const payload = JSON.parse(atob(data.token.split('.')[1]));
        const role = payload.role;
        const name = email.split('@')[0];
        localStorage.setItem('marutie_user', JSON.stringify({ email, name, role }));
        closeModal();
        if (typeof updateAuthUI === 'function') updateAuthUI();
        showNotif('Welcome back! Loading dashboard...');
        setTimeout(() => {
          const inPages = window.location.pathname.includes('/pages/');
          if (role === 'admin') {
            window.location.href = inPages ? 'admin.html' : 'pages/admin.html';
          } else {
            window.location.href = inPages ? 'dashboard.html' : 'pages/dashboard.html';
          }
        }, 1200);
      } else {
        showNotif(data.msg || 'Invalid credentials. Please try again.');
      }
    })
    .catch(err => {
      console.error(err);
      showNotif('Login failed. Please try later.');
    });
}

function handleRegister() {
  const name = document.getElementById('regName')?.value?.trim();
  const email = document.getElementById('regEmail')?.value?.trim();
  const pass = document.getElementById('regPass')?.value;
  if (!name || !email || !pass) { showNotif('Please fill all fields'); return; }
  if (pass.length < 6) { showNotif('Password must be at least 6 characters'); return; }
  
  fetch(API_BASE + '/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password: pass })
  })
    .then(res => res.json())
    .then(data => {
      if (data.token) {
        localStorage.setItem('marutie_token', data.token);
        const payload = JSON.parse(atob(data.token.split('.')[1]));
        const role = payload.role;
        localStorage.setItem('marutie_user', JSON.stringify({ email, name, role }));
        closeModal();
        if (typeof updateAuthUI === 'function') updateAuthUI();
        showNotif('Account created! Welcome to MARUTIE ✦');
        setTimeout(() => { 
          const inPages = window.location.pathname.includes('/pages/');
          window.location.href = inPages ? '../index.html' : 'index.html'; 
        }, 1200);
      } else {
        showNotif(data.msg || 'Registration failed.');
      }
    })
    .catch(err => {
      console.error(err);
      showNotif('Registration failed. Please try later.');
    });
}

// ===== BOOKING =====
function proceedToCheckout() {
  const consultationType = document.getElementById('bookService')?.value;
  const name = document.getElementById('bookName')?.value?.trim();
  const email = document.getElementById('bookEmail')?.value?.trim();
  const phone = document.getElementById('bookPhone')?.value?.trim();
  const pob = document.getElementById('bookPob')?.value?.trim();
  const dob = document.getElementById('bookDob')?.value;
  const tob = document.getElementById('bookTob')?.value;
  const preferredDate = document.getElementById('bookDate')?.value;
  const preferredTime = document.getElementById('bookTime')?.value;
  const notes = document.getElementById('bookNotes')?.value?.trim() || '';

  if (!name || !email || !phone || !preferredDate || !preferredTime || !consultationType) { 
    showNotif('Please fill all required fields (Name, Email, Phone, Date, Time)'); 
    return; 
  }
  
  const bookingData = {
    consultationType, name, email, phone, pob, dob, tob, preferredDate, preferredTime, notes
  };

  localStorage.setItem('pendingConsultation', JSON.stringify(bookingData));
  window.location.href = 'pages/consultation-checkout.html';
}


// ===== MOBILE NAV =====
function toggleMobileNav() {
  document.getElementById('navLinks')?.classList.toggle('open');
}

// ===== CLOSE MODAL ON OVERLAY CLICK =====
document.getElementById('authModal')?.addEventListener('click', function(e) {
  if (e.target === this) closeModal();
});

// ===== SMOOTH SCROLL =====
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function(e) {
    const id = this.getAttribute('href');
    if (id === '#') return;
    const el = document.querySelector(id);
    if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
});

// ===== NAV SCROLL EFFECT =====
window.addEventListener('scroll', () => {
  const nav = document.getElementById('mainNav');
  if (nav) {
    if (window.scrollY > 50) {
      nav.style.background = 'rgba(250,250,248,0.97)';
      nav.style.boxShadow = '0 2px 30px rgba(0,0,0,0.06)';
    } else {
      nav.style.background = 'rgba(250,250,248,0.92)';
      nav.style.boxShadow = 'none';
    }
  }
});

// ===== INTERSECTION OBSERVER (fade-in on scroll) =====
const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -40px 0px' };
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll('.service-card, .product-card, .test-card, .booking-feat').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  observer.observe(el);
});

function checkAuth(requiredRole) {
  const user = JSON.parse(localStorage.getItem('marutie_user') || 'null');
  const inPages = window.location.pathname.includes('/pages/');
  
  if (!user) {
    window.location.href = inPages ? '../index.html' : 'index.html';
    return null;
  }
  if (requiredRole === 'admin' && user.role !== 'admin') {
    window.location.href = inPages ? 'dashboard.html' : 'pages/dashboard.html';
    return null;
  }
  return user;
}

function logout() {
  localStorage.removeItem('marutie_user');
  localStorage.removeItem('marutie_token');
  if (typeof updateAuthUI === 'function') updateAuthUI();
  const inPages = window.location.pathname.includes('/pages/');
  window.location.href = inPages ? '../index.html' : 'index.html';
}

function updateAuthUI() {
  const userStr = localStorage.getItem('marutie_user');
  const signInBtn = document.getElementById('signInBtn');
  const userAvatarWrap = document.getElementById('userAvatarWrap');
  
  if (userStr && signInBtn && userAvatarWrap) {
    const user = JSON.parse(userStr);
    signInBtn.style.display = 'none';
    userAvatarWrap.classList.add('show');
    
    const name = user.name || user.email.split('@')[0];
    const initials = name.substring(0, 2).toUpperCase();
    const avatarBtn = document.getElementById('userAvatarBtn');
    if (avatarBtn) avatarBtn.textContent = initials;
    
    const ddName = document.getElementById('dropdownName');
    if (ddName) ddName.textContent = name;
    
    const ddEmail = document.getElementById('dropdownEmail');
    if (ddEmail) ddEmail.textContent = user.email;
  } else if (signInBtn && userAvatarWrap) {
    signInBtn.style.display = 'inline-flex';
    userAvatarWrap.classList.remove('show');
  }
}

function toggleUserDropdown() {
  document.getElementById('userDropdown')?.classList.toggle('open');
}

document.addEventListener('click', (e) => {
  const wrap = document.getElementById('userAvatarWrap');
  const dropdown = document.getElementById('userDropdown');
  if (wrap && dropdown && !wrap.contains(e.target)) {
    dropdown.classList.remove('open');
  }
});

document.addEventListener('DOMContentLoaded', updateAuthUI);
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  updateAuthUI();
}


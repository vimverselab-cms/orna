const q = (sel, root = document) => root.querySelector(sel);
const qa = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (window.lucide) window.lucide.createIcons();

const toastEl = q('#toast');
let toastTimer;
function toast(message) {
  if (!toastEl) return;
  toastEl.querySelector('span').textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

const nav = q('#nav');
const progress = q('#progress');
const parallaxEls = qa('[data-parallax]');

function onScroll() {
  const y = window.scrollY;
  if (nav) nav.classList.toggle('is-solid', y > 40);
  if (progress) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
  }
  parallaxEls.forEach((el) => {
    const rect = el.getBoundingClientRect();
    const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * (parseFloat(el.dataset.parallax) || 0.08);
    el.style.setProperty('--py', `${offset.toFixed(1)}px`);
  });
}

let scrollTicking = false;
window.addEventListener('scroll', () => {
  if (scrollTicking) return;
  scrollTicking = true;
  requestAnimationFrame(() => {
    onScroll();
    scrollTicking = false;
  });
}, { passive: true });
onScroll();

const THEME_KEY = 'orna_theme';
const themeBtn = q('#themeBtn');
const themeMeta = document.querySelector('meta[name="theme-color"]');

function currentTheme() {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function syncThemeUi(theme) {
  if (themeMeta) themeMeta.setAttribute('content', theme === 'dark' ? '#0B0B0E' : '#F3EEE5');
  if (!themeBtn) return;
  themeBtn.setAttribute('aria-pressed', String(theme === 'dark'));
  themeBtn.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
}

if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem(THEME_KEY, next); } catch (error) { /* storage blocked */ }
    syncThemeUi(next);
  });
}
syncThemeUi(currentTheme());

const menuBtn = q('#menuBtn');
const mobileMenu = q('#mobileMenu');
if (menuBtn && mobileMenu) {
  menuBtn.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('hidden') === false;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  qa('a', mobileMenu).forEach((a) => a.addEventListener('click', () => {
    mobileMenu.classList.add('hidden');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
  }));
}

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-in');
    revealObserver.unobserve(entry.target);
  });
}, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

qa('[data-reveal]').forEach((el) => revealObserver.observe(el));

(function prismStage() {
  const wrap = q('[data-stage]');
  const stage = q('#stage');
  const prism = q('#prism');
  if (!wrap || !stage || !prism) return;

  const baseSpeed = reduceMotion ? 0 : 0.16;
  let angle = 0;
  let velocity = baseSpeed;
  let dragging = false;
  let lastX = 0;
  let lastDx = 0;
  let visible = true;

  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(wrap);

  function tick() {
    if (visible) {
      if (!dragging) {
        angle += velocity;
        velocity += (baseSpeed - velocity) * 0.035;
      }
      prism.style.setProperty('--spin', `${angle.toFixed(2)}deg`);
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  wrap.addEventListener('pointerdown', (event) => {
    dragging = true;
    lastX = event.clientX;
    lastDx = 0;
    wrap.classList.add('is-dragging');
    wrap.setPointerCapture(event.pointerId);
  });

  wrap.addEventListener('pointermove', (event) => {
    if (dragging) {
      const dx = event.clientX - lastX;
      lastX = event.clientX;
      lastDx = dx;
      angle += dx * 0.42;
    } else if (!reduceMotion) {
      const rect = wrap.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      stage.style.setProperty('--ty', `${(px * 14).toFixed(2)}deg`);
      stage.style.setProperty('--tx', `${(-py * 11).toFixed(2)}deg`);
    }
  });

  function endDrag() {
    if (!dragging) return;
    dragging = false;
    wrap.classList.remove('is-dragging');
    velocity = Math.max(-8, Math.min(8, lastDx * 0.55));
  }

  wrap.addEventListener('pointerup', endDrag);
  wrap.addEventListener('pointercancel', endDrag);
  wrap.addEventListener('pointerleave', () => {
    if (dragging) endDrag();
    stage.style.setProperty('--tx', '0deg');
    stage.style.setProperty('--ty', '0deg');
  });
})();

const heroSpot = q('[data-spot]');
const hero = q('.hero');
if (heroSpot && hero && !reduceMotion) {
  hero.addEventListener('pointermove', (event) => {
    const rect = hero.getBoundingClientRect();
    heroSpot.style.setProperty('--sx', `${event.clientX - rect.left}px`);
    heroSpot.style.setProperty('--sy', `${event.clientY - rect.top}px`);
  });
}

qa('[data-tilt]').forEach((el) => {
  if (reduceMotion) return;
  const max = parseFloat(el.dataset.tilt) || 8;
  el.addEventListener('pointermove', (event) => {
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    el.style.setProperty('--ry', `${((px - 0.5) * max * 2).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${((0.5 - py) * max * 2).toFixed(2)}deg`);
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  });
  el.addEventListener('pointerleave', () => {
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  });
});

qa('[data-magnetic]').forEach((el) => {
  if (reduceMotion) return;
  el.addEventListener('pointermove', (event) => {
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) / rect.width;
    const y = (event.clientY - rect.top - rect.height / 2) / rect.height;
    el.style.transform = `translate(${(x * 9).toFixed(2)}px, ${(y * 7).toFixed(2)}px)`;
  });
  el.addEventListener('pointerleave', () => { el.style.transform = ''; });
});

qa('[data-count]').forEach((el) => {
  const target = parseFloat(el.dataset.count);
  const decimals = parseInt(el.dataset.decimals || '0', 10);
  const suffix = el.dataset.suffix || '';
  if (Number.isNaN(target)) return;

  const format = (value) => `${value.toFixed(decimals)}${suffix}`;
  if (reduceMotion) { el.textContent = format(target); return; }

  el.textContent = format(0);
  const counterObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    const start = performance.now();
    const duration = 1400;
    function step(now) {
      const progressValue = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progressValue, 3);
      el.textContent = format(target * eased);
      if (progressValue < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    counterObserver.disconnect();
  }, { threshold: 0.6 });
  counterObserver.observe(el);
});

const lookTrack = q('#lookTrack');
const lookPrev = q('#lookPrev');
const lookNext = q('#lookNext');
if (lookTrack) {
  const step = () => Math.min(lookTrack.clientWidth * 0.8, 360);
  if (lookPrev) lookPrev.addEventListener('click', () => lookTrack.scrollBy({ left: -step(), behavior: 'smooth' }));
  if (lookNext) lookNext.addEventListener('click', () => lookTrack.scrollBy({ left: step(), behavior: 'smooth' }));

  let isDown = false;
  let startX = 0;
  let startScroll = 0;
  lookTrack.addEventListener('pointerdown', (event) => {
    isDown = true;
    startX = event.clientX;
    startScroll = lookTrack.scrollLeft;
    lookTrack.classList.add('is-dragging');
  });
  lookTrack.addEventListener('pointermove', (event) => {
    if (!isDown) return;
    lookTrack.scrollLeft = startScroll - (event.clientX - startX);
  });
  const stop = () => {
    isDown = false;
    lookTrack.classList.remove('is-dragging');
  };
  lookTrack.addEventListener('pointerup', stop);
  lookTrack.addEventListener('pointerleave', stop);
  lookTrack.addEventListener('pointercancel', stop);
}

const BAG_KEY = 'orna_bag_v1';
const ART_IMAGES = {
  dress: 'https://images.pexels.com/photos/19919589/pexels-photo-19919589/free-photo-of-model-in-velvet-dress-and-hat.jpeg',
  blazer: 'https://images.pexels.com/photos/14495181/pexels-photo-14495181.jpeg',
  shirt: 'https://images.pexels.com/photos/15758623/pexels-photo-15758623/free-photo-of-women-wearing-corsets.jpeg',
  tee: 'https://images.pexels.com/photos/10768244/pexels-photo-10768244.jpeg',
  trouser: 'https://images.pexels.com/photos/18434598/pexels-photo-18434598/free-photo-of-woman-posing-in-a-white-shirt-and-brown-leather-pants.jpeg',
  scarf: 'https://images.pexels.com/photos/10204439/pexels-photo-10204439.jpeg'
};
const artThumb = (key) => {
  const src = ART_IMAGES[key] || ART_IMAGES.dress;
  return `${src}?auto=compress&cs=tinysrgb&w=160&h=200&fit=crop`;
};

let bag = [];
try {
  const stored = JSON.parse(localStorage.getItem(BAG_KEY) || '[]');
  if (Array.isArray(stored)) bag = stored.filter((item) => item && item.id && item.price);
} catch (error) {
  bag = [];
}

const bagList = q('#bagList');
const bagEmpty = q('#bagEmpty');
const bagTotal = q('#bagTotal');
const bagDrawer = q('#bagDrawer');
const bagBackdrop = q('#bagBackdrop');
const bagBtn = q('#bagBtn');
const checkoutBtn = q('#checkoutBtn');
const bagCounts = qa('[data-bag-count]');

const money = (value) => `৳${Number(value).toLocaleString('en-US')}`;
const bagTotalValue = () => bag.reduce((sum, item) => sum + item.price * item.qty, 0);
const bagCountValue = () => bag.reduce((sum, item) => sum + item.qty, 0);

function saveBag() {
  try { localStorage.setItem(BAG_KEY, JSON.stringify(bag)); } catch (error) { /* storage blocked */ }
}

function renderBag() {
  const count = bagCountValue();
  bagCounts.forEach((el) => {
    el.textContent = String(count);
    el.classList.toggle('is-visible', count > 0);
  });

  if (bagTotal) bagTotal.textContent = money(bagTotalValue());

  if (bagEmpty) bagEmpty.classList.toggle('hidden', bag.length > 0);
  if (!bagList) return;

  bagList.innerHTML = bag.map((item) => {
    return `
      <div class="bag-item">
        <div class="bag-thumb">
          <img src="${artThumb(item.art)}" alt="${item.name}" width="160" height="200" loading="lazy" decoding="async">
        </div>
        <div class="bag-body">
          <h3 class="bag-name">${item.name}</h3>
          <p class="bag-sub">${money(item.price)}</p>
          <div class="bag-row">
            <div class="qty">
              <button data-dec data-id="${item.id}" aria-label="Decrease quantity">−</button>
              <span>${item.qty}</span>
              <button data-inc data-id="${item.id}" aria-label="Increase quantity">+</button>
            </div>
            <button class="bag-remove" data-remove data-id="${item.id}">Remove</button>
          </div>
        </div>
      </div>`;
  }).join('');

  if (checkoutBtn) {
    const total = bagTotalValue();
    const lines = bag.map((item) => `• ${item.name} × ${item.qty} — ${money(item.price * item.qty)}`).join('\n');
    const message = bag.length
      ? `Hi ORNA! I'd like to order:\n${lines}\n\nSubtotal: ${money(total)}`
      : 'Hi ORNA! I would like to know more about the Autumn Edit.';
    checkoutBtn.href = `https://wa.me/8801700000000?text=${encodeURIComponent(message)}`;
  }
}

function addToBag(item) {
  const existing = bag.find((entry) => entry.id === item.id);
  if (existing) existing.qty += 1;
  else bag.push({ ...item, qty: 1 });
  saveBag();
  renderBag();
}

function openBag() {
  if (!bagDrawer) return;
  bagDrawer.inert = false;
  bagDrawer.classList.add('open');
  bagDrawer.setAttribute('aria-hidden', 'false');
  bagBackdrop?.classList.add('open');
  document.body.style.overflow = 'hidden';
  bagDrawer.querySelector('[data-close-bag]')?.focus();
}

function closeBag() {
  if (!bagDrawer) return;
  bagDrawer.classList.remove('open');
  bagDrawer.setAttribute('aria-hidden', 'true');
  bagDrawer.inert = true;
  bagBackdrop?.classList.remove('open');
  document.body.style.overflow = '';
  bagBtn?.focus();
}

if (bagBtn) bagBtn.addEventListener('click', openBag);
qa('[data-close-bag]').forEach((el) => el.addEventListener('click', closeBag));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeBag();
});

document.addEventListener('click', (event) => {
  const addBtn = event.target.closest('[data-add]');
  if (addBtn) {
    addToBag({
      id: addBtn.dataset.id,
      name: addBtn.dataset.name,
      price: Number(addBtn.dataset.price),
      art: addBtn.dataset.art
    });
    addBtn.classList.add('is-added');
    addBtn.textContent = 'Added';
    setTimeout(() => {
      addBtn.classList.remove('is-added');
      addBtn.innerHTML = '<i data-lucide="plus" class="lucide-sm"></i> Add';
      if (window.lucide) window.lucide.createIcons();
    }, 1400);
    toast(`${addBtn.dataset.name} added to bag`);
    return;
  }

  const inc = event.target.closest('[data-inc]');
  if (inc) {
    const item = bag.find((entry) => entry.id === inc.dataset.id);
    if (item) {
      item.qty += 1;
      saveBag();
      renderBag();
    }
    return;
  }

  const dec = event.target.closest('[data-dec]');
  if (dec) {
    const item = bag.find((entry) => entry.id === dec.dataset.id);
    if (item) {
      item.qty -= 1;
      if (item.qty <= 0) bag = bag.filter((entry) => entry.id !== item.id);
      saveBag();
      renderBag();
    }
    return;
  }

  const remove = event.target.closest('[data-remove]');
  if (remove) {
    bag = bag.filter((entry) => entry.id !== remove.dataset.id);
    saveBag();
    renderBag();
  }
});

renderBag();

const newsForm = q('#newsForm');
const newsEmail = q('#newsEmail');
if (newsForm && newsEmail) {
  newsForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!newsEmail.checkValidity() || !newsEmail.value.includes('@')) {
      toast('Please enter a valid email address');
      newsEmail.focus();
      return;
    }
    try {
      const key = 'orna_list_v1';
      const list = JSON.parse(localStorage.getItem(key) || '[]');
      if (!list.includes(newsEmail.value)) list.push(newsEmail.value);
      localStorage.setItem(key, JSON.stringify(list));
    } catch (error) { /* storage blocked */ }
    toast("You're on the list — first look, before the drop");
    newsForm.reset();
  });
}

qa('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const id = link.getAttribute('href');
    if (!id || id === '#') return;
    const target = q(id);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  });
});

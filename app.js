
const products = [
  {
    id: 1,
    name: 'VYRO Motion Tee',
    type: 'Clothing',
    tag: 'NEW DROP',
    price: 28500,
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=850&q=85',
    desc: 'A lightweight everyday training essential. Clean lines, breathable comfort and a fit made to move with you.',
    sizes: ['S', 'M', 'L', 'XL']
  },
  {
    id: 2,
    name: 'Performance Trainer',
    type: 'Gym',
    tag: 'BEST SELLER',
    price: 89500,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=850&q=85',
    desc: 'A stable, responsive training shoe for gym sessions, movement work and everyday miles.',
    sizes: ['39', '40', '41', '42', '43', '44']
  },
  {
    id: 3,
    name: 'Match Day Football',
    type: 'Football',
    tag: 'FIELD READY',
    price: 42000,
    image: 'https://images.unsplash.com/photo-1614632537423-1e6c2e7e0b5e?auto=format&fit=crop&w=850&q=85',
    desc: 'A match-ready football designed for consistent touch and dependable play on the pitch.',
    sizes: ['5']
  },
  {
    id: 4,
    name: 'Court Control Ball',
    type: 'Basketball',
    tag: 'COURT SERIES',
    price: 36500,
    image: 'https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&w=850&q=85',
    desc: 'Reliable grip and balanced feel for practice sessions, pick-up games and game day.',
    sizes: ['7']
  }
];

let currency = 'RWF';
let language = 'EN';
let filter = 'All';
let searchQuery = '';
let cart = [];
let wishlist = new Set();
let selectedSize = {};

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

const money = amount => {
  if (currency === 'USD') {
    return `$${(amount / 1350).toFixed(2)}`;
  }

  return `RWF ${Math.round(amount).toLocaleString('en-US')}`;
};

function getVisibleProducts() {
  let list = products.filter(product => {
    const matchesCategory =
      filter === 'All' || product.type === filter;

    const matchesSearch =
      `${product.name} ${product.type}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const sort = $('#sortSelect')?.value;

  if (sort === 'low') {
    list.sort((a, b) => a.price - b.price);
  }

  if (sort === 'high') {
    list.sort((a, b) => b.price - a.price);
  }

  return list;
}

function renderProducts() {
  const grid = $('#productGrid');
  if (!grid) return;

  const list = getVisibleProducts();

  grid.innerHTML = list.length
    ? list.map(product => `
      <article class="product-card">
        <div class="product-image" data-open="${product.id}">
          <img
            src="${product.image}"
            alt="${product.name}"
            loading="lazy"
          >

          <span class="product-badge">${product.tag}</span>

          <button
            class="wishlist-btn ${wishlist.has(product.id) ? 'saved' : ''}"
            data-wish="${product.id}"
            aria-label="Toggle ${product.name} wishlist"
          >
            ${wishlist.has(product.id) ? '♥' : '♡'}
          </button>

          <button
            class="quick-view"
            data-open="${product.id}"
          >
            QUICK VIEW ↗
          </button>
        </div>

        <div class="product-meta">
          <div class="product-type">
            ${product.type} / VYRO ESSENTIALS
          </div>

          <h3 class="product-name">${product.name}</h3>

          <div class="product-bottom">
            <span class="product-price">
              ${money(product.price)}
            </span>

            <button
              class="add-btn"
              data-add="${product.id}"
              aria-label="Choose size for ${product.name}"
            >
              +
            </button>
          </div>
        </div>
      </article>
    `).join('')
    : '<p>No matching gear found. Try another search.</p>';
}

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);

  $('#cartCount').textContent = count;
  $('#drawerCount').textContent = `(${count})`;

  $('#cartItems').innerHTML = cart.length
    ? cart.map(item => {
        const product = products.find(p => p.id === item.id);

        return `
          <div class="cart-line">
            <img src="${product.image}" alt="${product.name}">

            <div>
              <small>${product.type.toUpperCase()}</small>
              <h4>${product.name}</h4>

              <strong>${money(product.price)}</strong>

              <div class="qty-controls">
                <button
                  data-qty="${product.id}"
                  data-size="${item.size}"
                  data-delta="-1"
                >−</button>

                <span>${item.qty}</span>

                <button
                  data-qty="${product.id}"
                  data-size="${item.size}"
                  data-delta="1"
                >+</button>

                <button
                  class="remove-line"
                  data-remove="${product.id}"
                  data-size="${item.size}"
                >Remove</button>
              </div>

              <small>Size: ${item.size || 'Standard'}</small>
            </div>

            <strong>${money(product.price * item.qty)}</strong>
          </div>
        `;
      }).join('')
    : `
      <div class="empty-cart">
        <span>V</span>
        <h4>YOUR BAG IS WAITING.</h4>
        <p>Find something that moves you.</p>
        <button class="btn btn-primary" id="continueShopping">
          EXPLORE GEAR ↗
        </button>
      </div>
    `;

  const total = cart.reduce((sum, item) => {
    const product = products.find(p => p.id === item.id);
    return sum + product.price * item.qty;
  }, 0);

  $('#cartSubtotal').textContent = money(total);
  $('#cartSummary').hidden = !cart.length;
}

function toast(message) {
  const element = $('#toast');
  element.textContent = message;
  element.classList.add('show');

  clearTimeout(toast.timer);

  toast.timer = setTimeout(() => {
    element.classList.remove('show');
  }, 2100);
}

function openDrawer(id) {
  $(id).classList.add('open');
  $('#pageDimmer').classList.add('show');
}

function closeDrawer(id) {
  $(id).classList.remove('open');

  if (
    !$('.cart-drawer.open') &&
    !$('.search-panel.open')
  ) {
    $('#pageDimmer').classList.remove('show');
  }
}

function addToCart(id, size = '') {
  const product = products.find(p => p.id === id);
  if (!product) return;

  if (product.sizes.length > 1 && !size) {
    openProduct(id);
    toast('PLEASE SELECT A SIZE');
    return;
  }

  size = size || product.sizes[0];

  const existing = cart.find(item =>
    item.id === id && item.size === size
  );

  if (existing) {
    existing.qty++;
  } else {
    cart.push({ id, qty: 1, size });
  }

  renderCart();
  toast('ADDED TO YOUR BAG');
}

function openProduct(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;

  selectedSize[id] = selectedSize[id] || product.sizes[0];

  $('#modalContent').innerHTML = `
    <div class="modal-image">
      <img src="${product.image}" alt="${product.name}">
    </div>

    <div class="modal-info">
      <button class="close-panel" data-close="productModal">
        ✕
      </button>

      <div class="product-type">
        ${product.type} / VYRO ESSENTIALS
      </div>

      <h3>${product.name}</h3>

      <div class="modal-price">${money(product.price)}</div>

      <p>${product.desc}</p>

      <div class="product-type">SELECT SIZE</div>

      <div class="size-row">
        ${product.sizes.map(size => `
          <button
            class="${selectedSize[id] === size ? 'selected' : ''}"
            data-size="${size}"
            data-product="${id}"
          >
            ${size}
          </button>
        `).join('')}
      </div>

      <button class="btn btn-primary" data-modal-add="${id}">
        ADD TO BAG <span>↗</span>
      </button>
    </div>
  `;

  $('#productModal').classList.add('open');
}

function setLanguage() {
  const isKinyarwanda = language === 'RW';

  document.documentElement.lang =
    isKinyarwanda ? 'rw' : 'en';

  $$('[data-en]').forEach(element => {
    const translation = isKinyarwanda
      ? element.dataset.rw
      : element.dataset.en;

    if (translation) {
      element.textContent = translation;
    }
  });

  $('#langToggle').innerHTML =
    `${language} <span>⌄</span>`;
}

function updateCurrency() {
  $('#currencyToggle').innerHTML =
    `${currency} <span>⌄</span>`;

  renderProducts();
  renderCart();

  if ($('#productModal').classList.contains('open')) {
    const selectedProduct = $('#modalContent [data-modal-add]');

    if (selectedProduct) {
      openProduct(+selectedProduct.dataset.modalAdd);
    }
  }
}

function closeProductModal() {
  $('#productModal').classList.remove('open');
}

function toggleMobileMenu() {
  const nav = $('.desktop-nav');
  const isOpen = nav.classList.contains('mobile-open');

  nav.classList.toggle('mobile-open', !isOpen);

  if (!isOpen) {
    Object.assign(nav.style, {
      display: 'flex',
      position: 'absolute',
      top: '65px',
      left: '0',
      right: '0',
      padding: '22px 7%',
      background: '#0b0e0b',
      flexDirection: 'column',
      alignItems: 'flex-start',
      zIndex: '30'
    });
  } else {
    nav.style.display = '';
    nav.style.position = '';
    nav.style.top = '';
    nav.style.left = '';
    nav.style.right = '';
    nav.style.padding = '';
    nav.style.background = '';
    nav.style.flexDirection = '';
    nav.style.alignItems = '';
    nav.style.zIndex = '';
  }
}

// CATEGORY FILTERS
$('#filterTabs').addEventListener('click', event => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;

  filter = button.dataset.filter;

  $$('.filter-tab').forEach(tab => {
    tab.classList.toggle('active', tab === button);
  });

  renderProducts();
});

// SORTING
$('#sortSelect').addEventListener('change', renderProducts);

// MAIN CLICK HANDLER
document.addEventListener('click', event => {
  const add = event.target.closest('[data-add]');

  if (add) {
    const id = +add.dataset.add;
    openProduct(id);
    return;
  }

  const open = event.target.closest('[data-open]');

  if (open) {
    openProduct(+open.dataset.open);
    return;
  }

  const wish = event.target.closest('[data-wish]');

  if (wish) {
    const id = +wish.dataset.wish;

    if (wishlist.has(id)) {
      wishlist.delete(id);
    } else {
      wishlist.add(id);
    }

    renderProducts();

    toast(
      wishlist.has(id)
        ? 'SAVED TO YOUR WISHLIST'
        : 'REMOVED FROM WISHLIST'
    );

    return;
  }

  const quantityButton = event.target.closest('[data-qty]');

  if (quantityButton) {
    const id = +quantityButton.dataset.qty;
    const size = quantityButton.dataset.size;

    const item = cart.find(x =>
      x.id === id && x.size === size
    );

    if (!item) return;

    item.qty += +quantityButton.dataset.delta;

    if (item.qty < 1) {
      cart = cart.filter(x => x !== item);
    }

    renderCart();
    return;
  }

  const remove = event.target.closest('[data-remove]');

  if (remove) {
    const id = +remove.dataset.remove;
    const size = remove.dataset.size;

    cart = cart.filter(item =>
      !(item.id === id && item.size === size)
    );

    renderCart();
    return;
  }

  const close = event.target.closest('[data-close]');

  if (close) {
    if (close.dataset.close === 'productModal') {
      closeProductModal();
    } else {
      closeDrawer('#' + close.dataset.close);
    }

    return;
  }

  const sizeButton = event.target.closest('[data-size]');

  if (sizeButton) {
    const id = +sizeButton.dataset.product;
    selectedSize[id] = sizeButton.dataset.size;

    $$('#modalContent [data-size]').forEach(button => {
      button.classList.toggle(
        'selected',
        button === sizeButton
      );
    });

    return;
  }

  const modalAdd = event.target.closest('[data-modal-add]');

  if (modalAdd) {
    const id = +modalAdd.dataset.modalAdd;

    addToCart(id, selectedSize[id]);
    closeProductModal();
    return;
  }

  if (event.target.closest('#continueShopping')) {
    closeDrawer('#cartDrawer');
    $('#shop').scrollIntoView({ behavior: 'smooth' });
  }
});

// CART AND SEARCH DRAWERS
$('#cartTrigger').addEventListener('click', () => {
  renderCart();
  openDrawer('#cartDrawer');
});

$('#searchTrigger').addEventListener('click', () => {
  openDrawer('#searchPanel');
});

$('#pageDimmer').addEventListener('click', () => {
  closeDrawer('#cartDrawer');
  closeDrawer('#searchPanel');
});

$('#currencyToggle').addEventListener('click', () => {
  currency = currency === 'RWF' ? 'USD' : 'RWF';
  updateCurrency();
  toast(`CURRENCY: ${currency}`);
});

$('#langToggle').addEventListener('click', () => {
  language = language === 'EN' ? 'RW' : 'EN';

  setLanguage();

  toast(
    language === 'RW'
      ? 'URURIMI: KINYARWANDA'
      : 'LANGUAGE: ENGLISH'
  );
});

// SEARCH
$('#searchInput').addEventListener('input', event => {
  searchQuery = event.target.value.trim();
  renderProducts();
});

// NEWSLETTER
$('#newsletterForm').addEventListener('submit', event => {
  event.preventDefault();

  $('#newsletterMessage').textContent =
    'Thanks for joining the movement. Launch updates are coming soon.';

  $('#newsletterEmail').value = '';
});

// DEMO CHECKOUT
$('#checkoutBtn').addEventListener('click', () => {
  toast('CHECKOUT WILL BE ENABLED AFTER PAYMENT SETUP');
});

// MOBILE NAVIGATION
$('#menuTrigger').addEventListener('click', toggleMobileMenu);

// INITIAL RENDER
renderProducts();
renderCart();

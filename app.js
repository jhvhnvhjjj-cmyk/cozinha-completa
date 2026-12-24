/* ==========================================================================
   Cozinha Completa — CASA & SABOR
   Catálogo interativo, pesquisa, filtro e carrinho com localStorage
   ========================================================================== */

const PRODUCTS = [
  {
    id: 'marmitas-vidro',
    name: 'Kit Marmitas de Vidro Herméticas',
    category: 'Embalagens',
    price: 89.90,
    unit: 'Conjunto c/ 3 un. (840 ml)',
    badge: 'Mais vendido',
    image: 'images/marmita_vidro.jpg',
    description: 'Potes em vidro borossilicato com vedação hermética, ideais para marmitas semanais, freezer e forno.',
    specs: [
      'Capacidade de 840 ml cada unidade',
      'Vai ao micro-ondas, forno (sem tampa) e freezer',
      'Vedação à prova de vazamentos e livre de BPA'
    ]
  },
  {
    id: 'copos-termicos',
    name: 'Copos Térmicos com Tampa',
    category: 'Embalagens',
    price: 42.50,
    unit: 'Pacote c/ 50 un. (240 ml)',
    badge: 'Eco',
    image: 'images/copos_termicos.jpg',
    description: 'Copos em papel kraft e terracota com tampa antivazamento, perfeitos para cafés, chás e delivery.',
    specs: [
      'Papel cartão térmico de alta gramatura',
      'Inclui 50 tampas com abertura para gole',
      'Mantém a bebida quente por mais tempo'
    ]
  },
  {
    id: 'caixas-kraft',
    name: 'Caixas Kraft para Delivery',
    category: 'Embalagens',
    price: 54.00,
    unit: 'Fardo c/ 25 unidades',
    badge: 'Sustentável',
    image: 'images/caixas_kraft.jpg',
    description: 'Embalagens dobráveis com trava firme e revestimento interno antigordura para lanches e porções.',
    specs: [
      'Papel kraft certificado e reciclável',
      'Fechamento rápido com trava de segurança',
      'Ideal para hambúrgueres, salgados e doces'
    ]
  },
  {
    id: 'espatulas-silicone',
    name: 'Conjunto Espátulas & Utensílios',
    category: 'Utensílios',
    price: 119.90,
    unit: 'Kit c/ 7 peças + suporte',
    badge: 'Novo',
    image: 'images/espatulas_silicone.jpg',
    description: 'Espátulas em silicone verde-floresta, fouet em inox e colheres em madeira de faia com porta-utensílios cerâmico.',
    specs: [
      'Silicone culinário resistente até 230 °C',
      'Não risca panelas antiaderentes',
      'Acompanha suporte em cerâmica creme'
    ]
  },
  {
    id: 'tabua-faca',
    name: 'Tábua de Acácia & Faca do Chef',
    category: 'Utensílios',
    price: 164.00,
    unit: 'Conjunto c/ 2 peças',
    badge: 'Premium',
    image: 'images/tabua_faca.jpg',
    description: 'Tábua artesanal em madeira maciça de acácia acompanhada de faca do chef em aço inoxidável forjado.',
    specs: [
      'Madeira de acácia tratada com óleo mineral',
      'Lâmina de 20 cm com corte preciso e durável',
      'Cabo ergonômico monobloco em inox'
    ]
  },
  {
    id: 'temperos-especiarias',
    name: 'Kit Especiarias Artesanais',
    category: 'Ingredientes',
    price: 68.90,
    unit: 'Caixa c/ 5 potes de vidro',
    badge: 'Selecionado',
    image: 'images/temperos_especiarias.jpg',
    description: 'Cúrcuma, páprica defumada, orégano, pimenta-do-reino em grãos e flor de sal em potes reutilizáveis com rolha.',
    specs: [
      'Ingredientes puros, sem conservantes',
      'Potes de vidro herméticos com tampa de cortiça',
      'Acompanha colher dosadora em madeira'
    ]
  }
];

const FREE_SHIPPING_THRESHOLD = 199;
const SHIPPING_FEE = 18.90;
const STORAGE_KEY = 'cozinha_completa_cart_v1';

// State
let activeCategory = 'Todos';
let searchQuery = '';
let sortBy = 'destaque';
let cart = loadCart();
let toastTimer = null;

// DOM References
const productGrid = document.getElementById('product-grid');
const resultsCount = document.getElementById('results-count');
const filterButtons = Array.from(document.querySelectorAll('.pill-btn'));
const searchInput = document.getElementById('search-input');
const searchClear = document.getElementById('search-clear');
const sortSelect = document.getElementById('sort-select');

const cartBtn = document.getElementById('open-cart-btn');
const cartCountEl = document.getElementById('cart-count');
const cartDrawer = document.getElementById('cart-drawer');
const closeCartBtn = document.getElementById('close-cart-btn');
const cartBody = document.getElementById('cart-body');
const cartFooter = document.getElementById('cart-footer');

const backdrop = document.getElementById('backdrop');
const productModal = document.getElementById('product-modal');
const productModalContent = document.getElementById('product-modal-content');
const closeProductModalBtn = document.getElementById('close-product-modal');
const checkoutModal = document.getElementById('checkout-modal');
const checkoutSummaryText = document.getElementById('checkout-summary-text');
const closeCheckoutModalBtn = document.getElementById('close-checkout-modal');
const toastEl = document.getElementById('toast');

function formatCurrency(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // ignore storage errors
  }
}

function getFilteredProducts() {
  const query = searchQuery.trim().toLowerCase();
  const filtered = PRODUCTS.filter((p) => {
    const matchesCat = activeCategory === 'Todos' || p.category === activeCategory;
    const matchesQuery =
      !query ||
      p.name.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query);
    return matchesCat && matchesQuery;
  });

  if (sortBy === 'menor-preco') {
    return [...filtered].sort((a, b) => a.price - b.price);
  }
  if (sortBy === 'maior-preco') {
    return [...filtered].sort((a, b) => b.price - a.price);
  }
  if (sortBy === 'nome') {
    return [...filtered].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  }
  return filtered;
}

function renderCatalog() {
  const items = getFilteredProducts();
  resultsCount.textContent =
    items.length === 1
      ? 'Mostrando 1 produto'
      : `Mostrando ${items.length} produtos`;

  if (items.length === 0) {
    productGrid.innerHTML = `
      <div class="empty-state">
        <h3>Nenhum produto encontrado</h3>
        <p>Tente buscar por outro termo ou limpar os filtros de categoria.</p>
        <button type="button" class="btn-secondary" id="reset-filters-btn">Mostrar todos os produtos</button>
      </div>
    `;
    const resetBtn = document.getElementById('reset-filters-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        activeCategory = 'Todos';
        searchQuery = '';
        searchInput.value = '';
        searchClear.classList.remove('visible');
        updateFilterUI();
        renderCatalog();
      });
    }
    return;
  }

  productGrid.innerHTML = items
    .map(
      (product) => `
      <article class="product-card" data-id="${product.id}">
        <div class="product-image-wrap" data-quickview="${product.id}" role="button" tabindex="0" aria-label="Ver detalhes de ${product.name}">
          <img src="${product.image}" alt="${product.name}" class="product-image" />
          ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
        </div>
        <div class="product-body">
          <span class="product-category">${product.category}</span>
          <h3 class="product-title" data-quickview="${product.id}">${product.name}</h3>
          <p class="product-desc">${product.description}</p>
          <div class="product-footer">
            <div class="price-block">
              <span class="product-price">${formatCurrency(product.price)}</span>
              <span class="product-unit">${product.unit}</span>
            </div>
            <button type="button" class="add-btn" data-add="${product.id}" id="add-${product.id}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Adicionar
            </button>
          </div>
        </div>
      </article>
    `
    )
    .join('');
}

function updateFilterUI() {
  filterButtons.forEach((btn) => {
    const isActive = btn.dataset.category === activeCategory;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });
}

function getCartEntries() {
  return Object.entries(cart)
    .map(([id, qty]) => {
      const product = PRODUCTS.find((p) => p.id === id);
      return product && qty > 0 ? { product, qty } : null;
    })
    .filter(Boolean);
}

function updateCartBadge(animate = false) {
  const totalQty = getCartEntries().reduce((sum, entry) => sum + entry.qty, 0);
  cartCountEl.textContent = totalQty;
  if (animate) {
    cartBtn.classList.remove('bump');
    void cartBtn.offsetWidth;
    cartBtn.classList.add('bump');
  }
}

function addToCart(productId, triggerEl) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  cart[productId] = (cart[productId] || 0) + 1;
  saveCart();
  updateCartBadge(true);
  renderCartDrawer();
  showToast(`"${product.name}" adicionado ao carrinho`);

  if (triggerEl && triggerEl.classList.contains('add-btn')) {
    const original = triggerEl.innerHTML;
    triggerEl.classList.add('added');
    triggerEl.innerHTML = '✓ Adicionado';
    setTimeout(() => {
      triggerEl.classList.remove('added');
      triggerEl.innerHTML = original;
    }, 950);
  }
}

function changeCartQty(productId, delta) {
  const next = (cart[productId] || 0) + delta;
  if (next <= 0) {
    delete cart[productId];
  } else {
    cart[productId] = next;
  }
  saveCart();
  updateCartBadge(false);
  renderCartDrawer();
}

function removeFromCart(productId) {
  delete cart[productId];
  saveCart();
  updateCartBadge(false);
  renderCartDrawer();
}

function renderCartDrawer() {
  const entries = getCartEntries();
  if (entries.length === 0) {
    cartBody.innerHTML = `
      <div class="cart-empty">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
        </svg>
        <h3>Seu carrinho está vazio</h3>
        <p>Adicione embalagens, utensílios ou ingredientes para começar seu pedido.</p>
      </div>
    `;
    cartFooter.innerHTML = '';
    return;
  }

  const subtotal = entries.reduce((sum, e) => sum + e.product.price * e.qty, 0);
  const freeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  const shipping = freeShipping ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;
  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;

  cartBody.innerHTML = `
    <div class="cart-items">
      ${entries
        .map(
          ({ product, qty }) => `
        <div class="cart-item">
          <img src="${product.image}" alt="${product.name}" />
          <div class="cart-item-info">
            <div class="cart-item-title">${product.name}</div>
            <div class="cart-item-price">${formatCurrency(product.price * qty)}</div>
            <div class="qty-controls">
              <button type="button" class="qty-btn" data-qty-minus="${product.id}" aria-label="Diminuir quantidade">−</button>
              <span class="qty-value">${qty}</span>
              <button type="button" class="qty-btn" data-qty-plus="${product.id}" aria-label="Aumentar quantidade">+</button>
            </div>
          </div>
          <button type="button" class="remove-item" data-remove="${product.id}" aria-label="Remover ${product.name}">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
              <path d="M10 11v6M14 11v6"/>
            </svg>
          </button>
        </div>
      `
        )
        .join('')}
    </div>
  `;

  cartFooter.innerHTML = `
    <div class="free-shipping-note">
      ${
        freeShipping
          ? 'Parabéns! Você ganhou <strong>frete grátis</strong> neste pedido.'
          : `Faltam <strong>${formatCurrency(remaining)}</strong> para ganhar frete grátis.`
      }
    </div>
    <div class="summary-row">
      <span>Subtotal</span>
      <span>${formatCurrency(subtotal)}</span>
    </div>
    <div class="summary-row">
      <span>Entrega</span>
      <span>${freeShipping ? 'Grátis' : formatCurrency(shipping)}</span>
    </div>
    <div class="summary-row total">
      <span>Total</span>
      <span>${formatCurrency(total)}</span>
    </div>
    <button type="button" class="btn-primary btn-block" id="checkout-btn">Finalizar pedido</button>
  `;

  const checkoutBtn = document.getElementById('checkout-btn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', handleCheckout);
  }
}

function openProductModal(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  productModalContent.innerHTML = `
    <div class="modal-grid">
      <img src="${product.image}" alt="${product.name}" class="modal-image" />
      <div class="modal-body">
        <span class="product-category">${product.category}</span>
        <h2 id="modal-title">${product.name}</h2>
        <p>${product.description}</p>
        <ul class="modal-specs">
          ${product.specs.map((s) => `<li>${s}</li>`).join('')}
        </ul>
        <div class="modal-actions">
          <div class="price-block">
            <span class="product-price">${formatCurrency(product.price)}</span>
            <span class="product-unit">${product.unit}</span>
          </div>
          <button type="button" class="btn-primary" id="modal-add-btn">Adicionar ao carrinho</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('modal-add-btn').addEventListener('click', () => {
    addToCart(product.id);
    closeAllOverlays();
    openCartDrawer();
  });

  productModal.classList.add('open');
  backdrop.classList.add('open');
}

function openCartDrawer() {
  renderCartDrawer();
  cartDrawer.classList.add('open');
  cartDrawer.setAttribute('aria-hidden', 'false');
  backdrop.classList.add('open');
}

function closeAllOverlays() {
  cartDrawer.classList.remove('open');
  cartDrawer.setAttribute('aria-hidden', 'true');
  productModal.classList.remove('open');
  checkoutModal.classList.remove('open');
  backdrop.classList.remove('open');
}

function handleCheckout() {
  const entries = getCartEntries();
  if (entries.length === 0) return;

  const subtotal = entries.reduce((sum, e) => sum + e.product.price * e.qty, 0);
  const total = subtotal >= FREE_SHIPPING_THRESHOLD ? subtotal : subtotal + SHIPPING_FEE;
  const orderCode = 'CC-' + Math.floor(10000 + Math.random() * 90000);

  checkoutSummaryText.textContent = `Pedido ${orderCode} no valor de ${formatCurrency(total)} registrado (simulação). Estamos separando seus itens com capricho.`;

  cart = {};
  saveCart();
  updateCartBadge(false);
  renderCartDrawer();

  cartDrawer.classList.remove('open');
  cartDrawer.setAttribute('aria-hidden', 'true');
  checkoutModal.classList.add('open');
  backdrop.classList.add('open');
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('show');
  }, 2400);
}

// Event Listeners
filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    activeCategory = btn.dataset.category;
    updateFilterUI();
    renderCatalog();
  });
});

searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  searchClear.classList.toggle('visible', searchQuery.length > 0);
  renderCatalog();
});

searchClear.addEventListener('click', () => {
  searchQuery = '';
  searchInput.value = '';
  searchClear.classList.remove('visible');
  searchInput.focus();
  renderCatalog();
});

sortSelect.addEventListener('change', (e) => {
  sortBy = e.target.value;
  renderCatalog();
});

productGrid.addEventListener('click', (e) => {
  const addBtn = e.target.closest('[data-add]');
  if (addBtn) {
    addToCart(addBtn.dataset.add, addBtn);
    return;
  }
  const quickView = e.target.closest('[data-quickview]');
  if (quickView) {
    openProductModal(quickView.dataset.quickview);
  }
});

productGrid.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    const quickView = e.target.closest('[data-quickview]');
    if (quickView) {
      e.preventDefault();
      openProductModal(quickView.dataset.quickview);
    }
  }
});

cartBody.addEventListener('click', (e) => {
  const minus = e.target.closest('[data-qty-minus]');
  if (minus) {
    changeCartQty(minus.dataset.qtyMinus, -1);
    return;
  }
  const plus = e.target.closest('[data-qty-plus]');
  if (plus) {
    changeCartQty(plus.dataset.qtyPlus, 1);
    return;
  }
  const remove = e.target.closest('[data-remove]');
  if (remove) {
    removeFromCart(remove.dataset.remove);
  }
});

cartBtn.addEventListener('click', openCartDrawer);
closeCartBtn.addEventListener('click', closeAllOverlays);
closeProductModalBtn.addEventListener('click', closeAllOverlays);
closeCheckoutModalBtn.addEventListener('click', closeAllOverlays);
backdrop.addEventListener('click', closeAllOverlays);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeAllOverlays();
});

// Init
updateCartBadge(false);
renderCatalog();

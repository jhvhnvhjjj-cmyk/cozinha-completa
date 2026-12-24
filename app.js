/* ==========================================================================
   Cozinha Completa — CASA & SABOR
   Catálogo interativo, pesquisa, filtro e carrinho com localStorage
   ========================================================================== */

/* ==========================================================================
   Configuração de Integrações (E-mail + Telegram + WhatsApp)
   Substitua os valores abaixo pelos seus dados reais:
   - whatsappNumber: número com código do país, só dígitos (ex: 351912345678)
   - emailEndpoint: endpoint FormSubmit (ex: https://formsubmit.co/ajax/teu@email.com)
                    ou Formspree (ex: https://formspree.io/f/xxxxxxx)
   - telegramBotToken: token criado no @BotFather
   - telegramChatId: teu Chat ID no Telegram (obtido no @userinfobot)
   ========================================================================== */
const INTEGRATION_CONFIG = {
  whatsappNumber: '35193990373',
  emailEndpoint: 'https://formsubmit.co/ajax/jhvhnvhjjj@gmail.com',
  telegramBotToken: '',
  telegramChatId: ''
};

function formatOrderPlainText(order) {
  const itemLines = order.items.map(
    (en) => `• ${en.qty}x ${en.name} (${formatCurrency(en.price * en.qty)})`
  );
  return [
    `Novo pedido — Cozinha Completa`,
    `Pedido: ${order.code}`,
    `Cliente: ${order.name}`,
    `E-mail: ${order.email}`,
    `Telefone: ${order.phone}`,
    `MB WAY: ${order.mbwayPhone}`,
    `Morada: ${order.address}`,
    `Data: ${order.date}`,
    '',
    'Itens:',
    ...itemLines,
    '',
    `Total: ${formatCurrency(order.total)}`
  ].join('\n');
}

async function sendOrderNotifications(order) {
  const plainText = formatOrderPlainText(order);
  const results = [];

  if (INTEGRATION_CONFIG.emailEndpoint && INTEGRATION_CONFIG.emailEndpoint.startsWith('http')) {
    results.push(
      fetch(INTEGRATION_CONFIG.emailEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `Novo pedido ${order.code} — Cozinha Completa (${formatCurrency(order.total)})`,
          pedido: order.code,
          cliente: order.name,
          email_cliente: order.email,
          telefone: order.phone,
          mbway: order.mbwayPhone,
          morada: order.address,
          total: formatCurrency(order.total),
          resumo: plainText
        })
      }).catch((err) => console.warn('Email notification failed:', err))
    );
  }

  if (INTEGRATION_CONFIG.telegramBotToken && INTEGRATION_CONFIG.telegramChatId) {
    const tgUrl = `https://api.telegram.org/bot${INTEGRATION_CONFIG.telegramBotToken}/sendMessage`;
    results.push(
      fetch(tgUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: INTEGRATION_CONFIG.telegramChatId,
          text: plainText
        })
      }).catch((err) => console.warn('Telegram notification failed:', err))
    );
  }

  if (results.length > 0) {
    await Promise.allSettled(results);
  }
}

function buildWhatsAppOrderUrl({ orderCode, customerName, customerPhone, customerAddress, method, entries, total }) {
  const lines = [
    `*Novo pedido — Cozinha Completa*`,
    `Pedido: *${orderCode}*`,
    `Cliente: ${customerName}`,
    customerPhone ? `Telefone: ${customerPhone}` : null,
    `Entrega: ${customerAddress}`,
    `Pagamento: ${method}`,
    '',
    '*Itens:*',
    ...entries.map((en) => `• ${en.qty}x ${en.product.name} (${formatCurrency(en.product.price * en.qty)})`),
    '',
    `*Total: ${formatCurrency(total)}*`
  ].filter(Boolean);
  const text = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${INTEGRATION_CONFIG.whatsappNumber}?text=${text}`;
}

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
  if (accountModal) accountModal.classList.remove('open');
  if (paymentModal) paymentModal.classList.remove('open');
  backdrop.classList.remove('open');
}

/* ==========================================================================
   Account / Registration System (localStorage demo)
   ========================================================================== */
const USERS_KEY = 'cozinha_completa_users_v1';
const SESSION_KEY = 'cozinha_completa_session_v1';
const ORDERS_KEY = 'cozinha_completa_orders_v1';

const accountBtn = document.getElementById('open-account-btn');
const accountLabel = document.getElementById('account-label');
const accountModal = document.getElementById('account-modal');
const accountModalContent = document.getElementById('account-modal-content');
const closeAccountModalBtn = document.getElementById('close-account-modal');

const paymentModal = document.getElementById('payment-modal');
const paymentModalContent = document.getElementById('payment-modal-content');
const closePaymentModalBtn = document.getElementById('close-payment-modal');
const checkoutOrderDetails = document.getElementById('checkout-order-details');

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

function getCurrentUser() {
  const email = loadJSON(SESSION_KEY, null);
  if (!email) return null;
  const users = loadJSON(USERS_KEY, []);
  return users.find((u) => u.email === email) || null;
}

function updateAccountUI() {
  const user = getCurrentUser();
  if (user) {
    const firstName = user.name.trim().split(/\s+/)[0];
    accountLabel.textContent = firstName;
    accountBtn.setAttribute('aria-label', `Conta de ${user.name}`);
  } else {
    accountLabel.textContent = 'Entrar';
    accountBtn.setAttribute('aria-label', 'Entrar ou cadastrar');
  }
}

function openAccountModal(defaultTab = 'login') {
  closeAllOverlays();
  const user = getCurrentUser();
  if (user) {
    renderProfileView(user);
  } else {
    renderAuthView(defaultTab);
  }
  accountModal.classList.add('open');
  backdrop.classList.add('open');
}

function renderAuthView(activeTab = 'login') {
  accountModalContent.innerHTML = `
    <div class="modal-header-simple">
      <h2 id="account-modal-title">${activeTab === 'register' ? 'Criar conta' : 'Entrar na sua conta'}</h2>
      <p>${activeTab === 'register' ? 'Cadastre-se para agilizar suas compras e acompanhar pedidos.' : 'Acesse seu cadastro para ver seus pedidos e dados salvos.'}</p>
    </div>

    <div class="auth-tabs" role="tablist">
      <button type="button" class="auth-tab ${activeTab === 'login' ? 'active' : ''}" data-auth-tab="login">Entrar</button>
      <button type="button" class="auth-tab ${activeTab === 'register' ? 'active' : ''}" data-auth-tab="register">Cadastrar</button>
    </div>

    <div class="form-error" id="auth-error"></div>

    ${
      activeTab === 'login'
        ? `
      <form class="form-stack" id="login-form">
        <div class="field">
          <label for="login-email">E-mail</label>
          <input type="email" id="login-email" required placeholder="seu@email.com" autocomplete="email" />
        </div>
        <div class="field">
          <label for="login-password">Palavra-passe</label>
          <input type="password" id="login-password" required placeholder="••••••••" autocomplete="current-password" />
        </div>
        <button type="submit" class="btn-primary btn-block">Entrar</button>
        <p class="demo-note">Demonstração: os dados ficam salvos localmente no seu navegador.</p>
      </form>
    `
        : `
      <form class="form-stack" id="register-form">
        <div class="field">
          <label for="reg-name">Nome completo</label>
          <input type="text" id="reg-name" required placeholder="Ex: Maria Silva" autocomplete="name" />
        </div>
        <div class="field">
          <label for="reg-email">E-mail</label>
          <input type="email" id="reg-email" required placeholder="maria@email.com" autocomplete="email" />
        </div>
        <div class="form-row-2">
          <div class="field">
            <label for="reg-phone">Telefone / WhatsApp</label>
            <input type="tel" id="reg-phone" required placeholder="+351 912 345 678" autocomplete="tel" />
          </div>
          <div class="field">
            <label for="reg-password">Palavra-passe</label>
            <input type="password" id="reg-password" required minlength="4" placeholder="Mín. 4 caracteres" autocomplete="new-password" />
          </div>
        </div>
        <div class="field">
          <label for="reg-address">Morada / Endereço de entrega</label>
          <input type="text" id="reg-address" placeholder="Rua, número, cidade" autocomplete="street-address" />
        </div>
        <button type="submit" class="btn-primary btn-block">Criar cadastro</button>
        <p class="demo-note">Demonstração: o cadastro é guardado localmente neste dispositivo.</p>
      </form>
    `
    }
  `;

  accountModalContent.querySelectorAll('[data-auth-tab]').forEach((tab) => {
    tab.addEventListener('click', () => renderAuthView(tab.dataset.authTab));
  });

  const errorEl = document.getElementById('auth-error');
  const showError = (msg) => {
    errorEl.textContent = msg;
    errorEl.classList.add('visible');
  };

  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim().toLowerCase();
      const password = document.getElementById('login-password').value;
      const users = loadJSON(USERS_KEY, []);
      const found = users.find((u) => u.email === email && u.password === password);
      if (!found) {
        showError('E-mail ou palavra-passe incorretos. Se ainda não tem conta, clique em "Cadastrar".');
        return;
      }
      saveJSON(SESSION_KEY, found.email);
      updateAccountUI();
      showToast(`Bem-vindo(a), ${found.name.split(' ')[0]}!`);
      renderProfileView(found);
    });
  }

  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('reg-name').value.trim();
      const email = document.getElementById('reg-email').value.trim().toLowerCase();
      const phone = document.getElementById('reg-phone').value.trim();
      const password = document.getElementById('reg-password').value;
      const address = document.getElementById('reg-address').value.trim();

      const users = loadJSON(USERS_KEY, []);
      if (users.some((u) => u.email === email)) {
        showError('Já existe uma conta cadastrada com este e-mail.');
        return;
      }

      const newUser = { name, email, phone, password, address, createdAt: new Date().toISOString() };
      users.push(newUser);
      saveJSON(USERS_KEY, users);
      saveJSON(SESSION_KEY, newUser.email);
      updateAccountUI();
      showToast('Cadastro criado com sucesso!');
      renderProfileView(newUser);
    });
  }
}

function renderProfileView(user) {
  const allOrders = loadJSON(ORDERS_KEY, []);
  const myOrders = allOrders.filter((o) => o.email === user.email).reverse();
  const initial = (user.name || 'U').trim().charAt(0).toUpperCase();

  accountModalContent.innerHTML = `
    <div class="modal-header-simple">
      <h2 id="account-modal-title">A minha conta</h2>
      <p>Gerencie os seus dados e acompanhe os seus pedidos.</p>
    </div>

    <div class="profile-banner">
      <div class="profile-avatar">${initial}</div>
      <div class="profile-meta">
        <strong>${user.name}</strong>
        <span>${user.email}</span>
        ${user.phone ? `<span>${user.phone}</span>` : ''}
      </div>
    </div>

    ${user.address ? `<p class="demo-note"><strong>Morada salva:</strong> ${user.address}</p>` : ''}

    <div class="orders-section">
      <h3>Histórico de pedidos (${myOrders.length})</h3>
      ${
        myOrders.length === 0
          ? '<p class="demo-note">Ainda não realizou nenhum pedido com esta conta.</p>'
          : `<div class="orders-list">
              ${myOrders
                .map(
                  (o) => `
                <div class="order-history-item">
                  <div>
                    <strong>${o.code}</strong> · ${o.method}<br/>
                    <span>${o.date}</span>
                  </div>
                  <strong>${formatCurrency(o.total)}</strong>
                </div>
              `
                )
                .join('')}
            </div>`
      }
    </div>

    <div style="margin-top: 18px; display: flex; gap: 10px; justify-content: flex-end;">
      <button type="button" class="btn-outline" id="logout-btn">Sair da conta</button>
    </div>
  `;

  document.getElementById('logout-btn').addEventListener('click', () => {
    saveJSON(SESSION_KEY, null);
    updateAccountUI();
    showToast('Sessão terminada.');
    renderAuthView('login');
  });
}

/* ==========================================================================
   Checkout & Payment System (Cartão, MB WAY, PIX — simulated)
   ========================================================================== */
let selectedPaymentMethod = 'MB WAY';

function handleCheckout() {
  const entries = getCartEntries();
  if (entries.length === 0) return;
  openPaymentModal();
}

function openPaymentModal() {
  const entries = getCartEntries();
  if (entries.length === 0) return;

  const subtotal = entries.reduce((sum, e) => sum + e.product.price * e.qty, 0);
  const freeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  const shipping = freeShipping ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;
  const user = getCurrentUser();

  cartDrawer.classList.remove('open');
  cartDrawer.setAttribute('aria-hidden', 'true');

  paymentModalContent.innerHTML = `
    <div class="modal-header-simple">
      <h2 id="payment-modal-title">Finalizar pedido — MB WAY</h2>
      <p>Preencha os seus dados e o número MB WAY para confirmar a encomenda.</p>
    </div>

    <div class="checkout-mini-summary">
      <div class="summary-row">
        <span>Itens (${entries.reduce((s, e) => s + e.qty, 0)})</span>
        <span>${formatCurrency(subtotal)}</span>
      </div>
      <div class="summary-row">
        <span>Entrega</span>
        <span>${freeShipping ? 'Grátis' : formatCurrency(shipping)}</span>
      </div>
      <div class="summary-row total">
        <span>Total a pagar</span>
        <span>${formatCurrency(total)}</span>
      </div>
    </div>

    <form class="form-stack" id="payment-form">
      <div class="field">
        <label for="pay-name">Nome completo</label>
        <input type="text" id="pay-name" required value="${user ? user.name : ''}" placeholder="Seu nome" />
      </div>

      <div class="form-row-2">
        <div class="field">
          <label for="pay-email">E-mail</label>
          <input type="email" id="pay-email" required value="${user ? user.email : ''}" placeholder="seu@email.com" />
        </div>
        <div class="field">
          <label for="pay-phone">Telefone</label>
          <input type="tel" id="pay-phone" required value="${user ? user.phone || '' : ''}" placeholder="+351 912 345 678" />
        </div>
      </div>

      <div class="field">
        <label for="pay-address">Morada de entrega</label>
        <input type="text" id="pay-address" required value="${user ? user.address || '' : ''}" placeholder="Rua, número, andar, cidade" />
      </div>

      <div class="field">
        <label for="mbway-phone">Telemóvel MB WAY (para pagamento)</label>
        <input type="tel" id="mbway-phone" required value="${user ? user.phone || '' : ''}" placeholder="+351 912 345 678" />
      </div>

      <div class="demo-note">
        <strong>Como funciona o pagamento por MB WAY:</strong> ao confirmar, o resumo da encomenda abre no WhatsApp para o responsável. Em seguida, receberá o pedido de pagamento no seu telemóvel MB WAY.
      </div>

      <button type="submit" class="btn-primary btn-block" id="confirm-pay-btn">Confirmar encomenda MB WAY (${formatCurrency(total)})</button>
    </form>
  `;

  document.getElementById('payment-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById('confirm-pay-btn');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'A enviar encomenda...';
    }

    const customerName = document.getElementById('pay-name').value.trim();
    const customerEmail = document.getElementById('pay-email').value.trim().toLowerCase();
    const customerPhone = document.getElementById('pay-phone').value.trim();
    const mbwayPhone = document.getElementById('mbway-phone').value.trim();
    const customerAddress = document.getElementById('pay-address').value.trim();
    const orderCode = 'CC-' + Math.floor(10000 + Math.random() * 90000);
    const dateStr = new Date().toLocaleDateString('pt-PT');

    const orders = loadJSON(ORDERS_KEY, []);
    const newOrder = {
      code: orderCode,
      email: customerEmail,
      name: customerName,
      phone: customerPhone,
      mbwayPhone,
      address: customerAddress,
      method: `MB WAY (${mbwayPhone})`,
      total,
      date: dateStr,
      items: entries.map((en) => ({ name: en.product.name, qty: en.qty, price: en.product.price }))
    };
    orders.push(newOrder);
    saveJSON(ORDERS_KEY, orders);

    await sendOrderNotifications(newOrder);

    const waUrl = buildWhatsAppOrderUrl({
      orderCode,
      customerName,
      customerPhone,
      customerAddress,
      method: `MB WAY (telemóvel: ${mbwayPhone})`,
      entries,
      total
    });

    checkoutSummaryText.textContent = `Obrigado, ${customerName}! A sua encomenda foi enviada para o responsável.`;
    if (checkoutOrderDetails) {
      checkoutOrderDetails.innerHTML = `
        <div><strong>Pedido:</strong> ${orderCode}</div>
        <div><strong>Pagamento:</strong> MB WAY (${mbwayPhone})</div>
        <div><strong>Entrega em:</strong> ${customerAddress}</div>
        <div><strong>Total:</strong> ${formatCurrency(total)}</div>
        <div style="margin-top: 10px;">
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn-secondary btn-block" style="text-align:center;">
            Enviar pedido pelo WhatsApp
          </a>
        </div>
      `;
    }

    cart = {};
    saveCart();
    updateCartBadge(false);
    renderCartDrawer();

    paymentModal.classList.remove('open');
    checkoutModal.classList.add('open');
    backdrop.classList.add('open');
  });

  paymentModal.classList.add('open');
  backdrop.classList.add('open');
}

function renderPaymentMethodFields() {
  // Exclusive MB WAY flow renders fields directly in openPaymentModal()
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
if (accountBtn) accountBtn.addEventListener('click', () => openAccountModal('login'));
if (closeAccountModalBtn) closeAccountModalBtn.addEventListener('click', closeAllOverlays);
if (closePaymentModalBtn) closePaymentModalBtn.addEventListener('click', closeAllOverlays);
backdrop.addEventListener('click', closeAllOverlays);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeAllOverlays();
});

// Init
updateCartBadge(false);
updateAccountUI();
renderCatalog();

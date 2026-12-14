import { PRODUCTS } from "./products.js";

let activeCategory = "all";
let searchQuery = "";
let sortMode = "featured";
let cart = [];
let currentModalProduct = null;
let currentModalVariant = null;

const productGrid = document.getElementById("product-grid");
const emptyState = document.getElementById("empty-state");
const productCount = document.getElementById("product-count");
const cartBadge = document.getElementById("cart-count-badge").querySelector("span");
const cartSubtotalEl = document.getElementById("cart-subtotal");
const cartItemsList = document.getElementById("cart-items-list");
const toastBanner = document.getElementById("toast-banner");
const toastMessage = document.getElementById("toast-message");
const quickViewModal = document.getElementById("quick-view-modal");
const cartDrawerBackdrop = document.getElementById("cart-drawer-backdrop");
const searchDrawer = document.getElementById("search-drawer");
const searchInput = document.getElementById("search-input");

function loadCartFromStorage() {
  try {
    const raw = localStorage.getItem("nocturne_cart_v1");
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      cart = parsed.filter((item) => item && typeof item.id === "number" && item.qty > 0);
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }
}

function saveCartToStorage() {
  try {
    localStorage.setItem("nocturne_cart_v1", JSON.stringify(cart));
  } catch {
    // Ignore storage quota/access errors
  }
}

function formatPrice(val) {
  return "$" + val.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function showToast(msg) {
  toastMessage.textContent = msg;
  toastBanner.hidden = false;
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    toastBanner.hidden = true;
  }, 2400);
}

function getFilteredProducts() {
  const list = PRODUCTS.filter((p) => {
    const matchCat = activeCategory === "all" || p.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.subtitle.toLowerCase().includes(q) ||
      p.categoryLabel.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  if (sortMode === "price-asc") list.sort((a, b) => a.price - b.price);
  if (sortMode === "price-desc") list.sort((a, b) => b.price - a.price);
  return list;
}

function renderProducts() {
  const items = getFilteredProducts();
  productCount.textContent = `${items.length} ${items.length === 1 ? "artículo" : "artículos"}`;

  if (items.length === 0) {
    productGrid.innerHTML = "";
    emptyState.hidden = false;
    return;
  }
  emptyState.hidden = true;

  productGrid.innerHTML = items
    .map(
      (p) => `
        <article
          data-component-id="card-action"
          data-component-type="card"
          data-component-variant="action"
          class="group flex flex-col justify-between gap-gutter-sm h-full"
        >
          <div class="flex flex-col gap-gutter-sm">
            <button
              type="button"
              data-quick-view="${p.id}"
              class="relative aspect-square w-full rounded-lg bg-surface-card text-on-surface-card overflow-hidden flex items-center justify-center p-gutter-md transition-colors duration-card-lift ease-card-lift group-hover:bg-surface-card-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              aria-label="Ver detalles de ${p.name}"
            >
              ${p.badge ? `<span class="absolute top-gutter-sm left-gutter-sm z-10 rounded-full bg-secondary text-on-secondary px-gutter-sm py-gutter-xs font-label text-label-sm">${p.badge}</span>` : ""}
              <img src="${p.image}" alt="${p.name}" class="w-full h-full object-contain transition-transform duration-card-lift ease-card-lift group-hover:scale-105" />
            </button>

            <header class="flex flex-col gap-gutter-xs pt-gutter-xs">
              <h3 class="font-title text-title-md text-on-surface" data-design-text-token="title-md">${p.name}</h3>
              <p class="font-body text-body-md text-on-surface-muted" data-design-text-token="body-md">${p.subtitle}</p>
            </header>
          </div>

          <footer class="flex items-center justify-between pt-gutter-xs">
            <span class="font-mono text-mono-md text-on-surface tabular-nums" data-design-text-token="mono-md">${formatPrice(p.price)}</span>
            <button
              type="button"
              data-add-cart="${p.id}"
              class="rounded-full bg-surface-container-high text-on-surface-container-high px-gutter-md py-gutter-xs font-label text-label-sm hover:bg-primary hover:text-on-primary transition-colors duration-state-change ease-state-change"
            >
              <span data-design-text-token="label-sm">Agregar</span>
            </button>
          </footer>
        </article>
      `
    )
    .join("");
}

function setCategory(cat) {
  activeCategory = cat;
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    const isSelected = btn.dataset.category === cat;
    btn.setAttribute("aria-selected", String(isSelected));
    btn.classList.toggle("text-on-surface", isSelected);
    btn.classList.toggle("border-primary", isSelected);
    btn.classList.toggle("text-on-surface-muted", !isSelected);
    btn.classList.toggle("border-transparent", !isSelected);
  });
  document.querySelectorAll(".mobile-tab").forEach((btn) => {
    const isSelected = btn.dataset.category === cat;
    btn.classList.toggle("bg-primary", isSelected);
    btn.classList.toggle("text-on-primary", isSelected);
    btn.classList.toggle("bg-surface-container", !isSelected);
    btn.classList.toggle("text-on-surface-muted", !isSelected);
  });
  renderProducts();
}

function openQuickView(id) {
  const p = PRODUCTS.find((item) => item.id === Number(id));
  if (!p) return;
  currentModalProduct = p;
  currentModalVariant = p.variants[0];
  document.getElementById("modal-img").src = p.image;
  document.getElementById("modal-img").alt = p.name;
  document.getElementById("modal-category").textContent = p.categoryLabel;
  document.getElementById("modal-title").textContent = p.name;
  document.getElementById("modal-price").textContent = formatPrice(p.price);
  document.getElementById("modal-desc").textContent = p.description;
  renderModalVariants();
  quickViewModal.hidden = false;
}

function renderModalVariants() {
  const container = document.getElementById("modal-variants");
  container.innerHTML = currentModalProduct.variants
    .map((v) => {
      const active = v === currentModalVariant;
      return `
        <button
          type="button"
          data-select-variant="${v}"
          class="rounded-full px-gutter-md py-gutter-xs font-label text-label-sm border transition-colors duration-state-change ease-state-change ${
            active
              ? "bg-primary text-on-primary border-primary"
              : "bg-surface-container-low text-on-surface border-outline-variant hover:border-primary"
          }"
        >
          ${v}
        </button>
      `;
    })
    .join("");
}

function addToCart(productId, variant) {
  const p = PRODUCTS.find((item) => item.id === Number(productId));
  if (!p) return;
  const chosenVariant = variant || p.variants[0];
  const existing = cart.find((c) => c.id === p.id && c.variant === chosenVariant);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: p.id,
      name: p.name,
      price: p.price,
      image: p.image,
      variant: chosenVariant,
      qty: 1,
    });
  }
  saveCartToStorage();
  renderCart();
  showToast(`${p.name} (${chosenVariant}) añadido`);
}

function renderCart() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  cartBadge.textContent = String(totalItems);
  cartSubtotalEl.textContent = formatPrice(subtotal);
  document.getElementById("btn-checkout").disabled = totalItems === 0;

  if (cart.length === 0) {
    cartItemsList.innerHTML = `
      <div class="py-section text-center flex flex-col items-center gap-gutter-sm">
        <span class="material-symbols-outlined text-display-lg text-on-surface-muted" aria-hidden="true">shopping_bag</span>
        <p class="font-body text-body-md text-on-surface-muted">Tu carrito está vacío por ahora.</p>
      </div>
    `;
    return;
  }

  cartItemsList.innerHTML = cart
    .map(
      (item, idx) => `
        <div class="flex items-center gap-gutter-md rounded-lg bg-surface-container-low border border-outline-variant p-gutter-sm">
          <div class="w-16 h-16 rounded-md bg-surface-card p-gutter-xs shrink-0 flex items-center justify-center">
            <img src="${item.image}" alt="${item.name}" class="w-full h-full object-contain" />
          </div>
          <div class="flex-1 min-w-0">
            <h4 class="font-title text-title-md text-on-surface truncate">${item.name}</h4>
            <p class="font-body text-label-sm text-on-surface-muted">${item.variant} · ${formatPrice(item.price)}</p>
            <div class="flex items-center gap-gutter-sm mt-gutter-xs">
              <button type="button" data-cart-dec="${idx}" aria-label="Reducir cantidad" class="w-6 h-6 rounded-full bg-surface-container-high text-on-surface text-label-sm">-</button>
              <span class="font-mono text-label-sm tabular-nums">${item.qty}</span>
              <button type="button" data-cart-inc="${idx}" aria-label="Aumentar cantidad" class="w-6 h-6 rounded-full bg-surface-container-high text-on-surface text-label-sm">+</button>
            </div>
          </div>
          <button type="button" data-cart-del="${idx}" aria-label="Eliminar producto" class="text-on-surface-muted hover:text-error p-gutter-xs">
            <span class="material-symbols-outlined text-title-md" aria-hidden="true">delete</span>
          </button>
        </div>
      `
    )
    .join("");
}

document.addEventListener("click", (e) => {
  const tabBtn = e.target.closest("[data-category]");
  if (tabBtn) {
    setCategory(tabBtn.dataset.category);
    if (window.scrollY < 300) {
      document.getElementById("destacados").scrollIntoView({ behavior: "smooth" });
    }
    return;
  }

  const jumpBtn = e.target.closest("[data-filter-jump]");
  if (jumpBtn) {
    setCategory(jumpBtn.dataset.filterJump);
    document.getElementById("destacados").scrollIntoView({ behavior: "smooth" });
    return;
  }

  const qvBtn = e.target.closest("[data-quick-view]");
  if (qvBtn) {
    openQuickView(qvBtn.dataset.quickView);
    return;
  }

  const addBtn = e.target.closest("[data-add-cart]");
  if (addBtn) {
    addToCart(addBtn.dataset.addCart);
    return;
  }

  const varBtn = e.target.closest("[data-select-variant]");
  if (varBtn) {
    currentModalVariant = varBtn.dataset.selectVariant;
    renderModalVariants();
    return;
  }

  const incBtn = e.target.closest("[data-cart-inc]");
  if (incBtn) {
    cart[Number(incBtn.dataset.cartInc)].qty += 1;
    saveCartToStorage();
    renderCart();
    return;
  }

  const decBtn = e.target.closest("[data-cart-dec]");
  if (decBtn) {
    const i = Number(decBtn.dataset.cartDec);
    if (cart[i].qty > 1) cart[i].qty -= 1;
    else cart.splice(i, 1);
    saveCartToStorage();
    renderCart();
    return;
  }

  const delBtn = e.target.closest("[data-cart-del]");
  if (delBtn) {
    cart.splice(Number(delBtn.dataset.cartDel), 1);
    saveCartToStorage();
    renderCart();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    quickViewModal.hidden = true;
    cartDrawerBackdrop.hidden = true;
    searchDrawer.hidden = true;
  }
});

document.getElementById("modal-add-btn").addEventListener("click", () => {
  if (currentModalProduct) {
    addToCart(currentModalProduct.id, currentModalVariant);
    quickViewModal.hidden = true;
  }
});

document.getElementById("btn-close-modal").addEventListener("click", () => {
  quickViewModal.hidden = true;
});

quickViewModal.addEventListener("click", (e) => {
  if (e.target.id === "quick-view-modal") {
    quickViewModal.hidden = true;
  }
});

document.getElementById("btn-cart-open").addEventListener("click", () => {
  cartDrawerBackdrop.hidden = false;
});

document.getElementById("btn-cart-close").addEventListener("click", () => {
  cartDrawerBackdrop.hidden = true;
});

cartDrawerBackdrop.addEventListener("click", (e) => {
  if (e.target.id === "cart-drawer-backdrop") {
    cartDrawerBackdrop.hidden = true;
  }
});

document.getElementById("btn-checkout").addEventListener("click", () => {
  cart = [];
  saveCartToStorage();
  renderCart();
  cartDrawerBackdrop.hidden = true;
  showToast("Pedido confirmado · Gracias por tu compra");
});

document.getElementById("btn-search-toggle").addEventListener("click", () => {
  searchDrawer.hidden = !searchDrawer.hidden;
  if (!searchDrawer.hidden) searchInput.focus();
});

document.getElementById("btn-search-close").addEventListener("click", () => {
  searchDrawer.hidden = true;
  searchQuery = "";
  searchInput.value = "";
  renderProducts();
});

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderProducts();
});

document.getElementById("sort-select").addEventListener("change", (e) => {
  sortMode = e.target.value;
  renderProducts();
});

document.getElementById("btn-reset-filters").addEventListener("click", () => {
  searchQuery = "";
  searchInput.value = "";
  setCategory("all");
});

document.getElementById("newsletter-form").addEventListener("submit", (e) => {
  e.preventDefault();
  e.target.reset();
  showToast("Suscripción confirmada para próximos drops");
});

loadCartFromStorage();
renderProducts();
renderCart();

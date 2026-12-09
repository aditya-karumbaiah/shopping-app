const productGrid = document.querySelector("#product-grid");
const categoryNav = document.querySelector("#category-nav");
const filterList = document.querySelector("#filter-list");
const resultCount = document.querySelector("#result-count");
const catalogError = document.querySelector("#catalog-error");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const bagCountLabel = document.querySelector("#bag-count-label");
const cartSubtotal = document.querySelector("#cart-subtotal");
const cartSummary = document.querySelector("#cart-summary");
const checkoutButton = document.querySelector("#checkout-button");
const searchInput = document.querySelector("#search-input");
const sortSelect = document.querySelector("#sort-select");
const cartJump = document.querySelector("#cart-jump");

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const storageKey = "form-field-cart-v1";
let products = [];
let selectedCategory = "All";
let cart = loadCart();

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
    return Object.fromEntries(
      Object.entries(saved).filter(([id, quantity]) => typeof id === "string" && Number.isInteger(quantity) && quantity > 0)
    );
  } catch {
    return {};
  }
}

function saveCart() {
  localStorage.setItem(storageKey, JSON.stringify(cart));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function renderCategories() {
  const categories = ["All", ...new Set(products.map((product) => product.category))];
  const links = categories.map((category) => {
    const target = category === "All" ? "shop" : "shop";
    return `<a href="#${target}" data-category-link="${escapeHtml(category)}">${escapeHtml(category === "All" ? "Shop all" : category)}</a>`;
  }).join("");
  const filters = categories.map((category) => `
    <button class="filter-button" type="button" data-category="${escapeHtml(category)}" aria-pressed="${category === selectedCategory}">
      ${escapeHtml(category === "All" ? "Everything" : category)}
    </button>
  `).join("");

  categoryNav.innerHTML = links;
  filterList.innerHTML = filters;
}

function visibleProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const result = products.filter((product) => {
    const matchesCategory = selectedCategory === "All" || product.category === selectedCategory;
    const matchesQuery = `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  if (sortSelect.value === "price-low") result.sort((first, second) => first.price - second.price);
  if (sortSelect.value === "price-high") result.sort((first, second) => second.price - first.price);
  return result;
}

function renderProducts() {
  const visible = visibleProducts();
  resultCount.textContent = `${visible.length} ${visible.length === 1 ? "find" : "finds"}`;

  if (visible.length === 0) {
    productGrid.innerHTML = '<p class="empty-results">Nothing in this little corner yet. Try another search.</p>';
    return;
  }

  productGrid.innerHTML = visible.map((product, index) => `
    <article class="product-card" style="--card-index:${index}">
      <div class="product-image-wrap">
        <img class="product-image" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy">
        <span class="product-category">${escapeHtml(product.category)}</span>
      </div>
      <div class="product-info">
        <div class="product-title-row">
          <h3>${escapeHtml(product.name)}</h3>
          <span class="product-price">${currency.format(product.price)}</span>
        </div>
        <p class="product-description">${escapeHtml(product.description)}</p>
        <button class="add-button" type="button" data-add="${escapeHtml(product.id)}" aria-label="Add ${escapeHtml(product.name)} to bag">
          <span>Add to bag</span><span aria-hidden="true">+</span>
        </button>
      </div>
    </article>
  `).join("");
}

function renderCart() {
  const entries = Object.entries(cart)
    .map(([id, quantity]) => ({ product: products.find((item) => item.id === id), quantity }))
    .filter((entry) => entry.product);
  const itemCount = entries.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotal = entries.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);

  cartCount.textContent = String(itemCount);
  bagCountLabel.textContent = `(${itemCount})`;
  cartSummary.hidden = entries.length === 0;
  checkoutButton.disabled = entries.length === 0;
  checkoutButton.firstChild.textContent = entries.length === 0 ? "Just browsing" : "Continue browsing";
  cartSubtotal.textContent = currency.format(subtotal);

  if (entries.length === 0) {
    cartItems.innerHTML = `
      <div class="empty-cart">
        <span class="empty-icon" aria-hidden="true">&#8599;</span>
        <p>Your bag is taking a little breather.</p>
        <span>Add something good to get started.</span>
      </div>
    `;
    return;
  }

  cartItems.innerHTML = entries.map(({ product, quantity }) => `
    <article class="cart-line">
      <img class="cart-thumb" src="${escapeHtml(product.image)}" alt="" loading="lazy">
      <div class="cart-line-info">
        <div class="cart-line-heading">
          <span class="cart-line-name">${escapeHtml(product.name)}</span>
          <span class="cart-line-price">${currency.format(product.price * quantity)}</span>
        </div>
        <div class="cart-line-bottom">
          <div class="quantity-control" aria-label="Quantity for ${escapeHtml(product.name)}">
            <button type="button" data-quantity="${escapeHtml(product.id)}" data-change="-1" aria-label="Decrease quantity">&minus;</button>
            <span>${quantity}</span>
            <button type="button" data-quantity="${escapeHtml(product.id)}" data-change="1" aria-label="Increase quantity">+</button>
          </div>
          <button class="cart-remove" type="button" data-remove="${escapeHtml(product.id)}">Remove</button>
        </div>
      </div>
    </article>
  `).join("");
}

function updateCart() {
  saveCart();
  renderCart();
}

filterList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  selectedCategory = button.dataset.category;
  filterList.querySelectorAll("[data-category]").forEach((item) => {
    item.setAttribute("aria-pressed", String(item === button));
  });
  renderProducts();
});

categoryNav.addEventListener("click", (event) => {
  const link = event.target.closest("[data-category-link]");
  if (!link) return;
  event.preventDefault();
  selectedCategory = link.dataset.categoryLink;
  filterList.querySelectorAll("[data-category]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.category === selectedCategory));
  });
  renderProducts();
  document.querySelector("#shop").scrollIntoView({ behavior: "smooth" });
});

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const id = button.dataset.add;
  cart[id] = (cart[id] || 0) + 1;
  updateCart();
});

cartItems.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) {
    delete cart[removeButton.dataset.remove];
    updateCart();
    return;
  }

  const quantityButton = event.target.closest("[data-quantity]");
  if (!quantityButton) return;
  const id = quantityButton.dataset.quantity;
  cart[id] = (cart[id] || 0) + Number(quantityButton.dataset.change);
  if (cart[id] <= 0) delete cart[id];
  updateCart();
});

searchInput.addEventListener("input", renderProducts);
sortSelect.addEventListener("change", renderProducts);
cartJump.addEventListener("click", () => document.querySelector("#cart-panel").scrollIntoView({ behavior: "smooth", block: "center" }));
checkoutButton.addEventListener("click", () => document.querySelector("#shop").scrollIntoView({ behavior: "smooth" }));

async function startStore() {
  try {
    const response = await fetch("/api/products");
    if (!response.ok) throw new Error(`Catalog request failed (${response.status})`);
    products = await response.json();
    renderCategories();
    renderProducts();
    renderCart();
  } catch (error) {
    productGrid.innerHTML = "";
    catalogError.hidden = false;
    catalogError.textContent = "The catalog couldn't load. Check that the backend service is running, then refresh.";
    resultCount.textContent = "";
    console.error(error);
  }
}

startStore();
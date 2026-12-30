const API_BASE = "http://127.0.0.1:8000";

const state = {
  products: [],
  cart: JSON.parse(localStorage.getItem("nova-cart") || "{}")
};

const elements = {
  grid: document.querySelector("#productGrid"),
  loading: document.querySelector("#loading"),
  error: document.querySelector("#error"),
  search: document.querySelector("#searchInput"),
  category: document.querySelector("#categoryFilter"),
  cartDrawer: document.querySelector("#cartDrawer"),
  cartItems: document.querySelector("#cartItems"),
  cartCount: document.querySelector("#cartCount"),
  cartTotal: document.querySelector("#cartTotal"),
  overlay: document.querySelector("#overlay"),
  assistant: document.querySelector("#assistantPanel"),
  chatMessages: document.querySelector("#chatMessages")
};

function setLoading(isLoading) {
  elements.loading.hidden = !isLoading;
}

function showError(message) {
  elements.error.textContent = message;
  elements.error.hidden = false;
}

function clearError() {
  elements.error.hidden = true;
  elements.error.textContent = "";
}

async function apiGet(path) {
  const response = await fetch(`${API_BASE}${path}`);
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}

async function loadCatalog() {
  setLoading(true);
  clearError();
  try {
    const [products, categories] = await Promise.all([
      apiGet("/api/products"),
      apiGet("/api/categories")
    ]);
    state.products = products;
    categories.forEach(category => {
      const option = document.createElement("option");
      option.value = category;
      option.textContent = category;
      elements.category.appendChild(option);
    });
    renderProducts(products);
  } catch (error) {
    showError("Unable to load products. Please make sure the API is running.");
  } finally {
    setLoading(false);
  }
}

function renderProducts(products) {
  elements.grid.innerHTML = "";
  if (!products.length) {
    elements.grid.innerHTML = '<p>No products match your search.</p>';
    return;
  }
  products.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">
      <div class="product-info">
        <span class="category">${escapeHtml(product.category)}</span>
        <h3>${escapeHtml(product.name)}</h3>
        <p>${escapeHtml(product.description)}</p>
        <div class="card-row">
          <span class="price">$${product.price.toFixed(2)}</span>
          <button class="add-button" type="button" data-id="${product.id}" ${product.stock === 0 ? "disabled" : ""}>
            ${product.stock === 0 ? "Out of stock" : "Add"}
          </button>
        </div>
      </div>`;
    elements.grid.appendChild(card);
  });
}

function escapeHtml(value) {
  const node = document.createElement("div");
  node.textContent = String(value);
  return node.innerHTML;
}

function filterProducts() {
  const term = elements.search.value.trim().toLower();
  const category = elements.category.value;
  const filtered = state.products.filter(product =>
    (!category || product.category === category) &&
    (!term || `${product.name} ${product.description}`.toLower().includes(term))
  );
  renderProducts(filtered);
}

function saveCart() {
  localStorage.setItem("nova-cart", JSON.stringify(state.cart));
  renderCart();
}

function addToCart(id) {
  const product = state.products.find(item => item.id === id);
  if (!product) return;
  state.cart[id] = Math.min((state.cart[id] || 0) + 1, product.stock);
  saveCart();
}

function changeQuantity(id, amount) {
  const product = state.products.find(item => item.id === id);
  if (!product) return;
  state.cart[id] = Math.min((state.cart[id] || 0) + amount, product.stock);
  if (state.cart[id] <= 0) delete state.cart[id];
  saveCart();
}

function removeFromCart(id) {
  delete state.cart[id];
  saveCart();
}

function renderCart() {
  const entries = Object.entries(state.cart);
  let total = 0;
  let count = 0;
  elements.cartItems.innerHTML = "";

  if (!entries.length) {
    elements.cartItems.innerHTML = '<div class="empty-cart">Your cart is empty.</div>';
  } else {
    entries.forEach(([id, quantity]) => {
      const product = state.products.find(item => item.id === Number(id));
      if (!product) return;
      count += quantity;
      total += product.price * quantity;
      const item = document.createElement("div");
      item.className = "cart-item";
      item.innerHTML = `
        <img src="${escapeHtml(product.image)}" alt="">
        <div>
          <h4>${escapeHtml(product.name)}</h4>
          <span>$${product.price.toFixed(2)}</span>
          <div class="quantity">
            <button type="button" data-action="decrease" data-id="${product.id}" aria-label="Decrease quantity">-</button>
            <span>${quantity}</span>
            <button type="button" data-action="increase" data-id="${product.id}" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <button class="remove-button" type="button" data-action="remove" data-id="${product.id}">Remove</button>`;
      elements.cartItems.appendChild(item);
    });
  }
  elements.cartCount.textContent = count;
  elements.cartTotal.textContent = `$${total.toFixed(2)}`;
}

function openCart(open) {
  elements.cartDrawer.classList.toggle("open", open);
  elements.cartDrawer.setAttribute("aria-hidden", String(!open));
  elements.overlay.hidden = !open;
}

function openAssistant(open) {
  elements.assistant.classList.toggle("open", open);
  elements.assistant.setAttribute("aria-hidden", String(!open));
  if (open) document.querySelector("#chatInput").focus();
}

elements.grid.addEventListener("click", event => {
  const button = event.target.closest(".add-button");
  if (button) addToCart(Number(button.dataset.id));
});
elements.search.addEventListener("input", filterProducts);
elements.category.addEventListener("change", filterProducts);
document.querySelector("#cartButton").addEventListener("click", () => openCart(true));
document.querySelector("#closeCart").addEventListener("click", () => openCart(false));
elements.overlay.addEventListener("click", () => openCart(false));
elements.cartItems.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = Number(button.dataset.id);
  if (button.dataset.action === "increase") changeQuantity(id, 1);
  if (button.dataset.action === "decrease") changeQuantity(id, -1);
  if (button.dataset.action === "remove") removeFromCart(id);
});

document.querySelector("#assistantButton").addEventListener("click", () => openAssistant(!elements.assistant.classList.contains("open")));
document.querySelector("#closeAssistant").addEventListener("click", () => openAssistant(false));
document.querySelector("#chatForm").addEventListener("submit", async event => {
  event.preventDefault();
  const input = document.querySelector("#chatInput");
  const message = input.value.trim();
  if (!message) return;

  appendMessage(message, "user");
  input.value = "";
  const loading = appendMessage("Thinking...", "assistant");
  try {
    const response = await fetch(`${API_BASE}/api/ai/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "AI request failed.");
    loading.textContent = data.response;
  } catch (error) {
    loading.textContent = error.message || "The assistant is unavailable. Please try again.";
  }
});

function appendMessage(text, role) {
  const message = document.createElement("div");
  message.className = `message ${role}-message`;
  message.textContent = text;
  elements.chatMessages.appendChild(message);
  elements.chatMessages.scrollTop = elements.chatMessages.scrollHeight;
  return message;
}

loadCatalog();
renderCart();

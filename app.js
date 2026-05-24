const MENU = [
  { id: 1, name: "Эспрессо", desc: "Классический, насыщенный", price: 180, category: "coffee", emoji: "☕" },
  { id: 2, name: "Американо", desc: "Эспрессо + горячая вода", price: 200, category: "coffee", emoji: "☕" },
  { id: 3, name: "Капучино", desc: "Эспрессо, молоко, пенка", price: 280, category: "coffee", emoji: "🥛" },
  { id: 4, name: "Латте", desc: "Нежный, с молочной пеной", price: 300, category: "coffee", emoji: "🥛" },
  { id: 5, name: "Флэт уайт", desc: "Двойной эспрессо, микропена", price: 320, category: "coffee", emoji: "☕" },
  { id: 6, name: "Раф ваниль", desc: "Сливки и ванильный сироп", price: 350, category: "coffee", emoji: "✨" },
  { id: 7, name: "V60", desc: "Фильтр, фруктовые ноты", price: 380, category: "coffee", emoji: "🫖" },
  { id: 8, name: "Какао", desc: "Бельгийский шоколад", price: 290, category: "other", emoji: "🍫" },
  { id: 9, name: "Матча латте", desc: "Японский зелёный чай", price: 340, category: "other", emoji: "🍵" },
  { id: 10, name: "Свежий сок", desc: "Апельсин / яблоко", price: 260, category: "other", emoji: "🍊" },
  { id: 11, name: "Круассан", desc: "Сливочное тесто", price: 190, category: "food", emoji: "🥐" },
  { id: 12, name: "Чизкейк", desc: "Классический Нью-Йорк", price: 320, category: "food", emoji: "🍰" },
  { id: 13, name: "Брауни", desc: "С орехами пекан", price: 240, category: "food", emoji: "🍫" },
  { id: 14, name: "Сэндвич", desc: "Индейка, сыр, руккола", price: 390, category: "food", emoji: "🥪" },
];

const CATEGORIES = [
  { id: "all", label: "Всё" },
  { id: "coffee", label: "Кофе" },
  { id: "food", label: "Еда" },
  { id: "other", label: "Напитки" },
];

const CART_KEY = "might-coffee-cart";

let activeCategory = "all";
let cart = loadCart();

const $ = (sel) => document.querySelector(sel);

const menuGrid = $("#menuGrid");
const filtersEl = $("#filters");
const cartCount = $("#cartCount");
const cartTotal = $("#cartTotal");
const cartItems = $("#cartItems");
const cartPanel = $("#cartPanel");
const checkoutBtn = $("#checkoutBtn");
const checkoutModal = $("#checkoutModal");
const modalTotal = $("#modalTotal");
const toast = $("#toast");

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function formatPrice(n) {
  return `${n.toLocaleString("ru-RU")} ₽`;
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function getCartTotal() {
  return cart.reduce((sum, item) => {
    const product = MENU.find((p) => p.id === item.id);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove("is-visible"), 2800);
}

function renderFilters() {
  filtersEl.innerHTML = CATEGORIES.map(
    (cat) =>
      `<button type="button" class="filter-btn${activeCategory === cat.id ? " is-active" : ""}" data-category="${cat.id}" role="tab" aria-selected="${activeCategory === cat.id}">${cat.label}</button>`
  ).join("");

  filtersEl.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.category;
      renderFilters();
      renderMenu();
    });
  });
}

function renderMenu() {
  const items =
    activeCategory === "all" ? MENU : MENU.filter((p) => p.category === activeCategory);

  const catLabels = { coffee: "Кофе", food: "Еда", other: "Напитки" };

  menuGrid.innerHTML = items
    .map(
      (p) => `
    <article class="card" data-id="${p.id}">
      <div class="card__visual" aria-hidden="true">${p.emoji}</div>
      <div class="card__body">
        <p class="card__cat">${catLabels[p.category] || ""}</p>
        <h3 class="card__name">${p.name}</h3>
        <p class="card__desc">${p.desc}</p>
        <div class="card__foot">
          <span class="card__price">${formatPrice(p.price)}</span>
          <button type="button" class="card__add" data-add="${p.id}">В корзину</button>
        </div>
      </div>
    </article>`
    )
    .join("");

  menuGrid.querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", () => addToCart(Number(btn.dataset.add)));
  });
}

function addToCart(productId) {
  const product = MENU.find((p) => p.id === productId);
  if (!product) return;

  const existing = cart.find((i) => i.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: productId, qty: 1 });
  }

  saveCart();
  updateCartUI();
  showToast(`${product.name} добавлен в корзину`);
}

function changeQty(productId, delta) {
  const item = cart.find((i) => i.id === productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((i) => i.id !== productId);
  }

  saveCart();
  updateCartUI();
}

function removeFromCart(productId) {
  cart = cart.filter((i) => i.id !== productId);
  saveCart();
  updateCartUI();
}

function clearCart() {
  cart = [];
  saveCart();
  updateCartUI();
}

function updateCartUI() {
  const count = getCartCount();
  const total = getCartTotal();

  cartCount.textContent = count;
  cartCount.style.display = count > 0 ? "" : "none";
  cartTotal.textContent = formatPrice(total);
  modalTotal.textContent = formatPrice(total);
  checkoutBtn.disabled = count === 0;

  if (count === 0) {
    cartItems.innerHTML = `<p class="cart-empty">Корзина пуста.<br>Добавьте что-нибудь из меню ☕</p>`;
    return;
  }

  cartItems.innerHTML = cart
    .map((item) => {
      const product = MENU.find((p) => p.id === item.id);
      if (!product) return "";
      const lineTotal = product.price * item.qty;
      return `
      <div class="cart-item" data-id="${product.id}">
        <span class="cart-item__emoji">${product.emoji}</span>
        <div class="cart-item__info">
          <p class="cart-item__name">${product.name}</p>
          <p class="cart-item__price">${formatPrice(product.price)} × ${item.qty} = ${formatPrice(lineTotal)}</p>
          <div class="cart-item__qty">
            <button type="button" data-minus="${product.id}" aria-label="Уменьшить">−</button>
            <span>${item.qty}</span>
            <button type="button" data-plus="${product.id}" aria-label="Увеличить">+</button>
          </div>
        </div>
        <button type="button" class="cart-item__remove" data-remove="${product.id}" aria-label="Удалить">×</button>
      </div>`;
    })
    .join("");

  cartItems.querySelectorAll("[data-minus]").forEach((btn) => {
    btn.addEventListener("click", () => changeQty(Number(btn.dataset.minus), -1));
  });
  cartItems.querySelectorAll("[data-plus]").forEach((btn) => {
    btn.addEventListener("click", () => changeQty(Number(btn.dataset.plus), 1));
  });
  cartItems.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.addEventListener("click", () => removeFromCart(Number(btn.dataset.remove)));
  });
}

function openCart() {
  cartPanel.classList.add("is-open");
  cartPanel.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartPanel.classList.remove("is-open");
  cartPanel.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

$("#cartToggle").addEventListener("click", openCart);
$("#cartClose").addEventListener("click", closeCart);
$("#cartOverlay").addEventListener("click", closeCart);
$("#clearCartBtn").addEventListener("click", () => {
  clearCart();
  showToast("Корзина очищена");
});

$("#checkoutBtn").addEventListener("click", () => {
  if (getCartCount() === 0) return;
  closeCart();
  checkoutModal.showModal();
});

$("#modalClose").addEventListener("click", () => checkoutModal.close());

$("#checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const name = fd.get("name");
  checkoutModal.close();
  clearCart();
  closeCart();
  e.target.reset();
  showToast(`Спасибо, ${name}! Заказ принят — ждём вас через 15–20 мин`);
});

$("#subscribeForm").addEventListener("submit", (e) => {
  e.preventDefault();
  showToast("Вы подписаны на акции Might Coffee");
  e.target.reset();
});

const burger = $("#burger");
const nav = $(".nav");

burger.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  burger.classList.toggle("is-open", open);
  burger.setAttribute("aria-expanded", String(open));
});

document.querySelectorAll(".nav__link").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    burger.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && cartPanel.classList.contains("is-open")) {
    closeCart();
  }
});

renderFilters();
renderMenu();
updateCartUI();

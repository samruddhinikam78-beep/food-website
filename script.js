import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createIcons, ArrowDownRight, ArrowUpRight, Facebook, Instagram, Menu, Minus, Plus, ShoppingBag, X } from "lucide";

gsap.registerPlugin(ScrollTrigger);

const iconSet = { ArrowDownRight, ArrowUpRight, Facebook, Instagram, Menu, Minus, Plus, ShoppingBag, X };
const foods = [
  {
    id: 1, name: "The Bliss Burger", category: "Burgers", price: 16, badge: "THE HOUSE FAVOURITE",
    description: "Double smash patty, aged cheddar, house sauce, potato bun.",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&h=620&fit=crop"
  },
  {
    id: 2, name: "Hot Honey Chicken", category: "Burgers", price: 15, badge: "A LITTLE KICK",
    description: "Buttermilk-crisp chicken, hot honey, pickles, cool slaw.",
    image: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=800&h=620&fit=crop"
  },
  {
    id: 3, name: "Truffle Parmesan Fries", category: "Sides", price: 8, badge: "CAN'T SHARE",
    description: "Golden shoestrings, parmesan, truffle, fresh herbs.",
    image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=800&h=620&fit=crop"
  },
  {
    id: 4, name: "Crispy Chicken Bites", category: "Sides", price: 11, badge: "",
    description: "Hand-breaded, crunchy outside, juicy inside. Pick a dip.",
    image: "https://images.unsplash.com/photo-1562967914-608f82629710?w=800&h=620&fit=crop"
  },
  {
    id: 5, name: "Strawberry Cloud Shake", category: "Drinks", price: 7, badge: "SWEET THING",
    description: "Real strawberries, vanilla bean, whipped cream.",
    image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=800&h=620&fit=crop"
  },
  {
    id: 6, name: "Golden Hour Lemonade", category: "Drinks", price: 5, badge: "",
    description: "Fresh-squeezed lemon, a hint of ginger, lots of ice.",
    image: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800&h=620&fit=crop"
  }
];

const menuGrid = document.querySelector("#menuGrid");
const cartPanel = document.querySelector("#cartPanel");
const cartBackdrop = document.querySelector("#cartBackdrop");
const cartItems = document.querySelector("#cartItems");
const checkoutButton = document.querySelector("#checkoutButton");
const cart = new Map();
let activeCategory = "All";
let toastTimeout;

function refreshIcons() {
  createIcons({ icons: iconSet, attrs: { "stroke-width": 1.7 } });
}

function renderMenu() {
  const visibleFoods = activeCategory === "All"
    ? foods
    : foods.filter((food) => food.category === activeCategory);

  menuGrid.innerHTML = visibleFoods.map((food) => `
    <article class="food-card">
      <div class="food-card-image">
        <img src="${food.image}" alt="${food.name}" loading="lazy">
        ${food.badge ? `<span class="food-badge">${food.badge}</span>` : ""}
      </div>
      <div class="food-card-info">
        <div class="food-card-heading"><h3>${food.name}</h3><span class="food-price">$${food.price.toFixed(2)}</span></div>
        <p>${food.description}</p>
        <div class="food-card-bottom"><span class="food-category">${food.category}</span><button type="button" class="add-button" data-add="${food.id}" aria-label="Add ${food.name} to your bag"><i data-lucide="plus"></i> Add to bag</button></div>
      </div>
    </article>
  `).join("");
  document.querySelector("#menuCount").textContent = `${String(visibleFoods.length).padStart(2, "0")} ${visibleFoods.length === 1 ? "DISH" : "DISHES"}`;
  refreshIcons();
}

function getCartCount() {
  return [...cart.values()].reduce((count, item) => count + item.quantity, 0);
}

function renderCart() {
  const items = [...cart.values()];
  const count = getCartCount();
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  document.querySelector("#cartCount").textContent = count;
  document.querySelector("#cartItemCount").textContent = `(${count})`;
  document.querySelector("#cartTotal").textContent = `$${total.toFixed(2)}`;
  checkoutButton.disabled = items.length === 0;

  cartItems.innerHTML = items.length
    ? items.map((item) => `
      <div class="cart-item">
        <img src="${item.image}" alt="">
        <div class="cart-item-copy"><strong>${item.name}</strong><span>$${(item.price * item.quantity).toFixed(2)}</span></div>
        <div class="quantity-control" aria-label="${item.name} quantity">
          <button type="button" data-quantity="${item.id}" data-change="-1" aria-label="Remove one ${item.name}"><i data-lucide="minus"></i></button>
          <span>${item.quantity}</span>
          <button type="button" data-quantity="${item.id}" data-change="1" aria-label="Add one ${item.name}"><i data-lucide="plus"></i></button>
        </div>
      </div>
    `).join("")
    : `<div class="empty-cart"><i data-lucide="shopping-bag"></i><strong>Your bag's taking a breather.</strong><p>Find something good on the menu.</p></div>`;

  refreshIcons();
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("visible"), 2400);
}

function setCartOpen(isOpen) {
  cartPanel.classList.toggle("open", isOpen);
  cartBackdrop.classList.toggle("visible", isOpen);
  document.body.classList.toggle("cart-open", isOpen);
  cartPanel.setAttribute("aria-hidden", String(!isOpen));
  if (isOpen) cartPanel.querySelector(".cart-close").focus();
}

document.querySelectorAll("[data-category]").forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    document.querySelectorAll("[data-category]").forEach((chip) => {
      const selected = chip === button;
      chip.classList.toggle("active", selected);
      chip.setAttribute("aria-pressed", String(selected));
    });
    renderMenu();
  });
});

menuGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const food = foods.find((item) => item.id === Number(button.dataset.add));
  if (!food) return;
  const existing = cart.get(food.id);
  cart.set(food.id, { ...food, quantity: (existing?.quantity ?? 0) + 1 });
  renderCart();
  showToast(`${food.name} added to your bag`);
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-quantity]");
  if (!button) return;
  const id = Number(button.dataset.quantity);
  const item = cart.get(id);
  if (!item) return;
  const quantity = item.quantity + Number(button.dataset.change);
  if (quantity <= 0) cart.delete(id);
  else cart.set(id, { ...item, quantity });
  renderCart();
});

document.querySelectorAll("[data-open-cart]").forEach((button) => {
  button.addEventListener("click", () => setCartOpen(true));
});
document.querySelector(".cart-close").addEventListener("click", () => setCartOpen(false));
cartBackdrop.addEventListener("click", () => setCartOpen(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartPanel.classList.contains("open")) setCartOpen(false);
});

checkoutButton.addEventListener("click", () => {
  if (!cart.size) return;
  cart.clear();
  renderCart();
  setCartOpen(false);
  showToast("Demo order placed. Thanks for choosing Bite & Bliss!");
});

const navToggle = document.querySelector(".mobile-menu-toggle");
const primaryNav = document.querySelector("#primary-nav");
navToggle.addEventListener("click", () => {
  const isOpen = primaryNav.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});
primaryNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    primaryNav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open navigation");
  }
});

const bookingDate = document.querySelector("#bookingDate");
const localToday = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
bookingDate.min = localToday;
document.querySelector("#reservationForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const message = document.querySelector("#reservationMessage");
  message.textContent = `Thanks, ${data.get("name")} — your table request for ${data.get("date")} at ${data.get("time")} is noted. We'll be in touch to confirm.`;
  form.reset();
  bookingDate.min = localToday;
});

document.querySelector("#currentYear").textContent = new Date().getFullYear();
window.addEventListener("scroll", () => {
  document.querySelector(".site-header").classList.toggle("scrolled", window.scrollY > 24);
}, { passive: true });

function animatePage() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.from(".hero-copy > *", { y: 22, autoAlpha: 0, duration: .8, stagger: .1, ease: "power2.out", delay: .12 });
  gsap.from(".hero-art", { scale: .92, autoAlpha: 0, duration: 1.1, ease: "power2.out", delay: .2 });
  gsap.utils.toArray(".reveal").forEach((element) => {
    gsap.fromTo(element, { y: 25, autoAlpha: 0 }, {
      y: 0,
      autoAlpha: 1,
      duration: .75,
      ease: "power2.out",
      scrollTrigger: { trigger: element, start: "top 88%", once: true }
    });
  });
  gsap.from(".food-card", {
    y: 20,
    autoAlpha: 0,
    duration: .55,
    stagger: .08,
    ease: "power2.out",
    scrollTrigger: { trigger: ".menu-grid", start: "top 85%", once: true }
  });
}

async function createBurgerScene() {
  const container = document.querySelector("#burger3d");
  const testCanvas = document.createElement("canvas");
  if (!container || !window.WebGLRenderingContext || !testCanvas.getContext("webgl2")) return;

  const THREE = await import("three");
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 100);
  camera.position.set(0, .1, 7.7);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  container.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffe6c6, 1.8));
  const keyLight = new THREE.PointLight(0xffa34f, 85, 16);
  keyLight.position.set(3.2, 4.5, 5);
  scene.add(keyLight);
  const fillLight = new THREE.PointLight(0xffe4bd, 48, 13);
  fillLight.position.set(-4, 1, 2);
  scene.add(fillLight);
  const rimLight = new THREE.PointLight(0x9b3b19, 70, 12);
  rimLight.position.set(1, 2, -3);
  scene.add(rimLight);

  const burger = new THREE.Group();
  burger.rotation.set(-.04, -.35, -.07);
  scene.add(burger);
  const bun = new THREE.MeshStandardMaterial({ color: 0xd58b38, roughness: .48 });
  const bunTop = new THREE.MeshStandardMaterial({ color: 0xe7a94f, roughness: .4 });
  const patty = new THREE.MeshStandardMaterial({ color: 0x4e2118, roughness: .86 });
  const cheese = new THREE.MeshStandardMaterial({ color: 0xffc72d, roughness: .35 });
  const lettuce = new THREE.MeshStandardMaterial({ color: 0x5e9d39, roughness: .7 });
  const tomato = new THREE.MeshStandardMaterial({ color: 0xc84425, roughness: .5 });
  const seed = new THREE.MeshStandardMaterial({ color: 0xffe7ae, roughness: .48 });

  const bottom = new THREE.Mesh(new THREE.SphereGeometry(1.33, 48, 32), bun);
  bottom.scale.set(1, .34, .82);
  bottom.position.y = -.72;
  burger.add(bottom);

  const burgerPatty = new THREE.Mesh(new THREE.CylinderGeometry(1.19, 1.23, .34, 64, 1), patty);
  burgerPatty.scale.z = .83;
  burgerPatty.position.y = -.43;
  burger.add(burgerPatty);

  const cheeseSlice = new THREE.Mesh(new THREE.BoxGeometry(2.42, .15, 1.8), cheese);
  cheeseSlice.position.set(0, -.22, 0);
  cheeseSlice.rotation.y = .12;
  cheeseSlice.rotation.z = -.04;
  burger.add(cheeseSlice);

  const cheeseCorner = new THREE.Mesh(new THREE.SphereGeometry(.21, 20, 14), cheese);
  cheeseCorner.scale.set(1, .38, 1.2);
  cheeseCorner.position.set(1.04, -.34, .21);
  burger.add(cheeseCorner);

  const lettuceLayer = new THREE.Mesh(new THREE.TorusGeometry(1.04, .13, 12, 64), lettuce);
  lettuceLayer.scale.set(1.12, .62, .83);
  lettuceLayer.position.y = -.1;
  burger.add(lettuceLayer);

  const tomatoLayer = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, .12, 48), tomato);
  tomatoLayer.scale.z = .82;
  tomatoLayer.position.y = .02;
  burger.add(tomatoLayer);

  const upperBun = new THREE.Mesh(new THREE.SphereGeometry(1.31, 56, 40), bunTop);
  upperBun.scale.set(1, .58, .83);
  upperBun.position.y = .42;
  burger.add(upperBun);

  const seeds = new THREE.Group();
  const seedGeometry = new THREE.SphereGeometry(.055, 12, 10);
  for (let index = 0; index < 19; index += 1) {
    const angle = index * Math.PI * 2 / 19;
    const radius = .28 + (index % 4) * .19;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius * .76;
    const surface = .42 + .58 * Math.sqrt(Math.max(.1, 1 - (x * x + z * z) / 1.73));
    const sesame = new THREE.Mesh(seedGeometry, seed);
    sesame.position.set(x, surface, z);
    sesame.scale.set(1.5, .55, .7);
    sesame.rotation.z = angle * .35;
    seeds.add(sesame);
  }
  burger.add(seeds);

  const floatingPieces = [];
  for (let index = 0; index < 8; index += 1) {
    const piece = new THREE.Mesh(
      new THREE.IcosahedronGeometry(.065 + (index % 3) * .025, 1),
      new THREE.MeshStandardMaterial({ color: index % 2 ? 0xffbd54 : 0xf87936, roughness: .4, emissive: 0x2a0c02 })
    );
    const angle = index * Math.PI * 2 / 8;
    piece.position.set(Math.cos(angle) * (1.7 + index % 2 * .3), Math.sin(angle * 2) * 1.4, -.4 + (index % 3) * .35);
    piece.userData.initialY = piece.position.y;
    piece.userData.phase = index * .8;
    scene.add(piece);
    floatingPieces.push(piece);
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: 0, y: 0 };
  let frame;
  const clock = new THREE.Clock();

  function resize() {
    const { width, height } = container.getBoundingClientRect();
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }

  function render() {
    frame = window.requestAnimationFrame(render);
    const time = clock.getElapsedTime();
    if (!reducedMotion) {
      burger.rotation.y += (-.35 + pointer.x * .16 - burger.rotation.y) * .015;
      burger.rotation.x = -.04 + pointer.y * .06 + Math.sin(time * .65) * .018;
      burger.position.y = Math.sin(time * .8) * .07;
      floatingPieces.forEach((piece) => {
        piece.rotation.x += .005;
        piece.rotation.y += .008;
        piece.position.y = piece.userData.initialY + Math.sin(time * .8 + piece.userData.phase) * .09;
      });
    }
    renderer.render(scene, camera);
  }

  const hero = document.querySelector(".hero");
  hero.addEventListener("pointermove", (event) => {
    const rect = hero.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width - .5) * 2;
    pointer.y = ((event.clientY - rect.top) / rect.height - .5) * 2;
  });
  hero.addEventListener("pointerleave", () => { pointer.x = 0; pointer.y = 0; });
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();
  render();
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && frame) window.cancelAnimationFrame(frame);
    else if (!document.hidden) render();
  });
}

refreshIcons();
renderMenu();
renderCart();
animatePage();
createBurgerScene();

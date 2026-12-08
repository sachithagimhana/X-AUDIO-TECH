// X AUDIO TECH — Shared Navigation, Cart Drawer, Toast & Footer
(function () {
  const CART_KEY = "xaudio_cart_v1";

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadges();
    renderCartDrawer();
  }

  window.XAudioCart = {
    getCart,
    add(productId, qty = 1, variant = {}) {
      const products = window.XAUDIO_PRODUCTS || [];
      let item = products.find((p) => p.id === productId);
      if (!item && variant.customItem) {
        item = variant.customItem;
      }
      if (!item) return;

      const finish = variant.finish || (item.finishes && item.finishes[0]) || "Standard Matte Black";
      const impedance = variant.impedance || (item.impedances && item.impedances[0]) || item.impedance || "2Ω";
      const key = `${item.id}__${finish}__${impedance}`;

      const cart = getCart();
      const existing = cart.find((c) => c.key === key);
      if (existing) {
        existing.qty += qty;
      } else {
        cart.push({
          key,
          id: item.id,
          name: item.name,
          price: item.price,
          image: item.image,
          finish,
          impedance,
          qty
        });
      }
      saveCart(cart);
      showToast(`Added "${item.name}" to your rig`);
      openCartDrawer();
    },
    updateQty(key, delta) {
      let cart = getCart();
      const idx = cart.findIndex((c) => c.key === key);
      if (idx === -1) return;
      cart[idx].qty += delta;
      if (cart[idx].qty <= 0) {
        cart.splice(idx, 1);
      }
      saveCart(cart);
    },
    remove(key) {
      const cart = getCart().filter((c) => c.key !== key);
      saveCart(cart);
    },
    clear() {
      saveCart([]);
    },
    total() {
      return getCart().reduce((sum, item) => sum + item.price * item.qty, 0);
    },
    count() {
      return getCart().reduce((sum, item) => sum + item.qty, 0);
    }
  };

  function showToast(message) {
    let container = document.getElementById("xaudio-toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "xaudio-toast-container";
      container.className = "fixed bottom-6 right-6 z-[90] flex flex-col gap-2 pointer-events-none";
      document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = "toast-enter pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl bg-zinc-900/95 border border-amber-500/40 shadow-2xl text-sm text-zinc-100 backdrop-blur-md";
    toast.innerHTML = `
      <span class="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_10px_#f59e0b]"></span>
      <span>${message}</span>
    `;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "all 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 2800);
  }
  window.showXAudioToast = showToast;

  function getActivePage() {
    const path = window.location.pathname.split("/").pop() || "index.html";
    return path.toLowerCase();
  }

  function renderHeader() {
    const host = document.getElementById("site-header");
    if (!host) return;
    const active = getActivePage();
    const navLinks = [
      { href: "index.html", label: "Home" },
      { href: "products.html", label: "Subwoofers & Baffles" },
      { href: "custom-builds.html", label: "Custom Builds" },
      { href: "about.html", label: "Acoustic Lab" },
      { href: "contact.html", label: "Contact" }
    ];

    host.innerHTML = `
      <header class="fixed top-0 inset-x-0 z-50 transition-all duration-300 bg-obsidian/80 backdrop-blur-xl border-b border-white/10">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <a href="index.html" class="flex items-center gap-3 group shrink-0">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-red-600 p-[1px] shadow-[0_0_20px_rgba(245,158,11,0.35)]">
              <div class="w-full h-full rounded-[11px] bg-zinc-950 flex items-center justify-center">
                <svg class="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="3.5" />
                  <path d="M12 3v2M12 19v2M3 12h2M19 12h2" />
                </svg>
              </div>
            </div>
            <div>
              <span class="font-display font-bold tracking-wider text-lg text-white block leading-none">X AUDIO <span class="text-amber-400">TECH</span></span>
              <span class="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-400">Pro Baffles & Subwoofers</span>
            </div>
          </a>

          <nav class="hidden lg:flex items-center gap-1">
            ${navLinks
              .map((link) => {
                const isActive = active === link.href || (active === "" && link.href === "index.html");
                return `<a href="${link.href}" class="px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "text-amber-400 bg-amber-500/10 border border-amber-500/20"
                    : "text-zinc-300 hover:text-white hover:bg-white/5"
                }">${link.label}</a>`;
              })
              .join("")}
          </nav>

          <div class="flex items-center gap-3">
            <a href="custom-builds.html" class="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold uppercase tracking-wider text-zinc-200 transition">
              <span class="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
              Box Estimator
            </a>

            <button id="open-cart-btn" type="button" aria-label="Open Cart" class="relative inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm transition shadow-[0_0_20px_rgba(245,158,11,0.3)]">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              <span class="hidden sm:inline">Cart</span>
              <span id="header-cart-badge" class="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-zinc-950 text-amber-400 text-xs font-mono font-bold">0</span>
            </button>

            <button id="mobile-menu-toggle" type="button" aria-label="Menu" class="lg:hidden p-2.5 rounded-xl bg-white/5 border border-white/10 text-zinc-200 hover:bg-white/10">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        <div id="mobile-menu-panel" class="hidden lg:hidden border-t border-white/10 bg-zinc-950/95 backdrop-blur-xl px-4 py-4 space-y-1">
          ${navLinks
            .map((link) => {
              const isActive = active === link.href || (active === "" && link.href === "index.html");
              return `<a href="${link.href}" class="block px-4 py-3 rounded-xl text-sm font-medium ${
                isActive ? "bg-amber-500/15 text-amber-400" : "text-zinc-300 hover:bg-white/5"
              }">${link.label}</a>`;
            })
            .join("")}
          <a href="cart.html" class="block px-4 py-3 rounded-xl text-sm font-medium text-zinc-300 hover:bg-white/5">Checkout & Cart</a>
        </div>
      </header>
    `;

    const mobileToggle = document.getElementById("mobile-menu-toggle");
    const mobilePanel = document.getElementById("mobile-menu-panel");
    if (mobileToggle && mobilePanel) {
      mobileToggle.addEventListener("click", () => {
        mobilePanel.classList.toggle("hidden");
      });
    }

    const openCartBtn = document.getElementById("open-cart-btn");
    if (openCartBtn) {
      openCartBtn.addEventListener("click", openCartDrawer);
    }
  }

  function renderCartDrawerShell() {
    if (document.getElementById("xaudio-cart-drawer")) return;
    const wrapper = document.createElement("div");
    wrapper.id = "xaudio-cart-drawer";
    wrapper.className = "fixed inset-0 z-[80] hidden";
    wrapper.innerHTML = `
      <div id="cart-backdrop" class="absolute inset-0 bg-black/75 backdrop-blur-sm transition-opacity"></div>
      <aside class="absolute right-0 top-0 bottom-0 w-full max-w-md bg-zinc-950 border-l border-white/10 shadow-2xl flex flex-col">
        <div class="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <h2 class="font-display font-bold text-lg text-white">Your Audio Rig</h2>
            <p class="text-xs text-zinc-400">Ready for Sri Lanka islandwide dispatch</p>
          </div>
          <button id="close-cart-btn" type="button" class="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white">
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div id="cart-drawer-items" class="flex-1 overflow-y-auto p-6 space-y-4"></div>

        <div class="p-6 border-t border-white/10 bg-zinc-900/60 space-y-4">
          <div class="flex items-center justify-between text-sm">
            <span class="text-zinc-400">Estimated Subtotal</span>
            <span id="cart-drawer-total" class="font-mono font-bold text-lg text-amber-400">LKR 0</span>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <a href="cart.html" class="text-center py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-semibold text-white transition">
              View Full Cart
            </a>
            <a href="cart.html#checkout" class="text-center py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-sm font-bold transition shadow-[0_0_20px_rgba(245,158,11,0.3)]">
              Checkout Now
            </a>
          </div>
        </div>
      </aside>
    `;
    document.body.appendChild(wrapper);

    document.getElementById("cart-backdrop").addEventListener("click", closeCartDrawer);
    document.getElementById("close-cart-btn").addEventListener("click", closeCartDrawer);
  }

  function openCartDrawer() {
    renderCartDrawer();
    const drawer = document.getElementById("xaudio-cart-drawer");
    if (drawer) drawer.classList.remove("hidden");
  }
  window.openXAudioCart = openCartDrawer;

  function closeCartDrawer() {
    const drawer = document.getElementById("xaudio-cart-drawer");
    if (drawer) drawer.classList.add("hidden");
  }

  function renderCartDrawer() {
    const container = document.getElementById("cart-drawer-items");
    const totalEl = document.getElementById("cart-drawer-total");
    if (!container || !totalEl) return;

    const cart = getCart();
    if (cart.length === 0) {
      container.innerHTML = `
        <div class="h-full flex flex-col items-center justify-center text-center py-12">
          <div class="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-500 mb-4">
            <svg class="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
              <circle cx="12" cy="12" r="9" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </div>
          <p class="font-display font-semibold text-white mb-1">Your cart is empty</p>
          <p class="text-sm text-zinc-400 mb-6">Explore our ported baffles, bandpass rigs & competition subwoofers.</p>
          <a href="products.html" class="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-sm font-bold transition">Browse Catalog</a>
        </div>
      `;
      totalEl.textContent = window.formatLKR(0);
      return;
    }

    container.innerHTML = cart
      .map(
        (item) => `
        <div class="flex gap-3.5 p-3 rounded-xl bg-white/[0.03] border border-white/10">
          <img src="${item.image}" alt="${item.name}" class="w-20 h-20 rounded-lg object-cover bg-zinc-900 shrink-0" />
          <div class="flex-1 min-w-0">
            <h4 class="font-display font-semibold text-sm text-white truncate">${item.name}</h4>
            <p class="text-xs text-zinc-400 mt-0.5">${item.finish} · ${item.impedance}</p>
            <div class="flex items-center justify-between mt-3">
              <div class="inline-flex items-center rounded-lg bg-zinc-900 border border-white/10">
                <button type="button" onclick="XAudioCart.updateQty('${item.key}', -1)" class="px-2.5 py-1 text-zinc-300 hover:text-white">-</button>
                <span class="px-2 text-xs font-mono text-white">${item.qty}</span>
                <button type="button" onclick="XAudioCart.updateQty('${item.key}', 1)" class="px-2.5 py-1 text-zinc-300 hover:text-white">+</button>
              </div>
              <span class="font-mono text-sm font-semibold text-amber-400">${window.formatLKR(item.price * item.qty)}</span>
            </div>
          </div>
          <button type="button" onclick="XAudioCart.remove('${item.key}')" aria-label="Remove item" class="text-zinc-500 hover:text-red-400 self-start p-1">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      `
      )
      .join("");

    totalEl.textContent = window.formatLKR(window.XAudioCart.total());
  }

  function updateCartBadges() {
    const count = window.XAudioCart.count();
    const badge = document.getElementById("header-cart-badge");
    if (badge) badge.textContent = count;
  }

  function renderFooter() {
    const host = document.getElementById("site-footer");
    if (!host) return;
    host.innerHTML = `
      <footer class="border-t border-white/10 bg-zinc-950 relative overflow-hidden">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div class="space-y-4">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-red-600 p-[1px]">
                  <div class="w-full h-full rounded-[11px] bg-zinc-950 flex items-center justify-center">
                    <svg class="w-5 h-5 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <circle cx="12" cy="12" r="9" />
                      <circle cx="12" cy="12" r="3.5" />
                    </svg>
                  </div>
                </div>
                <span class="font-display font-bold tracking-wider text-lg text-white">X AUDIO <span class="text-amber-400">TECH</span></span>
              </div>
              <p class="text-sm text-zinc-400 leading-relaxed">
                Precision CNC-crafted subwoofer baffles, competition woofers, and pro touring cabinets engineered in Sri Lanka for deep, distortion-free SPL.
              </p>
              <div class="flex items-center gap-3 pt-1">
                <a href="contact.html" class="px-3.5 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs font-semibold text-amber-400 hover:bg-amber-500/20 transition">Colombo Showroom</a>
                <a href="custom-builds.html" class="px-3.5 py-2 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-zinc-300 hover:bg-white/10 transition">Custom Lab</a>
              </div>
            </div>

            <div>
              <h4 class="font-display font-semibold text-white mb-4">Products</h4>
              <ul class="space-y-2.5 text-sm text-zinc-400">
                <li><a href="products.html?cat=baffles" class="hover:text-amber-400 transition">Ported & Bandpass Baffles</a></li>
                <li><a href="products.html?cat=subwoofers" class="hover:text-amber-400 transition">Raw Subwoofer Drivers</a></li>
                <li><a href="products.html?cat=pa-stage" class="hover:text-amber-400 transition">PA & Stage Touring Subs</a></li>
                <li><a href="products.html?cat=amplifiers" class="hover:text-amber-400 transition">Class-D Monoblock Amps</a></li>
              </ul>
            </div>

            <div>
              <h4 class="font-display font-semibold text-white mb-4">Company & Engineering</h4>
              <ul class="space-y-2.5 text-sm text-zinc-400">
                <li><a href="custom-builds.html" class="hover:text-amber-400 transition">Custom Box Estimator</a></li>
                <li><a href="about.html" class="hover:text-amber-400 transition">Acoustic Engineering Lab</a></li>
                <li><a href="contact.html" class="hover:text-amber-400 transition">Showroom & Dealer Network</a></li>
                <li><a href="cart.html" class="hover:text-amber-400 transition">Order & Warranty Support</a></li>
              </ul>
            </div>

            <div>
              <h4 class="font-display font-semibold text-white mb-4">Direct Bass Hotline</h4>
              <ul class="space-y-3 text-sm text-zinc-400">
                <li class="flex items-start gap-2.5">
                  <span class="text-amber-400 font-mono">TEL</span>
                  <span>+94 77 480 9900 / +94 11 285 4410</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <span class="text-amber-400 font-mono">LAB</span>
                  <span>No. 142, High Level Road, Nugegoda, Colombo</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <span class="text-amber-400 font-mono">HRS</span>
                  <span>Mon – Sat: 9:30 AM – 7:30 PM</span>
                </li>
              </ul>
            </div>
          </div>

          <div class="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
            <p>© <span id="footer-year">2026</span> X AUDIO TECH. All rights reserved. Built for Pure Low-End Authority.</p>
            <p class="font-mono">2-Year Driver & CNC Cabinet Warranty · Islandwide Delivery</p>
          </div>
        </div>
      </footer>
    `;
    const yr = document.getElementById("footer-year");
    if (yr) yr.textContent = new Date().getFullYear();
  }

  function initScrollReveal() {
    const els = document.querySelectorAll(".reveal-up");
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    els.forEach((el) => io.observe(el));
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderHeader();
    renderCartDrawerShell();
    renderFooter();
    updateCartBadges();
    initScrollReveal();
  });
})();

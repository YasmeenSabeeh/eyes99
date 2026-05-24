// eye99 - Core Application Engine
import { products, lensTypes, lensPackages } from './data.js';
import { initVirtualTryOn, updateVTOAssets, adjustVTO, handleUserFaceUpload, initFaceScanner, stopFaceScanner } from './tryon.js';

// Application State
const state = {
  cart: [],
  wishlist: [],
  filters: {
    search: "",
    type: "", // eyeglasses, sunglasses
    shape: [],
    frameType: [],
    material: [],
    color: [],
    priceMax: 150,
    gender: []
  },
  sorting: "popular", // popular, price-low, price-high
  theme: "light",
  currentProductId: null,
  wizard: {
    productId: null,
    step: 1,
    lensType: null,
    lensPackage: null,
    prescMode: "manual",
    prescription: {
      od: { sph: "0.00", cyl: "0.00", axis: "0" },
      os: { sph: "0.00", cyl: "0.00", axis: "0" },
      pd: "63",
      fileName: null
    }
  },
  checkout: {
    step: 1,
    shipping: { name: "", email: "", address: "", city: "", zip: "", phone: "" },
    payment: { method: "card", cardName: "", cardNumber: "", cardExpiry: "", cardCvv: "" }
  }
};

// Available Model Face Avatars for Try-On
const models = [
  { id: "model-m", name: "Male Model", src: "assets/model_male.png" },
  { id: "model-f", name: "Female Model", src: "assets/model_female.png" }
];
let activeModelIdx = 0;

// Initialize App
function initApp() {
  // Load data from localStorage if exists
  const savedCart = localStorage.getItem('eye99_cart');
  if (savedCart) state.cart = JSON.parse(savedCart);
  
  const savedWishlist = localStorage.getItem('eye99_wishlist');
  if (savedWishlist) state.wishlist = JSON.parse(savedWishlist);
  
  const savedTheme = localStorage.getItem('eye99_theme') || 'light';
  state.theme = savedTheme;
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon();

  // Set up event listeners
  setupGlobalEventListeners();
  
  // Update badges
  updateCartBadge();
  updateWishlistBadge();
  
  // Run router
  router();
}

// Global Event Listeners (Header, Cart sidebar, Modals)
function setupGlobalEventListeners() {
  // Hash change routing
  window.addEventListener('hashchange', () => {
    // Scroll to top on routing
    window.scrollTo({ top: 0, behavior: 'smooth' });
    router();
  });
  
  // Search Bar input
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.filters.search = e.target.value.trim();
      // If we are not on the shop page, redirect to shop
      if (window.location.hash !== '#/shop' && window.location.hash.indexOf('#/shop?') !== 0) {
        window.location.hash = `#/shop?search=${encodeURIComponent(state.filters.search)}`;
      } else {
        renderShop();
      }
    });
  }

  // Theme toggle
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', state.theme);
      localStorage.setItem('eye99_theme', state.theme);
      updateThemeIcon();
    });
  }

  // Cart drawer triggers
  const cartTrigger = document.getElementById('cart-trigger-btn');
  const cartOverlay = document.getElementById('cart-overlay');
  const closeCartBtn = document.getElementById('close-cart-btn');
  
  if (cartTrigger && cartOverlay && closeCartBtn) {
    cartTrigger.addEventListener('click', openCartDrawer);
    closeCartBtn.addEventListener('click', closeCartDrawer);
    cartOverlay.addEventListener('click', (e) => {
      if (e.target === cartOverlay) closeCartDrawer();
    });
  }

  // Checkout button inside Cart drawer
  const checkoutCta = document.getElementById('checkout-cta-btn');
  if (checkoutCta) {
    checkoutCta.addEventListener('click', () => {
      closeCartDrawer();
      if (state.cart.length === 0) {
        alert("Your shopping cart is empty!");
        return;
      }
      window.location.hash = "#/checkout";
    });
  }

  // Wishlist button in header
  const wishlistBtn = document.getElementById('wishlist-btn');
  if (wishlistBtn) {
    wishlistBtn.addEventListener('click', () => {
      // Just filter shop to show wishlist items
      window.location.hash = "#/shop?wishlist=true";
    });
  }

  // Lens Wizard modal triggers
  const modalClose = document.getElementById('wizard-close-btn');
  const modalOverlay = document.getElementById('wizard-modal-overlay');
  if (modalClose && modalOverlay) {
    modalClose.addEventListener('click', closeWizardModal);
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeWizardModal();
    });
  }

  // Wizard Navigation buttons
  const prevBtn = document.getElementById('wizard-prev-btn');
  const nextBtn = document.getElementById('wizard-next-btn');
  if (prevBtn) prevBtn.addEventListener('click', handleWizardBack);
  if (nextBtn) nextBtn.addEventListener('click', handleWizardNext);

  // Prescription Tab selectors
  const prescManualBtn = document.getElementById('presc-mode-manual');
  const prescUploadBtn = document.getElementById('presc-mode-upload');
  if (prescManualBtn && prescUploadBtn) {
    prescManualBtn.addEventListener('click', () => setPrescriptionMode("manual"));
    prescUploadBtn.addEventListener('click', () => setPrescriptionMode("upload"));
  }

  // File upload input trigger
  const uploadBox = document.getElementById('presc-upload-container');
  const fileInput = document.getElementById('presc-file-input');
  if (uploadBox && fileInput) {
    uploadBox.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileSelection);
  }
}

// Update Theme Toggling Icon
function updateThemeIcon() {
  const icon = document.querySelector('#theme-toggle i');
  if (icon) {
    if (state.theme === 'light') {
      icon.className = 'fa-solid fa-moon';
    } else {
      icon.className = 'fa-solid fa-sun';
    }
  }
}

// Shopping Cart Drawer Controls
function openCartDrawer() {
  const cartOverlay = document.getElementById('cart-overlay');
  if (cartOverlay) {
    cartOverlay.classList.add('active');
    renderCartItems();
  }
}

function closeCartDrawer() {
  const cartOverlay = document.getElementById('cart-overlay');
  if (cartOverlay) cartOverlay.classList.remove('active');
}

// Router Implementation
function router() {
  const hash = window.location.hash || '#/';
  
  // Extract path and query params
  const [path, queryString] = hash.split('?');
  const queryParams = new URLSearchParams(queryString || "");
  
  // Update header navigation active states
  updateNavActiveState(path);
  
  // Match path routing
  if (path === '#/' || path === '') {
    renderHome();
  } else if (path === '#/shop') {
    // Process query params filters if any
    applyQueryParamsFilters(queryParams);
    renderShop();
  } else if (path.startsWith('#/product/')) {
    const id = path.split('/')[2];
    state.currentProductId = id;
    renderProductDetail(id);
  } else if (path === '#/face-finder') {
    renderFaceFinder();
  } else if (path === '#/checkout') {
    renderCheckout();
  } else {
    // 404 fallback
    const appRoot = document.getElementById('app-root');
    appRoot.innerHTML = `
      <div class="container" style="text-align: center; padding: 6rem 2rem;">
        <i class="fa-solid fa-triangle-exclamation text-accent" style="font-size: 4rem; margin-bottom: 1.5rem;"></i>
        <h2>Page Not Found</h2>
        <p style="color: var(--text-secondary); margin-bottom: 2rem;">The eyewear link you requested doesn't exist.</p>
        <a href="#/" class="btn btn-primary">Return to Homepage</a>
      </div>
    `;
  }
}

function updateNavActiveState(path) {
  document.querySelectorAll('nav a').forEach(link => link.classList.remove('active'));
  
  if (path === '#/' || path === '') {
    document.getElementById('nav-home')?.classList.add('active');
  } else if (path === '#/shop') {
    document.getElementById('nav-shop')?.classList.add('active');
  } else if (path === '#/face-finder') {
    document.getElementById('nav-finder')?.classList.add('active');
  }
}

function applyQueryParamsFilters(queryParams) {
  // Reset filters first
  state.filters = {
    search: queryParams.get('search') || "",
    type: queryParams.get('type') || "",
    shape: queryParams.getAll('shape'),
    frameType: queryParams.getAll('frameType'),
    material: queryParams.getAll('material'),
    color: queryParams.getAll('color'),
    priceMax: queryParams.get('priceMax') ? parseInt(queryParams.get('priceMax')) : 150,
    gender: queryParams.getAll('gender')
  };
  
  // Set wishlist visual filter
  state.filters.wishlistOnly = queryParams.get('wishlist') === 'true';

  // Sync search input box
  const searchInput = document.getElementById('search-input');
  if (searchInput) searchInput.value = state.filters.search;
}

/* ==========================================================================
   Home Page Renderer
   ========================================================================== */
function renderHome() {
  const appRoot = document.getElementById('app-root');
  
  // Grab 3 featured products
  const featured = products.slice(0, 3);
  let featuredHtml = "";
  featured.forEach(prod => {
    const isWishlisted = state.wishlist.includes(prod.id) ? "active" : "";
    
    // Process SVG string
    let svgHtml = prod.svgTemplate
      .replace(/currentColor/g, prod.hexColor)
      .replace(/lensColor/g, prod.lensColor)
      .replace(/lensOpacity/g, prod.lensOpacity);

    featuredHtml += `
      <div class="product-card">
        ${prod.badge ? `<span class="product-badge">${prod.badge}</span>` : ""}
        <button class="product-wishlist-btn ${isWishlisted}" data-id="${prod.id}">
          <i class="${isWishlisted ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
        </button>
        <div class="product-card-image" style="cursor: pointer;" onclick="window.location.hash='#/product/${prod.id}'">
          ${svgHtml}
          <div class="quick-try-on-overlay">
            <button onclick="event.stopPropagation(); window.location.hash='#/product/${prod.id}'">
              <i class="fa-solid fa-camera"></i> Virtual Try-On
            </button>
          </div>
        </div>
        <div class="product-card-details">
          <span class="product-brand">${prod.brand}</span>
          <h4 class="product-name" style="cursor: pointer;" onclick="window.location.hash='#/product/${prod.id}'">${prod.name}</h4>
          <div class="product-rating">
            <span class="stars"><i class="fa-solid fa-star"></i> ${prod.rating}</span>
            <span>(${prod.reviewsCount} reviews)</span>
          </div>
          <div class="product-footer">
            <div class="product-price">
              <span class="price-label">Price with lenses</span>
              <span class="price-val">$${prod.price}</span>
            </div>
            <button class="add-to-cart-btn add-fast-cart" data-id="${prod.id}">
              <i class="fa-solid fa-plus"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  });

  appRoot.innerHTML = `
    <!-- Hero Banner -->
    <section class="hero">
      <div class="container hero-grid">
        <div class="hero-content">
          <h1>See the World in <span>Style & Clarity</span></h1>
          <p>Explore eye99's premium collections of eyeglasses and polarized sunglasses. Get a free home try-on simulation or find the frame shapes that perfectly contours your face.</p>
          <div class="hero-buttons">
            <a href="#/shop" class="btn btn-primary">Shop Glasses <i class="fa-solid fa-shopping-bag"></i></a>
            <a href="#/face-finder" class="btn btn-secondary">Find Face Shape <i class="fa-solid fa-face-smile"></i></a>
          </div>
        </div>
        <div class="hero-visual">
          <div class="hero-circle-bg"></div>
          <div class="hero-image-card">
            <span class="hero-tag">Trending Aviator</span>
            <img src="assets/glasses_aviator.png" alt="Aviator Sunglasses">
            <div class="hero-card-info">
              <h3>Aviator Legend</h3>
              <span class="price">$149</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Why Choose Us -->
    <section class="features-section">
      <div class="container">
        <div class="section-title">
          <h2>Why eye99?</h2>
          <p>Quality, convenience, and protection built into every set of lenses.</p>
        </div>
        
        <div class="features-grid">
          <div class="feature-card">
            <div class="feature-icon"><i class="fa-solid fa-shield-halved"></i></div>
            <h3>Premium Anti-Glare</h3>
            <p>Advanced coatings reduce glare from screens and nighttime driving reflections.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon"><i class="fa-solid fa-laptop"></i></div>
            <h3>Blue-Light Shielding</h3>
            <p>Protects your eyes from harmful computer screen emission and reduces eye fatigue.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon"><i class="fa-solid fa-gem"></i></div>
            <h3>Scratch Resistant</h3>
            <p>Special diamond-hard layers guard against micro-abrasions and minor drops.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon"><i class="fa-solid fa-truck-fast"></i></div>
            <h3>100-Day Warranty</h3>
            <p>1-year physical frame warranty and 100 days lens power exchange guaranteed.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Interactive Finder Promos -->
    <section class="face-shape-promo">
      <div class="container">
        <div class="promo-banner">
          <div class="promo-text">
            <h2>Don't Know What Frame Suits You?</h2>
            <p>Use our AI Face Shape Analyzer to calibrate your facial dimensions. We'll automatically identify your face shape and recommended frame templates.</p>
            <a href="#/face-finder" class="btn btn-primary">Start Face Shape Scanner <i class="fa-solid fa-camera"></i></a>
          </div>
          <div class="promo-visual-mockup">
            <div class="scan-box">
              <div class="scan-line"></div>
              <i class="fa-solid fa-user-check"></i>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Browse Categories -->
    <section class="container" style="padding: 5rem 0;">
      <div class="section-title">
        <h2>Explore eye99 Styles</h2>
        <p>Curated collections built for work, sport, and everyday aesthetics.</p>
      </div>
      
      <div class="categories-grid">
        <div class="category-card" onclick="window.location.hash='#/shop?type=eyeglasses'">
          <div class="category-card-bg" style="background-image: url('assets/model_male.png'); filter: brightness(0.65) contrast(1.1);"></div>
          <div class="category-card-content">
            <h3>Eyeglasses</h3>
            <p>Sophisticated specs with customizable prescriptions.</p>
            <span class="category-link">View Collection <i class="fa-solid fa-arrow-right"></i></span>
          </div>
        </div>
        <div class="category-card" onclick="window.location.hash='#/shop?type=sunglasses'">
          <div class="category-card-bg" style="background-image: url('assets/glasses_aviator.png'); background-size: cover; filter: brightness(0.5);"></div>
          <div class="category-card-content">
            <h3>Sunglasses</h3>
            <p>Polarized and UV protective shading styles.</p>
            <span class="category-link">View Collection <i class="fa-solid fa-arrow-right"></i></span>
          </div>
        </div>
        <div class="category-card" onclick="window.location.hash='#/shop?shape=Round'">
          <div class="category-card-bg" style="background-image: url('assets/model_female.png'); filter: brightness(0.65) contrast(1.1);"></div>
          <div class="category-card-content">
            <h3>Retro Round</h3>
            <p>Minimalist gold and steel wireframes.</p>
            <span class="category-link">View Collection <i class="fa-solid fa-arrow-right"></i></span>
          </div>
        </div>
      </div>
    </section>

    <!-- Featured Products section -->
    <section class="container" style="padding: 0 0 6rem 0;">
      <div class="section-title">
        <h2>Featured Eyewear</h2>
        <p>Customer favorite styles this month.</p>
      </div>
      <div class="products-grid">
        ${featuredHtml}
      </div>
      <div style="text-align: center; margin-top: 3.5rem;">
        <a href="#/shop" class="btn btn-secondary" style="border-color: var(--accent); color: var(--accent);">View All eye99 Catalog</a>
      </div>
    </section>
  `;

  // Bind Home Interactions
  bindProductCardEvents(appRoot);
}

// Helper: Bind wishlist & fast-cart action listeners in grids
function bindProductCardEvents(container) {
  // Wishlist click
  container.querySelectorAll('.product-wishlist-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      toggleWishlist(id);
      
      // Update UI button class
      const icon = btn.querySelector('i');
      if (state.wishlist.includes(id)) {
        btn.classList.add('active');
        icon.className = 'fa-solid fa-heart';
      } else {
        btn.classList.remove('active');
        icon.className = 'fa-regular fa-heart';
      }
    });
  });

  // Fast Cart click
  container.querySelectorAll('.add-fast-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      openLensWizard(id);
    });
  });
}

function toggleWishlist(id) {
  const index = state.wishlist.indexOf(id);
  if (index === -1) {
    state.wishlist.push(id);
  } else {
    state.wishlist.splice(index, 1);
  }
  localStorage.setItem('eye99_wishlist', JSON.stringify(state.wishlist));
  updateWishlistBadge();
}

function updateWishlistBadge() {
  const badge = document.getElementById('wishlist-count');
  if (badge) badge.innerText = state.wishlist.length;
}

function updateCartBadge() {
  const badge = document.getElementById('cart-count');
  if (badge) {
    const totalQty = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    badge.innerText = totalQty;
  }
}

/* ==========================================================================
   Shop Catalog Renderer
   ========================================================================== */
function renderShop() {
  const appRoot = document.getElementById('app-root');
  
  // Render structure: sidebar + catalog-view
  appRoot.innerHTML = `
    <div class="container shop-layout">
      <!-- Sidebar Filters -->
      <aside class="filters-sidebar">
        <div class="filters-header">
          <h3><i class="fa-solid fa-sliders"></i> Filters</h3>
          <button class="clear-filters-btn" id="clear-filters-btn">Clear All</button>
        </div>

        <!-- Filter: Gender -->
        <div class="filter-group">
          <div class="filter-group-title">Gender</div>
          <div class="filter-options">
            <label class="filter-checkbox-label">
              <input type="checkbox" class="filter-gender" value="Men" ${state.filters.gender.includes('Men') ? 'checked' : ''}> Men
            </label>
            <label class="filter-checkbox-label">
              <input type="checkbox" class="filter-gender" value="Women" ${state.filters.gender.includes('Women') ? 'checked' : ''}> Women
            </label>
            <label class="filter-checkbox-label">
              <input type="checkbox" class="filter-gender" value="Unisex" ${state.filters.gender.includes('Unisex') ? 'checked' : ''}> Unisex
            </label>
          </div>
        </div>

        <!-- Filter: Type -->
        <div class="filter-group">
          <div class="filter-group-title">Category</div>
          <div class="filter-options">
            <label class="filter-checkbox-label">
              <input type="radio" name="filter-type" class="filter-type" value="" ${state.filters.type === '' ? 'checked' : ''}> All Eyewear
            </label>
            <label class="filter-checkbox-label">
              <input type="radio" name="filter-type" class="filter-type" value="eyeglasses" ${state.filters.type === 'eyeglasses' ? 'checked' : ''}> Eyeglasses
            </label>
            <label class="filter-checkbox-label">
              <input type="radio" name="filter-type" class="filter-type" value="sunglasses" ${state.filters.type === 'sunglasses' ? 'checked' : ''}> Sunglasses
            </label>
          </div>
        </div>

        <!-- Filter: Shape -->
        <div class="filter-group">
          <div class="filter-group-title">Frame Shape</div>
          <div class="filter-options">
            ${['Round', 'Rectangle', 'Aviator', 'Wayfarer', 'Cat-Eye', 'Clubmaster'].map(shape => `
              <label class="filter-checkbox-label">
                <input type="checkbox" class="filter-shape" value="${shape}" ${state.filters.shape.includes(shape) ? 'checked' : ''}> ${shape}
              </label>
            `).join('')}
          </div>
        </div>

        <!-- Filter: Material -->
        <div class="filter-group">
          <div class="filter-group-title">Frame Material</div>
          <div class="filter-options">
            ${['Titanium', 'Acetate', 'TR90', 'Stainless Steel', 'Metal'].map(mat => `
              <label class="filter-checkbox-label">
                <input type="checkbox" class="filter-material" value="${mat}" ${state.filters.material.includes(mat) ? 'checked' : ''}> ${mat}
              </label>
            `).join('')}
          </div>
        </div>

        <!-- Filter: Colors -->
        <div class="filter-group">
          <div class="filter-group-title">Frame Color</div>
          <div class="color-options-grid">
            ${[
              { name: 'Black', hex: '#000000' },
              { name: 'Gold', hex: '#d4af37' },
              { name: 'Tortoise', hex: '#7c2d12' },
              { name: 'Blue', hex: '#1e3a8a' },
              { name: 'Clear', hex: '#e2e8f0' },
              { name: 'Rose Gold', hex: '#fda4af' }
            ].map(col => `
              <label class="color-dot-wrapper">
                <input type="checkbox" class="filter-color color-dot-input" value="${col.name}" ${state.filters.color.includes(col.name) ? 'checked' : ''}>
                <span class="color-dot-visual" style="--dot-color: ${col.hex};"></span>
                <span class="color-dot-tooltip">${col.name}</span>
              </label>
            `).join('')}
          </div>
        </div>

        <!-- Filter: Price Slider -->
        <div class="filter-group">
          <div class="filter-group-title">Max Price</div>
          <div class="price-slider-container">
            <input type="range" id="price-slider" min="70" max="160" step="5" value="${state.filters.priceMax}">
            <div class="price-range-inputs">
              <span>$70</span>
              <span>Max: <span class="text-accent" id="price-slider-val">$${state.filters.priceMax}</span></span>
              <span>$160</span>
            </div>
          </div>
        </div>
      </aside>

      <!-- Catalog Main Section -->
      <section class="catalog-view">
        <div class="catalog-header">
          <div class="catalog-info" id="catalog-count-label">Showing 0 products</div>
          <div class="catalog-sorting">
            <label for="sort-select">Sort by:</label>
            <select id="sort-select">
              <option value="popular" ${state.sorting === 'popular' ? 'selected' : ''}>Popularity</option>
              <option value="price-low" ${state.sorting === 'price-low' ? 'selected' : ''}>Price: Low to High</option>
              <option value="price-high" ${state.sorting === 'price-high' ? 'selected' : ''}>Price: High to Low</option>
            </select>
          </div>
        </div>

        <!-- Grid -->
        <div class="products-grid" id="catalog-products-grid">
          <!-- Populated by filterProducts() -->
        </div>
      </section>
    </div>
  `;

  // Bind Sidebar events
  bindSidebarEvents();
  
  // Filter products and draw them
  filterAndRenderProducts();
}

function bindSidebarEvents() {
  const clearBtn = document.getElementById('clear-filters-btn');
  const priceSlider = document.getElementById('price-slider');
  const sortSelect = document.getElementById('sort-select');

  // Clear filters
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      state.filters = {
        search: "", type: "", shape: [], frameType: [], material: [], color: [], priceMax: 150, gender: []
      };
      // Reset inputs visually
      document.querySelectorAll('.filters-sidebar input[type="checkbox"]').forEach(c => c.checked = false);
      document.querySelectorAll('.filters-sidebar input[type="radio"]').forEach(r => {
        if (r.value === "") r.checked = true;
      });
      if (priceSlider) priceSlider.value = 150;
      const searchInput = document.getElementById('search-input');
      if (searchInput) searchInput.value = "";
      
      // Re-render
      filterAndRenderProducts();
    });
  }

  // Price slider change
  if (priceSlider) {
    priceSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value);
      state.filters.priceMax = val;
      document.getElementById('price-slider-val').innerText = `$${val}`;
      filterAndRenderProducts();
    });
  }

  // Checkboxes change listeners
  document.querySelectorAll('.filter-gender').forEach(el => {
    el.addEventListener('change', () => {
      state.filters.gender = Array.from(document.querySelectorAll('.filter-gender:checked')).map(c => c.value);
      filterAndRenderProducts();
    });
  });

  document.querySelectorAll('.filter-type').forEach(el => {
    el.addEventListener('change', (e) => {
      state.filters.type = e.target.value;
      filterAndRenderProducts();
    });
  });

  document.querySelectorAll('.filter-shape').forEach(el => {
    el.addEventListener('change', () => {
      state.filters.shape = Array.from(document.querySelectorAll('.filter-shape:checked')).map(c => c.value);
      filterAndRenderProducts();
    });
  });

  document.querySelectorAll('.filter-material').forEach(el => {
    el.addEventListener('change', () => {
      state.filters.material = Array.from(document.querySelectorAll('.filter-material:checked')).map(c => c.value);
      filterAndRenderProducts();
    });
  });

  document.querySelectorAll('.filter-color').forEach(el => {
    el.addEventListener('change', () => {
      state.filters.color = Array.from(document.querySelectorAll('.filter-color:checked')).map(c => c.value);
      filterAndRenderProducts();
    });
  });

  // Sorting
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      state.sorting = e.target.value;
      filterAndRenderProducts();
    });
  }
}

function filterAndRenderProducts() {
  const grid = document.getElementById('catalog-products-grid');
  const countLabel = document.getElementById('catalog-count-label');
  if (!grid) return;
  
  // Filter products list
  let filtered = products.filter(prod => {
    // 1. Search Query
    if (state.filters.search) {
      const query = state.filters.search.toLowerCase();
      const matchName = prod.name.toLowerCase().includes(query);
      const matchBrand = prod.brand.toLowerCase().includes(query);
      const matchShape = prod.shape.toLowerCase().includes(query);
      if (!matchName && !matchBrand && !matchShape) return false;
    }

    // 2. Wishlist filter
    if (state.filters.wishlistOnly && !state.wishlist.includes(prod.id)) return false;

    // 3. Category Type (radio)
    if (state.filters.type && prod.type !== state.filters.type) return false;

    // 4. Gender (checkbox)
    if (state.filters.gender.length > 0) {
      // Products might not have explicit gender, assume unisex fits both
      // For simplicity, we can let shapes correspond to gender, or model filters
      // Let's filter by checking if product matches selected genders
      // If product has Unisex, it matches all. If catalog products are gender-neutral, skip or customize
      // Let's map certain frames to genders: Round/Aviator = Unisex, Cat-eye = Women, Wayfarer/Square = Men/Unisex
      let prodGenders = ["Unisex"];
      if (prod.shape === "Cat-Eye") prodGenders = ["Women"];
      if (prod.shape === "Rectangle") prodGenders = ["Men", "Unisex"];
      
      const hasMatch = state.filters.gender.some(g => prodGenders.includes(g) || prodGenders.includes("Unisex"));
      if (!hasMatch) return false;
    }

    // 5. Shapes (checkbox)
    if (state.filters.shape.length > 0 && !state.filters.shape.includes(prod.shape)) return false;

    // 6. Materials
    if (state.filters.material.length > 0 && !state.filters.material.includes(prod.material)) return false;

    // 7. Colors
    if (state.filters.color.length > 0 && !state.filters.color.includes(prod.color)) return false;

    // 8. Max Price
    if (prod.price > state.filters.priceMax) return false;

    return true;
  });

  // Sort products list
  if (state.sorting === "price-low") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (state.sorting === "price-high") {
    filtered.sort((a, b) => b.price - a.price);
  } else {
    // Default sorting by rating popularity
    filtered.sort((a, b) => b.rating - a.rating);
  }

  // Draw count label
  countLabel.innerHTML = `Found <span>${filtered.length}</span> premium frames`;

  // Draw Grid Cards
  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="no-products">
        <i class="fa-solid fa-magnifying-glass-minus"></i>
        <h3>No Products Found</h3>
        <p>Try clearing some filters or widening your price range to explore more models.</p>
        <button class="btn btn-primary" onclick="document.getElementById('clear-filters-btn').click()">Reset All Filters</button>
      </div>
    `;
    return;
  }

  let cardsHtml = "";
  filtered.forEach(prod => {
    const isWishlisted = state.wishlist.includes(prod.id) ? "active" : "";
    let svgHtml = prod.svgTemplate
      .replace(/currentColor/g, prod.hexColor)
      .replace(/lensColor/g, prod.lensColor)
      .replace(/lensOpacity/g, prod.lensOpacity);

    cardsHtml += `
      <div class="product-card" data-color="${prod.hexColor}">
        ${prod.badge ? `<span class="product-badge">${prod.badge}</span>` : ""}
        <button class="product-wishlist-btn ${isWishlisted}" data-id="${prod.id}">
          <i class="${isWishlisted ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
        </button>
        <div class="product-card-image" style="cursor: pointer;" onclick="window.location.hash='#/product/${prod.id}'">
          ${svgHtml}
          <div class="quick-try-on-overlay">
            <button onclick="event.stopPropagation(); window.location.hash='#/product/${prod.id}'">
              <i class="fa-solid fa-camera"></i> Virtual Try-On
            </button>
          </div>
        </div>
        <div class="product-card-details">
          <span class="product-brand">${prod.brand}</span>
          <h4 class="product-name" style="cursor: pointer;" onclick="window.location.hash='#/product/${prod.id}'">${prod.name}</h4>
          <div class="product-rating">
            <span class="stars"><i class="fa-solid fa-star"></i> ${prod.rating}</span>
            <span>(${prod.reviewsCount})</span>
          </div>
          <div class="product-footer">
            <div class="product-price">
              <span class="price-label">Price with lenses</span>
              <span class="price-val">$${prod.price}</span>
            </div>
            <button class="add-to-cart-btn add-fast-cart" data-id="${prod.id}">
              <i class="fa-solid fa-plus"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  });

  grid.innerHTML = cardsHtml;
  bindProductCardEvents(grid);
}

/* ==========================================================================
   Product Detail Renderer & VTO Sandbox
   ========================================================================== */
function renderProductDetail(id) {
  const prod = products.find(p => p.id === id);
  const appRoot = document.getElementById('app-root');
  
  if (!prod) {
    appRoot.innerHTML = `
      <div class="container" style="text-align: center; padding: 6rem 2rem;">
        <h3>Product Not Found</h3>
        <p>The product you are trying to view doesn't exist.</p>
        <a href="#/shop" class="btn btn-primary" style="margin-top: 1rem;">Back to Shop</a>
      </div>
    `;
    return;
  }

  // Draw product structure
  let svgHtml = prod.svgTemplate
    .replace(/currentColor/g, prod.hexColor)
    .replace(/lensColor/g, prod.lensColor)
    .replace(/lensOpacity/g, prod.lensOpacity);

  appRoot.innerHTML = `
    <div class="container">
      <div class="product-detail-layout">
        
        <!-- Gallery / Product view -->
        <div class="product-gallery">
          <div class="product-main-view" id="main-product-display">
            ${svgHtml}
            <div class="gallery-action-overlay">
              <button class="btn btn-secondary" id="toggle-vto-view-btn" style="background-color: var(--primary); border-color: var(--primary);">
                <i class="fa-solid fa-camera"></i> Live Virtual Try-On
              </button>
            </div>
          </div>
          
          <!-- Virtual Try-On Sandbox Drawer (Hidden by default, shown on click) -->
          <div class="vto-section-container hidden" id="vto-sandbox-section">
            <div class="vto-header-row">
              <h3><i class="fa-solid fa-user-gear text-accent"></i> Virtual Glasses Sandbox</h3>
              <button class="btn btn-secondary" id="close-vto-view-btn" style="padding: 0.4rem 1rem; font-size: 0.85rem;">
                <i class="fa-solid fa-image"></i> Show Frame Render
              </button>
            </div>
            
            <div class="vto-body-grid">
              <!-- Try on canvas -->
              <div class="vto-canvas-wrapper">
                <canvas id="vto-canvas"></canvas>
                <div class="vto-canvas-overlay-loading" id="vto-loader">
                  <i class="fa-solid fa-circle-notch fa-spin" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                  <span>Aligning Face & Overlay...</span>
                </div>
              </div>
              
              <!-- Try on controls -->
              <div class="vto-controls-panel">
                <!-- Avatar select -->
                <div class="vto-models-select">
                  <label>Select Face Model:</label>
                  <div class="model-thumbnails">
                    ${models.map((mod, idx) => `
                      <button class="model-thumb-btn ${idx === activeModelIdx ? 'active' : ''}" data-idx="${idx}" title="${mod.name}">
                        <img src="${mod.src}" alt="${mod.name}">
                      </button>
                    `).join('')}
                    <!-- Upload custom -->
                    <label class="vto-upload-btn-label" title="Upload your own picture">
                      <i class="fa-solid fa-cloud-arrow-up"></i>
                      <span>Upload Photo</span>
                      <input type="file" id="vto-user-upload" style="display: none;" accept="image/*">
                    </label>
                  </div>
                </div>
                
                <!-- Adjustments panel -->
                <div class="vto-fine-tuning">
                  <h4><i class="fa-solid fa-sliders"></i> Position Calibration</h4>
                  
                  <div class="tune-control-group">
                    <div class="tune-label-row">
                      <span>Nudge Overlay Frame</span>
                    </div>
                    <div class="tune-buttons-grid">
                      <button class="tune-action-btn" data-action="move-left" title="Move Left"><i class="fa-solid fa-arrow-left"></i></button>
                      <button class="tune-action-btn" data-action="move-up" title="Move Up"><i class="fa-solid fa-arrow-up"></i></button>
                      <button class="tune-action-btn" data-action="move-down" title="Move Down"><i class="fa-solid fa-arrow-down"></i></button>
                      <button class="tune-action-btn" data-action="move-right" title="Move Right"><i class="fa-solid fa-arrow-right"></i></button>
                    </div>
                  </div>
                  
                  <div class="tune-control-group">
                    <div class="tune-label-row">
                      <span>Sizing & Rotation</span>
                    </div>
                    <div class="tune-buttons-grid">
                      <button class="tune-action-btn" data-action="scale-down" title="Scale Down"><i class="fa-solid fa-minus"></i></button>
                      <button class="tune-action-btn" data-action="scale-up" title="Scale Up"><i class="fa-solid fa-plus"></i></button>
                      <button class="tune-action-btn" data-action="rotate-left" title="Tilt Counter-Clockwise"><i class="fa-solid fa-arrow-rotate-left"></i></button>
                      <button class="tune-action-btn" data-action="rotate-right" title="Tilt Clockwise"><i class="fa-solid fa-arrow-rotate-right"></i></button>
                    </div>
                  </div>
                  
                  <button class="btn btn-secondary" data-action="reset" style="font-size: 0.8rem; padding: 0.5rem 1rem; width: 100%;">
                    <i class="fa-solid fa-arrow-rotate-left"></i> Reset Coordinates
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Info details column -->
        <div class="detail-info-block">
          <span class="detail-brand">${prod.brand}</span>
          <div class="detail-title-row">
            <h1 class="detail-title">${prod.name}</h1>
            <button class="action-btn detail-wishlist-btn" data-id="${prod.id}" style="color: var(--text-secondary); border: 1px solid var(--border-color); border-radius: 50%;">
              <i class="${state.wishlist.includes(prod.id) ? 'fa-solid text-danger' : 'fa-regular'} fa-heart"></i>
            </button>
          </div>
          
          <div class="detail-rating">
            <span class="stars"><i class="fa-solid fa-star"></i> ${prod.rating}</span>
            <span>(${prod.reviewsCount} verified reviews)</span>
          </div>

          <div class="detail-price-box">
            <div class="price-block">
              <span class="price-desc">Complete Price</span>
              <span class="price-num">$${prod.price}</span>
            </div>
            <span class="discount-tag">Includes free standard lenses</span>
          </div>

          <p class="detail-desc">${prod.description}</p>

          <!-- Specifications Table -->
          <div class="specs-table">
            <div class="spec-item"><span class="spec-label">Frame Shape</span><span class="spec-value">${prod.shape}</span></div>
            <div class="spec-item"><span class="spec-label">Frame Type</span><span class="spec-value">${prod.frameType}</span></div>
            <div class="spec-item"><span class="spec-label">Material</span><span class="spec-value">${prod.material}</span></div>
            <div class="spec-item"><span class="spec-label">Frame Color</span><span class="spec-value">${prod.color}</span></div>
            <div class="spec-item"><span class="spec-label">Hinge Type</span><span class="spec-value">Flex hinges</span></div>
            <div class="spec-item"><span class="spec-label">Size</span><span class="spec-value">Medium (52-18-140)</span></div>
          </div>

          <!-- Purchase Controls -->
          <div class="purchase-options-card">
            <button class="btn btn-primary" id="detail-configure-lenses-cta" style="width: 100%; font-size: 1.05rem;">
              Select Lenses & Buy Now <i class="fa-solid fa-arrow-right"></i>
            </button>
            <div style="text-align: center; font-size: 0.8rem; color: var(--text-secondary);">
              <i class="fa-solid fa-truck-fast"></i> Free express shipping. 100 days zero-worry exchange guarantee.
            </div>
          </div>
        </div>

      </div>
    </div>
  `;

  // Bind Detail events
  bindDetailEvents(prod);
}

function bindDetailEvents(product) {
  const toggleVtoBtn = document.getElementById('toggle-vto-view-btn');
  const closeVtoBtn = document.getElementById('close-vto-view-btn');
  const mainProductView = document.getElementById('main-product-display');
  const vtoSandbox = document.getElementById('vto-sandbox-section');
  const canvas = document.getElementById('vto-canvas');
  
  // Toggle VTO Views
  if (toggleVtoBtn && closeVtoBtn) {
    toggleVtoBtn.addEventListener('click', () => {
      mainProductView.classList.add('hidden');
      vtoSandbox.classList.remove('hidden');
      loadVTOSandbox(product);
    });

    closeVtoBtn.addEventListener('click', () => {
      vtoSandbox.classList.add('hidden');
      mainProductView.classList.remove('hidden');
    });
  }

  // Wishlist Toggle
  const wishlistBtn = document.querySelector('.detail-wishlist-btn');
  if (wishlistBtn) {
    wishlistBtn.addEventListener('click', () => {
      toggleWishlist(product.id);
      const icon = wishlistBtn.querySelector('i');
      if (state.wishlist.includes(product.id)) {
        icon.className = 'fa-solid fa-heart text-danger';
      } else {
        icon.className = 'fa-regular fa-heart';
      }
    });
  }

  // Lens Wizard CTA
  const configureLensesBtn = document.getElementById('detail-configure-lenses-cta');
  if (configureLensesBtn) {
    configureLensesBtn.addEventListener('click', () => {
      openLensWizard(product.id);
    });
  }
}

// Loads VTO canvas and listeners
function loadVTOSandbox(product) {
  const canvas = document.getElementById('vto-canvas');
  const loader = document.getElementById('vto-loader');
  if (!canvas) return;

  const triggerVTO = async () => {
    if (loader) loader.classList.add('active');
    await initVirtualTryOn(
      canvas,
      models[activeModelIdx].src,
      product.svgTemplate,
      product.hexColor,
      product.lensColor,
      product.lensOpacity
    );
    if (loader) loader.classList.remove('active');
  };

  triggerVTO();

  // Model selection clicks
  document.querySelectorAll('.model-thumb-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.model-thumb-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeModelIdx = parseInt(btn.getAttribute('data-idx'));
      triggerVTO();
    });
  });

  // Custom User File Upload Try-On
  const uploadInput = document.getElementById('vto-user-upload');
  if (uploadInput) {
    uploadInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (file) {
        if (loader) loader.classList.add('active');
        document.querySelectorAll('.model-thumb-btn').forEach(b => b.classList.remove('active'));
        try {
          await handleUserFaceUpload(
            file,
            canvas,
            product.svgTemplate,
            product.hexColor,
            product.lensColor,
            product.lensOpacity
          );
        } catch (err) {
          alert("Could not load image. Make sure it's a valid portrait photograph.");
        }
        if (loader) loader.classList.remove('active');
      }
    });
  }

  // Fine-tuning buttons click
  document.querySelectorAll('.vto-fine-tuning button').forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.getAttribute('data-action');
      adjustVTO(action);
    });
  });
}


/* ==========================================================================
   Face Shape Finder Renderer
   ========================================================================== */
function renderFaceFinder() {
  const appRoot = document.getElementById('app-root');
  
  appRoot.innerHTML = `
    <div class="container face-finder-layout">
      <!-- Camera Scan View -->
      <div class="scanner-view-box">
        <canvas id="scanner-canvas-sim" style="width: 100%; height: 100%; object-fit: cover;"></canvas>
        
        <!-- Scanning indicator overlay -->
        <div class="scanner-mask-overlay" id="scanner-overlay-mask">
          <div class="face-oval-guide"></div>
          <div class="scan-laser-beam"></div>
        </div>
        
        <!-- Telemetry HUD -->
        <div class="scanner-status-badge" id="scanner-hud-badge">
          <i class="fa-solid fa-camera"></i> Camera Feed Off
        </div>
        
        <div class="scanner-controls">
          <button class="btn btn-primary" id="start-scan-btn">
            <i class="fa-solid fa-play"></i> Start Scanning Analyzer
          </button>
        </div>
      </div>

      <!-- Instructions & Results Info Panel -->
      <div class="scanner-info-panel">
        <div class="scanner-instructions" id="scanner-tutorial-card">
          <h3><i class="fa-solid fa-wand-magic-sparkles text-accent"></i> How does it work?</h3>
          <p>Finding the right frame shape starts with mapping your facial proportions. Our simulated face analyzer scans key landmark measurements to suggest matching frames.</p>
          <ul class="instruction-steps">
            <li><div class="step-num">1</div><div>Select a facial reference avatar (we will lock camera calibration to them).</div></li>
            <li><div class="step-num">2</div><div>Click <strong>Start Scanning Analyzer</strong> to sweeps laser calibrations.</div></li>
            <li><div class="step-num">3</div><div>Review your matched facial structure and unlock recommended filters instantly.</div></li>
          </ul>
          
          <div style="margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">
            <label style="font-size: 0.85rem; font-weight: 600; margin-bottom: 0.5rem; display: block;">Select Scan Reference Profile:</label>
            <div class="model-thumbnails">
              ${models.map((mod, idx) => `
                <button class="model-thumb-btn ${idx === activeModelIdx ? 'active' : ''}" id="scanner-face-thumb-${idx}" data-idx="${idx}">
                  <img src="${mod.src}" alt="${mod.name}">
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Scanning results (Hidden until completion) -->
        <div class="scanner-results-card" id="scanner-results-card">
          <div class="results-header-row">
            <div>
              <div style="font-size: 0.8rem; color: var(--text-muted); font-weight: 700; text-transform: uppercase;">Facial Contour Match</div>
              <h3 class="results-detected-shape" id="results-shape-title">Round Shape</h3>
            </div>
            <i class="fa-solid fa-face-smile text-accent" style="font-size: 2.5rem;"></i>
          </div>
          
          <p class="results-description" id="results-shape-desc">
            Round faces feature soft curves and smooth lines, with similar width and height. To create a flattering contrast, choose frames with sharp angles and clean structural lines.
          </p>
          
          <div class="recommendations-box">
            <div class="rec-title">Recommended Frames</div>
            <div class="rec-badges-grid" id="recommendations-badges">
              <span class="rec-badge">Rectangle</span>
              <span class="rec-badge">Wayfarer</span>
            </div>
          </div>
          
          <button class="btn btn-primary" id="shop-recommendations-cta" style="width: 100%;">
            Explore Recommended Frames <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      </div>
    </div>
  `;

  // Draw background reference face onto the canvas initially
  const canvas = document.getElementById('scanner-canvas-sim');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = canvas.getBoundingClientRect().width;
      canvas.height = canvas.getBoundingClientRect().height;
      
      const faceRatio = img.width / img.height;
      const canvasRatio = canvas.width / canvas.height;
      let drawW, drawH, drawX, drawY;
      if (faceRatio > canvasRatio) {
        drawW = canvas.height * faceRatio; drawH = canvas.height; drawX = (canvas.width - drawW) / 2; drawY = 0;
      } else {
        drawW = canvas.width; drawH = canvas.width / faceRatio; drawX = 0; drawY = (canvas.height - drawH) / 2;
      }
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
      ctx.fillStyle = "rgba(15, 23, 42, 0.4)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };
    img.src = models[activeModelIdx].src;
  }

  // Bind scanner buttons
  bindScannerEvents();
}

function bindScannerEvents() {
  const startBtn = document.getElementById('start-scan-btn');
  const canvas = document.getElementById('scanner-canvas-sim');
  const overlayMask = document.getElementById('scanner-overlay-mask');
  const hudBadge = document.getElementById('scanner-hud-badge');
  const tutorialCard = document.getElementById('scanner-tutorial-card');
  const resultsCard = document.getElementById('scanner-results-card');
  
  if (startBtn && canvas) {
    startBtn.addEventListener('click', () => {
      startBtn.classList.add('hidden');
      overlayMask.classList.add('scanning');
      hudBadge.classList.add('scanning');
      hudBadge.innerHTML = `<i class="fa-solid fa-circle-notch"></i> SCANNING CONTOURS...`;
      
      // Stop scanner if already running
      stopFaceScanner();
      
      // Run scanner animation
      initFaceScanner(canvas, models[activeModelIdx].src, (shape) => {
        // Complete Callback
        hudBadge.classList.remove('scanning');
        hudBadge.innerHTML = `<i class="fa-solid fa-circle-check text-success"></i> CONTOURS MATCHED`;
        overlayMask.classList.remove('scanning');
        
        // Render details based on shape
        displayScanResults(shape);
      });
    });
  }

  // Thumbnail clicks in Scanner setup
  document.querySelectorAll('[id^="scanner-face-thumb-"]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[id^="scanner-face-thumb-"]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeModelIdx = parseInt(btn.getAttribute('data-idx'));
      
      // Reset view to chosen face
      const img = new Image();
      img.onload = () => {
        canvas.width = canvas.getBoundingClientRect().width;
        canvas.height = canvas.getBoundingClientRect().height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = models[activeModelIdx].src;
    });
  });
}

function displayScanResults(shape) {
  const tutorialCard = document.getElementById('scanner-tutorial-card');
  const resultsCard = document.getElementById('scanner-results-card');
  const shapeTitle = document.getElementById('results-shape-title');
  const shapeDesc = document.getElementById('results-shape-desc');
  const badgesBox = document.getElementById('recommendations-badges');
  const shopCta = document.getElementById('shop-recommendations-cta');
  
  if (!resultsCard) return;

  tutorialCard.classList.add('hidden');
  resultsCard.classList.add('active');
  
  shapeTitle.innerText = `${shape} Face Contour`;
  
  let desc = "";
  let recs = [];
  
  switch(shape) {
    case 'Round':
      desc = "Round faces feature soft curves and smooth lines, with similar width and height. To create a flattering contrast, choose frames with sharp angles and clean structural lines like Rectangles or Wayfarers.";
      recs = ['Rectangle', 'Wayfarer'];
      break;
    case 'Square':
      desc = "Square faces have strong jawlines and broad foreheads. Balance your facial geometry with soft, circular shapes like Round or Aviator frames which add elegance and length.";
      recs = ['Round', 'Aviator'];
      break;
    case 'Oval':
      desc = "Oval faces are highly balanced with gently rounded contours. This shape suits almost any frame style! Go bold with Rectangles, Aviators, or classic Clubmaster browlines.";
      recs = ['Rectangle', 'Aviator', 'Clubmaster'];
      break;
    case 'Heart':
      desc = "Heart faces feature a broad forehead narrowing down to a delicate pointed chin. Select bottom-heavy frames or clean upward flaring structures like Cat-Eye and Round shapes.";
      recs = ['Cat-Eye', 'Round'];
      break;
  }
  
  shapeDesc.innerText = desc;
  badgesBox.innerHTML = recs.map(r => `<span class="rec-badge">${r}</span>`).join('');
  
  // CTA Shop Redirect with shape queries
  shopCta.onclick = () => {
    const query = recs.map(r => `shape=${encodeURIComponent(r)}`).join('&');
    window.location.hash = `#/shop?${query}`;
  };
}


/* ==========================================================================
   Lens Customization Wizard
   ========================================================================== */
function openLensWizard(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  
  // Reset Wizard State
  state.wizard.productId = productId;
  state.wizard.step = 1;
  state.wizard.lensType = lensTypes[0]; // default Zero Power
  state.wizard.lensPackage = lensPackages[0]; // default Standard Essential
  state.wizard.prescMode = "manual";
  
  // Update header text
  document.getElementById('wizard-product-title').innerText = `Customize Lenses | ${product.name}`;
  
  // Draw Step 1 items
  renderLensTypeOptions();
  
  // Draw Step 2 items
  renderLensPackageOptions();
  
  // Update modal views
  updateWizardPaneView();
  updateWizardFooterPricing();
  
  // Open modal overlay
  document.getElementById('wizard-modal-overlay').classList.add('active');
  document.body.style.overflow = "hidden"; // block scroll
}

function closeWizardModal() {
  document.getElementById('wizard-modal-overlay').classList.remove('active');
  document.body.style.overflow = "auto";
}

function renderLensTypeOptions() {
  const container = document.getElementById('lens-type-options');
  if (!container) return;
  
  container.innerHTML = lensTypes.map(lt => {
    const isActive = state.wizard.lensType?.id === lt.id ? 'active' : '';
    const sign = lt.extraPrice >= 0 ? '+' : '';
    return `
      <div class="wizard-option-card ${isActive}" data-id="${lt.id}">
        <div>
          <div class="wizard-option-title">${lt.name}</div>
          <div class="wizard-option-desc">${lt.description}</div>
        </div>
        <div class="wizard-option-price">${sign}$${lt.extraPrice}</div>
      </div>
    `;
  }).join('');
  
  // Bind clicks
  container.querySelectorAll('.wizard-option-card').forEach(card => {
    card.addEventListener('click', () => {
      const ltId = card.getAttribute('data-id');
      state.wizard.lensType = lensTypes.find(t => t.id === ltId);
      
      container.querySelectorAll('.wizard-option-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      
      updateWizardFooterPricing();
    });
  });
}

function renderLensPackageOptions() {
  const container = document.getElementById('lens-package-options');
  if (!container) return;
  
  container.innerHTML = lensPackages.map(lp => {
    const isActive = state.wizard.lensPackage?.id === lp.id ? 'active' : '';
    return `
      <div class="package-card ${isActive}" data-id="${lp.id}">
        <div>
          <div class="package-name">${lp.name}</div>
          <div class="package-index">${lp.index}</div>
          <div class="package-price">$${lp.price} <span>/ pair</span></div>
        </div>
        <ul class="package-features">
          ${lp.features.map(f => `<li><i class="fa-solid fa-circle-check"></i> ${f}</li>`).join('')}
        </ul>
      </div>
    `;
  }).join('');
  
  // Bind clicks
  container.querySelectorAll('.package-card').forEach(card => {
    card.addEventListener('click', () => {
      const lpId = card.getAttribute('data-id');
      state.wizard.lensPackage = lensPackages.find(p => p.id === lpId);
      
      container.querySelectorAll('.package-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      
      updateWizardFooterPricing();
    });
  });
}

function updateWizardPaneView() {
  const step = state.wizard.step;
  
  // Update fill bar
  const progressFill = document.getElementById('wizard-progress-fill');
  if (progressFill) {
    const maxSteps = (state.wizard.lensType?.id === 'lt-frameonly') ? 2 : 3;
    progressFill.style.width = `${(step / maxSteps) * 100}%`;
  }
  
  // Show active step container
  document.querySelectorAll('.wizard-step-pane').forEach((pane, idx) => {
    if (idx + 1 === step) {
      pane.classList.add('active');
    } else {
      pane.classList.remove('active');
    }
  });

  // Adjust Back button visibility
  const prevBtn = document.getElementById('wizard-prev-btn');
  if (prevBtn) {
    if (step === 1) {
      prevBtn.style.visibility = "hidden";
    } else {
      prevBtn.style.visibility = "visible";
    }
  }

  // Adjust Next/Add button label
  const nextBtn = document.getElementById('wizard-next-btn');
  if (nextBtn) {
    const maxSteps = (state.wizard.lensType?.id === 'lt-frameonly') ? 2 : 3;
    if (step === maxSteps) {
      nextBtn.innerHTML = `Add to Cart <i class="fa-solid fa-circle-plus"></i>`;
    } else {
      nextBtn.innerHTML = `Next Step <i class="fa-solid fa-arrow-right"></i>`;
    }
  }
}

function updateWizardFooterPricing() {
  const product = products.find(p => p.id === state.wizard.productId);
  const runningPriceLabel = document.getElementById('wizard-running-price');
  if (!product || !runningPriceLabel) return;
  
  let totalPrice = product.price;
  
  // Add lens type premium
  if (state.wizard.lensType) totalPrice += state.wizard.lensType.extraPrice;
  
  // Add lens package premium (if not frame only)
  if (state.wizard.lensType?.id !== 'lt-frameonly' && state.wizard.lensPackage) {
    totalPrice += state.wizard.lensPackage.price;
  }
  
  runningPriceLabel.innerText = `$${totalPrice.toFixed(2)}`;
}

function handleWizardBack() {
  if (state.wizard.step > 1) {
    state.wizard.step--;
    updateWizardPaneView();
  }
}

function handleWizardNext() {
  const step = state.wizard.step;
  const maxSteps = (state.wizard.lensType?.id === 'lt-frameonly') ? 2 : 3;
  
  if (step < maxSteps) {
    state.wizard.step++;
    updateWizardPaneView();
  } else {
    // We are on the final step -> Add item to Cart
    addItemToCart();
  }
}

// Prescription Mode setting
function setPrescriptionMode(mode) {
  state.wizard.prescMode = mode;
  
  const manualCard = document.getElementById('presc-mode-manual');
  const uploadCard = document.getElementById('presc-mode-upload');
  const manualForm = document.getElementById('presc-form-container');
  const uploadBox = document.getElementById('presc-upload-container');
  
  if (mode === "manual") {
    manualCard.classList.add('active');
    uploadCard.classList.remove('active');
    manualForm.classList.add('active');
    uploadBox.classList.remove('active');
  } else {
    uploadCard.classList.add('active');
    manualCard.classList.remove('active');
    uploadBox.classList.add('active');
    manualForm.classList.remove('active');
  }
}

// File uploads
function handleFileSelection(e) {
  const file = e.target.files[0];
  const status = document.getElementById('upload-status');
  if (file && status) {
    state.wizard.prescription.fileName = file.name;
    status.innerHTML = `<i class="fa-solid fa-circle-check"></i> Connected: ${file.name}`;
  }
}

// Add item to cart and sync
function addItemToCart() {
  const product = products.find(p => p.id === state.wizard.productId);
  if (!product) return;

  // Calculate final unit price
  let itemPrice = product.price;
  if (state.wizard.lensType) itemPrice += state.wizard.lensType.extraPrice;
  if (state.wizard.lensType?.id !== 'lt-frameonly' && state.wizard.lensPackage) {
    itemPrice += state.wizard.lensPackage.price;
  }

  // Populate prescription values if relevant
  let prescDetails = null;
  if (state.wizard.lensType?.id !== 'lt-frameonly') {
    if (state.wizard.prescMode === "manual") {
      prescDetails = {
        mode: "manual",
        od: {
          sph: document.getElementById('presc-od-sph').value,
          cyl: document.getElementById('presc-od-cyl').value,
          axis: document.getElementById('presc-od-axis').value || "0"
        },
        os: {
          sph: document.getElementById('presc-os-sph').value,
          cyl: document.getElementById('presc-os-cyl').value,
          axis: document.getElementById('presc-os-axis').value || "0"
        },
        pd: document.getElementById('presc-pd').value
      };
    } else {
      prescDetails = {
        mode: "upload",
        fileName: state.wizard.prescription.fileName || "prescription_slip.png"
      };
    }
  }

  // Check if identical item already in cart (same product, lens type, lens package, and prescription details)
  const cartItem = {
    id: `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    product: product,
    quantity: 1,
    lensType: state.wizard.lensType,
    lensPackage: state.wizard.lensType?.id !== 'lt-frameonly' ? state.wizard.lensPackage : null,
    prescription: prescDetails,
    unitPrice: itemPrice
  };

  state.cart.push(cartItem);
  localStorage.setItem('eye99_cart', JSON.stringify(state.cart));
  
  // Update header badges
  updateCartBadge();
  
  // Close modal wizard
  closeWizardModal();
  
  // Open cart drawer so user sees item was added
  openCartDrawer();
}

/* ==========================================================================
   Shopping Cart Rendering
   ========================================================================= */
function renderCartItems() {
  const container = document.getElementById('cart-items-container');
  const summaryBlock = document.getElementById('cart-summary-block');
  const checkoutBtn = document.getElementById('checkout-cta-btn');
  if (!container) return;

  if (state.cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty-state">
        <i class="fa-solid fa-bag-shopping"></i>
        <h4>Your bag is empty</h4>
        <p>Explore our premium eyeglasses catalog to add customized specs.</p>
        <a href="#/shop" class="btn btn-primary" onclick="closeCartDrawer()" style="margin-top: 1.5rem;">Start Shopping</a>
      </div>
    `;
    if (summaryBlock) summaryBlock.classList.add('hidden');
    return;
  }

  if (summaryBlock) summaryBlock.classList.remove('hidden');

  let itemsHtml = "";
  state.cart.forEach(item => {
    const prod = item.product;
    let svgHtml = prod.svgTemplate
      .replace(/currentColor/g, prod.hexColor)
      .replace(/lensColor/g, prod.lensColor)
      .replace(/lensOpacity/g, prod.lensOpacity);

    // Format custom attributes
    let metaText = `Type: ${item.lensType.name}`;
    if (item.lensPackage) {
      metaText += `<br>Lens: ${item.packageSpec || item.lensPackage.name} (${item.lensPackage.index})`;
    }

    // Prescription description
    let prescDescHtml = "";
    if (item.prescription) {
      if (item.prescription.mode === "manual") {
        prescDescHtml = `<div class="cart-item-prescription-summary">Prescription: OD SPH ${item.prescription.od.sph} / OS SPH ${item.prescription.os.sph}</div>`;
      } else {
        prescDescHtml = `<div class="cart-item-prescription-summary"><i class="fa-solid fa-file-invoice"></i> Prescription uploaded</div>`;
      }
    }

    itemsHtml += `
      <div class="cart-item">
        <div class="cart-item-image">
          ${svgHtml}
        </div>
        <div class="cart-item-details">
          <div class="cart-item-name">${prod.name}</div>
          <div class="cart-item-meta">${metaText}</div>
          ${prescDescHtml}
          <div class="cart-item-bottom">
            <div class="qty-selector">
              <button class="qty-btn cart-qty-minus" data-id="${item.id}"><i class="fa-solid fa-minus"></i></button>
              <span class="qty-val">${item.quantity}</span>
              <button class="qty-btn cart-qty-plus" data-id="${item.id}"><i class="fa-solid fa-plus"></i></button>
            </div>
            <div class="cart-item-price">$${(item.unitPrice * item.quantity).toFixed(2)}</div>
          </div>
        </div>
        <button class="remove-cart-item-btn" data-id="${item.id}"><i class="fa-solid fa-trash-can"></i></button>
      </div>
    `;
  });

  container.innerHTML = itemsHtml;
  
  // Calculate total price
  const subtotal = state.cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
  document.getElementById('cart-subtotal').innerText = `$${subtotal.toFixed(2)}`;
  document.getElementById('cart-total').innerText = `$${subtotal.toFixed(2)}`;

  // Bind cart drawer clicks
  bindCartDrawerEvents();
}

function bindCartDrawerEvents() {
  // Qty plus
  document.querySelectorAll('.cart-qty-plus').forEach(btn => {
    btn.addEventListener('click', () => {
      const itemId = btn.getAttribute('data-id');
      const item = state.cart.find(i => i.id === itemId);
      if (item) {
        item.quantity++;
        localStorage.setItem('eye99_cart', JSON.stringify(state.cart));
        updateCartBadge();
        renderCartItems();
      }
    });
  });

  // Qty minus
  document.querySelectorAll('.cart-qty-minus').forEach(btn => {
    btn.addEventListener('click', () => {
      const itemId = btn.getAttribute('data-id');
      const item = state.cart.find(i => i.id === itemId);
      if (item && item.quantity > 1) {
        item.quantity--;
        localStorage.setItem('eye99_cart', JSON.stringify(state.cart));
        updateCartBadge();
        renderCartItems();
      }
    });
  });

  // Remove Item
  document.querySelectorAll('.remove-cart-item-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const itemId = btn.getAttribute('data-id');
      state.cart = state.cart.filter(i => i.id !== itemId);
      localStorage.setItem('eye99_cart', JSON.stringify(state.cart));
      updateCartBadge();
      renderCartItems();
    });
  });
}


/* ==========================================================================
   Checkout Flow Rendering
   ========================================================================= */
function renderCheckout() {
  const appRoot = document.getElementById('app-root');
  
  if (state.cart.length === 0) {
    appRoot.innerHTML = `
      <div class="container" style="text-align: center; padding: 6rem 2rem;">
        <i class="fa-solid fa-basket-shopping text-accent" style="font-size: 4rem; margin-bottom: 1.5rem;"></i>
        <h2>Your Shopping Cart is Empty</h2>
        <p style="color: var(--text-secondary); margin-bottom: 2rem;">Add frame packages to your cart before proceeding to checkouts.</p>
        <a href="#/shop" class="btn btn-primary">Go to Catalog</a>
      </div>
    `;
    return;
  }

  // Calculate Subtotals
  const total = state.cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
  
  // Render checkout structure
  appRoot.innerHTML = `
    <div class="container checkout-layout">
      <!-- Checkout Wizard forms -->
      <div class="checkout-wizard-box" id="checkout-wizard-forms">
        <!-- Steps Navigator bar -->
        <div class="checkout-steps-nav">
          <div class="checkout-step-indicator active" id="ch-step-nav-1">
            <div class="checkout-step-number">1</div>
            <div class="checkout-step-name">Shipping</div>
          </div>
          <div class="checkout-step-indicator" id="ch-step-nav-2">
            <div class="checkout-step-number">2</div>
            <div class="checkout-step-name">Payment</div>
          </div>
          <div class="checkout-step-indicator" id="ch-step-nav-3">
            <div class="checkout-step-number">3</div>
            <div class="checkout-step-name">Confirmation</div>
          </div>
        </div>

        <!-- Panes -->
        <!-- Step 1: Shipping Details Form -->
        <div class="checkout-pane active" id="ch-pane-1">
          <h3 style="font-size: 1.4rem; margin-bottom: 1.5rem;">Delivery Shipping Address</h3>
          <form id="shipping-details-form" onsubmit="event.preventDefault(); nextCheckoutStep();">
            <div class="form-grid">
              <div class="form-group full-width">
                <label for="ship-name">Full Name</label>
                <input type="text" id="ship-name" required placeholder="e.g. John Doe">
              </div>
              <div class="form-group">
                <label for="ship-email">Email Address</label>
                <input type="email" id="ship-email" required placeholder="e.g. john@example.com">
              </div>
              <div class="form-group">
                <label for="ship-phone">Phone Number</label>
                <input type="tel" id="ship-phone" required placeholder="e.g. +1 555-0199">
              </div>
              <div class="form-group full-width">
                <label for="ship-addr">Street Address</label>
                <input type="text" id="ship-addr" required placeholder="Apartment, suite, unit, building, street...">
              </div>
              <div class="form-group">
                <label for="ship-city">City</label>
                <input type="text" id="ship-city" required placeholder="e.g. Los Angeles">
              </div>
              <div class="form-group">
                <label for="ship-zip">Zip / Postal Code</label>
                <input type="text" id="ship-zip" required placeholder="e.g. 90001">
              </div>
            </div>
            
            <div class="checkout-pane-footer">
              <span style="visibility: hidden;"></span> <!-- spacer -->
              <button type="submit" class="btn btn-primary">Proceed to Payment <i class="fa-solid fa-arrow-right"></i></button>
            </div>
          </form>
        </div>

        <!-- Step 2: Payment Details Form -->
        <div class="checkout-pane" id="ch-pane-2">
          <h3 style="font-size: 1.4rem; margin-bottom: 1.5rem;">Secure Payment Method</h3>
          
          <div class="payment-selector">
            <div class="payment-choice-card active" id="pay-mode-card">
              <i class="fa-regular fa-credit-card"></i>
              <div>Credit/Debit Card</div>
            </div>
            <div class="payment-choice-card" id="pay-mode-upi">
              <i class="fa-solid fa-qrcode"></i>
              <div>UPI (Scan QR Code)</div>
            </div>
          </div>

          <!-- Card Form -->
          <form id="payment-card-form" onsubmit="event.preventDefault(); completeOrderPayment();">
            <div class="form-grid" id="card-inputs-grid">
              <div class="form-group full-width">
                <label for="card-holder">Cardholder Name</label>
                <input type="text" id="card-holder" required placeholder="e.g. John Doe">
              </div>
              <div class="form-group full-width">
                <label for="card-number">Card Number</label>
                <input type="text" id="card-number" required placeholder="1111-2222-3333-4444" pattern="^[0-9\\s]{13,19}$">
              </div>
              <div class="form-group">
                <label for="card-expiry">Expiration Date</label>
                <input type="text" id="card-expiry" required placeholder="MM/YY" pattern="^[0-9]{2}/[0-9]{2}$">
              </div>
              <div class="form-group">
                <label for="card-cvv">Security Code (CVV)</label>
                <input type="password" id="card-cvv" required placeholder="123" pattern="^[0-9]{3,4}$">
              </div>
            </div>

            <!-- UPI Scan layout (Hidden initially) -->
            <div class="upi-qr-container hidden" id="upi-scan-container">
              <div class="qr-code-box">
                <i class="fa-solid fa-qrcode"></i>
              </div>
              <p style="font-weight: 700; margin-bottom: 0.25rem;">Scan QR code using UPI App</p>
              <p style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 1.5rem;">Works with Google Pay, PhonePe, Paytm, BHIM</p>
              <button type="button" class="btn btn-primary" onclick="completeOrderPayment();" style="font-size: 0.85rem; padding: 0.6rem 1.5rem;">
                Confirm UPI Payment Received <i class="fa-solid fa-circle-check"></i>
              </button>
            </div>

            <div class="checkout-pane-footer">
              <button type="button" class="btn btn-secondary" onclick="prevCheckoutStep()"><i class="fa-solid fa-arrow-left"></i> Back</button>
              <button type="submit" class="btn btn-primary" id="card-submit-btn">Place Order ($${total.toFixed(2)}) <i class="fa-solid fa-shield-halved"></i></button>
            </div>
          </form>
        </div>

        <!-- Step 3: Success Confirmation -->
        <div class="checkout-pane" id="ch-pane-3">
          <div class="success-screen">
            <div class="success-icon-wrapper">
              <i class="fa-solid fa-check"></i>
            </div>
            <h1>Order Confirmed!</h1>
            <p>Thank you for choosing eye99. Your eyewear is being processed by our laboratory technicians and will ship soon.</p>
            
            <div class="order-info-card">
              <div class="order-info-row"><span>Order ID</span><span id="success-order-id">#99-1837482</span></div>
              <div class="order-info-row"><span>Shipping Carrier</span><span>DHL Express (Free)</span></div>
              <div class="order-info-row"><span>Estimated Arrival</span><span id="success-delivery-date">May 29, 2026</span></div>
              <div class="order-info-row"><span>Amount Paid</span><span id="success-total-price">$0.00</span></div>
            </div>

            <a href="#/" class="btn btn-primary" style="padding: 0.9rem 2.5rem;">Go Back to Homepage <i class="fa-solid fa-house"></i></a>
          </div>
        </div>

      </div>

      <!-- Checkout sidebar order items summary -->
      <div class="checkout-summary-box">
        <h3>Order Summary</h3>
        <div class="checkout-summary-list">
          ${state.cart.map(item => {
            const p = item.product;
            return `
              <div class="checkout-summary-item">
                <div class="summary-item-left">
                  <div class="summary-item-title">${p.name} <span class="text-accent">x${item.quantity}</span></div>
                  <div class="summary-item-subtitle">${item.lensType.name} ${item.lensPackage ? `| ${item.lensPackage.name}` : ''}</div>
                </div>
                <div class="summary-item-price">$${(item.unitPrice * item.quantity).toFixed(2)}</div>
              </div>
            `;
          }).join('')}
        </div>
        
        <div class="summary-row" style="margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">
          <span>Subtotal</span>
          <span>$${total.toFixed(2)}</span>
        </div>
        <div class="summary-row">
          <span>Shipping & Handling</span>
          <span style="color: var(--success); font-weight: 600;">FREE</span>
        </div>
        <div class="summary-row total" style="margin-top: 0.75rem; font-size: 1.2rem; font-weight: 800; border-top: 2px solid var(--text-primary); padding-top: 0.75rem;">
          <span>Grand Total</span>
          <span class="text-accent">$${total.toFixed(2)}</span>
        </div>
      </div>
    </div>
  `;

  // Bind payment selectors
  bindCheckoutEvents();
}

function bindCheckoutEvents() {
  const payCardBtn = document.getElementById('pay-mode-card');
  const payUpiBtn = document.getElementById('pay-mode-upi');
  const cardGrid = document.getElementById('card-inputs-grid');
  const upiContainer = document.getElementById('upi-scan-container');
  const cardSubmitBtn = document.getElementById('card-submit-btn');

  if (payCardBtn && payUpiBtn) {
    payCardBtn.addEventListener('click', () => {
      payCardBtn.classList.add('active');
      payUpiBtn.classList.remove('active');
      cardGrid.classList.remove('hidden');
      upiContainer.classList.add('hidden');
      if (cardSubmitBtn) cardSubmitBtn.classList.remove('hidden');
      
      // Make input fields required again
      document.querySelectorAll('#card-inputs-grid input').forEach(input => input.required = true);
    });

    payUpiBtn.addEventListener('click', () => {
      payUpiBtn.classList.add('active');
      payCardBtn.classList.remove('active');
      cardGrid.classList.add('hidden');
      upiContainer.classList.remove('hidden');
      if (cardSubmitBtn) cardSubmitBtn.classList.add('hidden');
      
      // Remove input fields requirement to bypass browser form verification
      document.querySelectorAll('#card-inputs-grid input').forEach(input => input.required = false);
    });
  }
}

function prevCheckoutStep() {
  if (state.checkout.step > 1) {
    state.checkout.step--;
    updateCheckoutStepsView();
  }
}

function nextCheckoutStep() {
  if (state.checkout.step < 2) {
    state.checkout.step++;
    updateCheckoutStepsView();
  }
}

function updateCheckoutStepsView() {
  const step = state.checkout.step;
  
  // Update indicator active class
  document.querySelectorAll('.checkout-step-indicator').forEach((ind, idx) => {
    const sNum = idx + 1;
    ind.classList.remove('active', 'completed');
    if (sNum === step) {
      ind.classList.add('active');
    } else if (sNum < step) {
      ind.classList.add('completed');
    }
  });

  // Display active pane
  document.querySelectorAll('.checkout-pane').forEach((pane, idx) => {
    if (idx + 1 === step) {
      pane.classList.add('active');
    } else {
      pane.classList.remove('active');
    }
  });
}

window.prevCheckoutStep = prevCheckoutStep;
window.nextCheckoutStep = nextCheckoutStep;

// Completes payment simulation
function completeOrderPayment() {
  // Capture total
  const total = state.cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
  
  // Set delivery receipt parameters
  document.getElementById('success-total-price').innerText = `$${total.toFixed(2)}`;
  
  // Generate random order ID
  const orderId = `#99-${Math.floor(1000000 + Math.random() * 9000000)}`;
  document.getElementById('success-order-id').innerText = orderId;
  
  // Set delivery date (today + 5 days)
  const delivery = new Date();
  delivery.setDate(delivery.getDate() + 5);
  const options = { month: 'long', day: 'numeric', year: 'numeric' };
  document.getElementById('success-delivery-date').innerText = delivery.toLocaleDateString('en-US', options);

  // Clear Cart from State and localstorage
  state.cart = [];
  localStorage.removeItem('eye99_cart');
  updateCartBadge();

  // Advance checkout to Step 3 (Confirmation)
  state.checkout.step = 3;
  updateCheckoutStepsView();
}

window.completeOrderPayment = completeOrderPayment;

// Kickoff
window.addEventListener('DOMContentLoaded', initApp);

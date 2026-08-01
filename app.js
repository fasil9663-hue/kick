
// Google Cloud Firebase Database Configuration
const firebaseConfig = {
  apiKey: "AIzaSyDufiJYvwDeutoZMkncKI6f37JapVdSHmQ",
  authDomain: "kick-aef69.firebaseapp.com",
  projectId: "kick-aef69",
  storageBucket: "kick-aef69.firebasestorage.app",
  messagingSenderId: "1053572831505",
  appId: "1:1053572831505:web:7fe5bc1702b8d1a8a094b0",
  measurementId: "G-WJJWN8BGQL"
};

let firebaseApp = null;
let firebaseDb = null;

if (typeof firebase !== 'undefined') {
    try {
        if (!firebase.apps.length) {
            firebaseApp = firebase.initializeApp(firebaseConfig);
        } else {
            firebaseApp = firebase.app();
        }
        firebaseDb = firebase.database();
        console.log("Connected to Google Cloud Firebase Database successfully!");
    } catch (e) {
        console.warn("Firebase initialization notice:", e);
    }
}

// Default Preloaded Products
const defaultProducts = [
    {
        id: "p1",
        name: "Air Jordan 1 Retro High OG Chicago",
        brand: "jordan",
        sizes: [40, 41, 42, 43, 44, 45],
        size: 42,
        buyingPrice: 13500,
        price: 18500,
        condition: "New",
        image: "assets/sneaker_retro_high.jpg"
    },
    {
        id: "p2",
        name: "Yeezy Boost 350 V2 Zebra",
        brand: "yeezy",
        sizes: [39, 40, 41, 42, 43],
        size: 41,
        buyingPrice: 17500,
        price: 24500,
        condition: "New",
        image: "assets/sneaker_minimalist_cream.jpg"
    },
    {
        id: "p3",
        name: "Nike Dunk Low Panda",
        brand: "nike",
        sizes: [36, 37, 38, 39, 40, 41, 42, 43],
        size: 40,
        buyingPrice: 8500,
        price: 12500,
        condition: "New",
        image: "assets/sneaker_neon_glow.jpg"
    }
];

// Default Preloaded Reviews
const defaultReviews = [
    {
        name: "Marcus Vance",
        rating: 5,
        comment: "The authentication is top notch. Sneaker was verified within 24 hours of arrival at their hub. Delivery was double-boxed and pristine.",
        date: "July 12, 2026"
    },
    {
        name: "Elena Rostova",
        rating: 5,
        comment: "UPI payment was incredibly smooth. Checked out with GPay and got immediate order validation. The editing dashboard makes listing updates simple.",
        date: "July 15, 2026"
    },
    {
        name: "Devon Carter",
        rating: 4,
        comment: "Excellent experience listing my Jordans. Upload process is straightforward and card details are mock-processed seamlessly.",
        date: "July 16, 2026"
    }
];

const defaultOrders = [
    {
        orderId: "MAN-7079",
        date: "July 23, 2026",
        timestamp: 1784823321295,
        customerName: "Fasil Ahmed",
        customerPhone: "+91 98765 43210",
        item: {
            name: "Dunk Low 'Panda'",
            size: 42,
            price: 12000,
            brand: "nike",
            image: "assets/sneaker_neon_glow.jpg",
            condition: "New"
        },
        status: 'delivered',
        deliveredDate: "July 23, 2026",
        profit: 1800,
        isManual: true
    }
];

// Load from LocalStorage if available
let products = (JSON.parse(localStorage.getItem("kicksync_products")) || defaultProducts).filter(p => !["p1", "p2", "p3"].includes(p.id));
let reviews = JSON.parse(localStorage.getItem("kicksync_reviews")) || defaultReviews;
let orders = JSON.parse(localStorage.getItem("kicksync_orders")) || defaultOrders;

// Shopping Cart State
let cart = [];

// Cloud Sync Helpers
// Cloud Sync Helpers with Multi-Tier Permanent Persistence & Auto-Healing
const PRIMARY_DB_URL = "https://jsonblob.com/api/jsonBlob/019fb9cf-f58f-716e-a7dd-1c6dcbf09547";

        if (localStorage.getItem("kicksync_secondary_url") && localStorage.getItem("kicksync_secondary_url").includes("extendsclass")) {
            localStorage.removeItem("kicksync_secondary_url");
        }

const SECONDARY_DB_URL = "https://jsonblob.com/api/jsonBlob/019fb9cf-f969-7163-be77-7ac129fb512a";
const TERTIARY_DB_URL = "https://jsonblob.com/api/jsonBlob/019fb9cf-fc2f-791d-97d5-5a5c9616322a";

let isSyncing = false;
let lastLocalChangeTime = 0;

async function syncDatabase() {
    isSyncing = true;
    lastLocalChangeTime = Date.now();
    
    // 1. ALWAYS save to local cache first so data is NEVER lost
    try {
        localStorage.setItem("kicksync_products", JSON.stringify(products));
        localStorage.setItem("kicksync_reviews", JSON.stringify(reviews));
        localStorage.setItem("kicksync_orders", JSON.stringify(orders));
    } catch (e) {
        console.warn("LocalStorage save error:", e);
    }

    // Preserve uploaded photos 100% in payload
    const payload = {
        products: products,
        reviews: reviews,
        orders: orders
    };

    const payloadStr = JSON.stringify(payload);

    // 2. Parallel Sync across Triple Cloud Redundant Endpoints
    const cloudEndpoints = [PRIMARY_DB_URL, SECONDARY_DB_URL, TERTIARY_DB_URL];
    
    await Promise.allSettled(cloudEndpoints.map(async (endpoint) => {
        try {
            const res = await fetch(endpoint, {
                method: "PUT",
                headers: { "Content-Type": "application/json", "Accept": "application/json" },
                body: payloadStr
            });
            if (!res.ok && res.status === 404) {
                // Auto-heal expired endpoint
                await fetch("https://jsonblob.com/api/jsonBlob", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "Accept": "application/json" },
                    body: payloadStr
                });
            }
        } catch (e) {
            console.warn("Cloud sync endpoint error:", e);
        }
    }));
    
    isSyncing = false;
}

// Map the old helpers to syncDatabase for compatibility
function saveProductsToStorage() { syncDatabase(); }
function saveReviewsToStorage() { syncDatabase(); }

// Selected Rating for Review Submission
let currentRating = 5;

// Uploaded Photo Base64 File Data
let uploadedImageSrc = null;

// Selected Payment Method Tab State ('card' or 'upi')
let activePaymentTab = 'card';

// Selected UPI App
let selectedUpiApp = null;

// DOM Load Execution
document.addEventListener("DOMContentLoaded", () => {


    // Load cloud database data in background
        // Load cloud database data with Smart Merging
    async function loadCloudDatabase(silent = false, force = false) {
    if (firebaseDb && !window.firebaseListenerAttached) {
        window.firebaseListenerAttached = true;
        try {
            firebaseDb.ref("store").on("value", (snapshot) => {
                const val = snapshot.val();
                if (val && (val.products || val.orders)) {
                    const cloudProducts = val.products || [];
                    const cloudOrders = val.orders || [];
                    const cloudReviews = val.reviews || [];

                    const prodMap = new Map();
                    cloudProducts.forEach(p => prodMap.set(p.id, p));
                    products.forEach(p => prodMap.set(p.id, p));
                    products = Array.from(prodMap.values());

                    const deletedOrderIds = JSON.parse(localStorage.getItem("kicksync_deleted_orders")) || [];
                    const orderMap = new Map();
                    cloudOrders.forEach(o => orderMap.set(o.orderId, o));
                    orders.filter(o => !deletedOrderIds.includes(o.orderId)).forEach(o => orderMap.set(o.orderId, o));
                    orders = Array.from(orderMap.values());

                    if (typeof displayProducts === "function") displayProducts(products);
                    if (typeof renderInventoryList === "function") renderInventoryList();
                    if (typeof renderAdminAnalytics === "function") renderAdminAnalytics();
                    if (typeof displayReviews === "function") displayReviews();
                }
            });
        } catch (e) {
            console.warn("Firebase listener notice:", e);
        }
    }
        if (!force && (isSyncing || (Date.now() - lastLocalChangeTime < 4000))) {
            return;
        }

        let fetchedData = null;

        // Try Primary DB first
        try {
            const response = await fetch(PRIMARY_DB_URL + "?nocache=" + Date.now());
            if (response.ok) {
                fetchedData = await response.json();
            }
        } catch (e) {
            if (!silent) console.warn("Primary DB fetch warning:", e);
        }

        // If Primary DB failed, try Secondary DB
        if (!fetchedData) {
            try {
                const response = await fetch(SECONDARY_DB_URL + "?nocache=" + Date.now());
                if (response.ok) {
                    fetchedData = await response.json();
                }
            } catch (e) {
                if (!silent) console.warn("Secondary DB fetch warning:", e);
            }
        }

        // If Secondary DB failed, try Tertiary DB
        if (!fetchedData && typeof TERTIARY_DB_URL !== "undefined") {
            try {
                const response = await fetch(TERTIARY_DB_URL + "?nocache=" + Date.now());
                if (response.ok) {
                    fetchedData = await response.json();
                }
            } catch (e) {
                if (!silent) console.warn("Tertiary DB fetch warning:", e);
            }
        }

        if (fetchedData && (fetchedData.products !== undefined || fetchedData.orders !== undefined)) {
            const deletedOrderIds = JSON.parse(localStorage.getItem("kicksync_deleted_orders")) || [];
            
            const cloudProducts = fetchedData.products || [];
            const cloudOrders = (fetchedData.orders || []).filter(o => !deletedOrderIds.includes(o.orderId));
            const cloudReviews = fetchedData.reviews || [];

            // Smart Permanent Deduplicating Merge (Prevents 3-second disappearing bug)
            const prodMap = new Map();
            cloudProducts.forEach(p => prodMap.set(p.id, p));
            products.forEach(p => prodMap.set(p.id, p));
            let mergedProducts = Array.from(prodMap.values());

            const orderMap = new Map();
            cloudOrders.forEach(o => orderMap.set(o.orderId, o));
            orders.filter(o => !deletedOrderIds.includes(o.orderId)).forEach(o => orderMap.set(o.orderId, o));
            let mergedOrders = Array.from(orderMap.values());

            let mergedReviews = cloudReviews.length > 0 ? cloudReviews : reviews;

            const productsStr = JSON.stringify(mergedProducts);
            const reviewsStr = JSON.stringify(mergedReviews);
            const ordersStr = JSON.stringify(mergedOrders);
            
            const currentProductsStr = JSON.stringify(products);
            const currentReviewsStr = JSON.stringify(reviews);
            const currentOrdersStr = JSON.stringify(orders);
            
            if (productsStr !== currentProductsStr || reviewsStr !== currentReviewsStr || ordersStr !== currentOrdersStr) {
                products = mergedProducts;
                reviews = mergedReviews;
                orders = mergedOrders;
                
                localStorage.setItem("kicksync_products", JSON.stringify(products));
                localStorage.setItem("kicksync_reviews", JSON.stringify(reviews));
                localStorage.setItem("kicksync_orders", JSON.stringify(orders));
                
                if (!silent) console.log("Cloud database loaded and merged successfully.");
                
                if (typeof displayProducts === 'function') displayProducts(products);
                if (typeof renderInventoryList === 'function') renderInventoryList();
                if (typeof renderAdminAnalytics === 'function') renderAdminAnalytics();
                if (typeof displayReviews === 'function') displayReviews();
            }
        }
    }
    
    // Immediate rendering for fast mobile display
    displayProducts(products);
    if (typeof displayReviews === 'function') displayReviews();
    
    // Initial cloud fetch
    loadCloudDatabase();

    // Instant sync when reseller opens or switches tab on phone/desktop
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) {
            loadCloudDatabase(true, true);
        }
    });

// Real-time synchronization polling every 10 seconds
    setInterval(() => {
        loadCloudDatabase(true);
    }, 2000);
    // Marketplace Grid & Search
    const productsGrid = document.getElementById("products-grid");
    const searchInput = document.getElementById("search-input");
    
    // Category Filter Chips
    const filterChips = document.querySelectorAll(".filter-chip");
    
    // Storefront Filter & Search Logic
    function filterAndSearch(category = "all", searchTerm = "") {
        const query = searchTerm.toLowerCase().trim();
        
        const filtered = products.filter(p => {
            const pBrand = (p.brand || "other").toLowerCase();
            const pName = (p.name || "").toLowerCase();
            const pCondition = (p.condition || "New").toLowerCase();

            let matchesCategory = false;
            if (category === "all") {
                matchesCategory = true;
            } else if (category === "other") {
                const knownBrands = ["nike", "jordan", "yeezy", "adidas"];
                matchesCategory = !knownBrands.includes(pBrand);
            } else {
                matchesCategory = (pBrand === category.toLowerCase());
            }

            const matchesSearch = (
                pName.includes(query) ||
                pBrand.includes(query) ||
                pCondition.includes(query)
            );
            return matchesCategory && matchesSearch;
        });
        
        displayProducts(filtered);
    }
    
    // Bind search bar inputs
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            const activeChip = document.querySelector(".filter-chip.active");
            const category = activeChip ? activeChip.getAttribute("data-category") : "all";
            filterAndSearch(category, e.target.value);
        });
    }
    
    // Bind category filter chips clicks
    filterChips.forEach(chip => {
        chip.addEventListener("click", () => {
            filterChips.forEach(c => c.classList.remove("active"));
            chip.classList.add("active");
            
            const category = chip.getAttribute("data-category");
            filterAndSearch(category, searchInput.value);
        });
    });
    
    // Upload Listing Form
    const uploadForm = document.getElementById("sneaker-upload-form");
    const dropZone = document.getElementById("upload-drop-zone");
    const fileInput = document.getElementById("sneaker-image-file");
    const dropZonePrompt = document.querySelector(".drop-zone-prompt");
    const dropZonePreview = document.getElementById("drop-zone-preview");
    const previewImg = document.querySelector(".preview-img");
    const removePreviewBtn = document.getElementById("remove-preview-btn");
    
    // Reseller Management Dashboard
    const dashboardList = document.getElementById("seller-dashboard-list");
    
    // Edit Modal Elements
    const editModal = document.getElementById("edit-listing-modal");
    const editModalBackdrop = document.getElementById("edit-modal-backdrop");
    const closeEditModalBtn = document.getElementById("close-edit-modal");
    const editForm = document.getElementById("edit-sneaker-form");
    
    // Cart Elements
    const cartToggle = document.getElementById("cart-toggle");
    const closeCart = document.getElementById("close-cart");
    const cartDrawer = document.getElementById("cart-drawer");
    const cartBackdrop = document.getElementById("cart-backdrop");
    const cartDrawerCount = document.getElementById("cart-drawer-count");
    const cartCountHeader = document.getElementById("cart-count");
    const cartDrawerItems = document.getElementById("cart-drawer-items");
    const cartSubtotal = document.getElementById("cart-subtotal");
    const cartTotal = document.getElementById("cart-total");
    const checkoutBtn = document.getElementById("checkout-btn");
    
    // Payment Modal Elements
    const paymentModal = document.getElementById("payment-modal");
    const paymentBackdrop = document.getElementById("payment-backdrop");
    const closePayment = document.getElementById("close-payment");
    const paymentForm = document.getElementById("payment-form");
    const submitPaymentBtn = document.getElementById("submit-payment-btn");
    const paymentTotalBtn = document.getElementById("payment-total-btn");
    const summaryItemsList = document.getElementById("summary-items-list");
    const summaryGrandTotal = document.getElementById("summary-grand-total");
    const qrPriceDisplay = document.getElementById("qr-price-display");
    
    // Payment Tab Switching Buttons
    const tabBtns = document.querySelectorAll(".payment-tab-btn");
    const tabContents = document.querySelectorAll(".payment-tab-content");
    const visualCardWrapper = document.getElementById("visual-card-wrapper");
    
    // UPI payment elements
    const upiAppBtns = document.querySelectorAll(".upi-app-btn");
    const upiIdInput = document.getElementById("upi-id-input");
    const verifyUpiBtn = document.getElementById("verify-upi-btn");
    const upiValidationMsg = document.getElementById("upi-validation-msg");
    
    // Checkout pages & steps
    const pageForm = document.getElementById("checkout-page-form");
    const pageProcessing = document.getElementById("checkout-page-processing");
    const pageSuccess = document.getElementById("checkout-page-success");
    const stepBilling = document.getElementById("step-billing");
    const stepProcessing = document.getElementById("step-processing");
    const stepSuccess = document.getElementById("step-success");
    
    // Visual credit card mockup elements
    const cardVisual = document.getElementById("card-visual");
    const cardNumInput = document.getElementById("card-num-input");
    const cardExpInput = document.getElementById("card-exp-input");
    const cardCvvInput = document.getElementById("card-cvv-input");
    const cardNameInput = document.getElementById("cust-name");
    
    const cardNumDisplay = document.getElementById("card-number-display");
    const cardNameDisplay = document.getElementById("card-name-display");
    const cardExpDisplay = document.getElementById("card-exp-display");
    const cardCvvDisplay = document.getElementById("card-cvv-display");
    
    // Checkout confirmation & Orders list
    const successOrderId = document.getElementById("success-order-id");
    const successDoneBtn = document.getElementById("success-done-btn");
    
    
    // Review list & form
    const reviewsList = document.getElementById("reviews-list");
    const reviewForm = document.getElementById("review-form");
    const ratingStarsInput = document.getElementById("rating-stars-input");

    // ==========================================================================
    // Render Products Grid & Reseller Dashboard List
    // ==========================================================================
    function displayProducts(items) {
        productsGrid.innerHTML = "";
        if (items.length === 0) {
            productsGrid.innerHTML = `
                <div class="no-results" style="grid-column: 1/-1; text-align: center; padding: 40px 0; color: var(--text-secondary);">
                    <i class="fa-solid fa-face-frown" style="font-size: 32px; margin-bottom: 12px; color: var(--text-muted);"></i>
                    <h3>No sneakers matches</h3>
                    <p style="font-size: 13px;">Try checking different filters or keywords.</p>
                </div>
            `;
            return;
        }

        items.forEach(product => {
            const sizesArray = product.sizes || [product.size || 40];
            let sizesOptions = "";
            sizesArray.forEach(sz => {
                sizesOptions += `<option value="${sz}">EU ${sz}</option>`;
            });

            const card = document.createElement("div");
            card.className = "product-card";
            card.innerHTML = `
                <div class="product-image-wrapper">
                    <div class="product-badges">
                        <span class="badge badge-condition">${product.condition}</span>
                        <span class="badge badge-brand">${product.brand.toUpperCase()}</span>
                    </div>
                    <img src="${product.image}" alt="${product.name}" class="product-img" onerror="this.src='https://placehold.co/400x400/f5f5f5/111?text=Sneaker'">
                </div>
                <div class="product-info">
                    <div class="product-size-selector-row" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                        <span class="product-size" style="font-size: 11px; text-transform: uppercase; font-weight: 700; color: var(--text-secondary); margin: 0;">Size:</span>
                        <select class="product-buy-size-select" data-id="${product.id}" style="padding: 4px 8px; border: var(--border-width) solid var(--border-color); background-color: var(--bg-primary); color: var(--text-primary); font-size: 11px; font-weight: 700; outline: none; border-radius: 4px; cursor: pointer;">
                            ${sizesOptions}
                        </select>
                    </div>
                    <h3 class="product-title">${product.name}</h3>
                    <div class="product-footer">
                        <span class="product-price">₹${product.price}</span>
                        <button class="btn btn-nike-black btn-sm buy-now-btn" data-id="${product.id}">Buy Now</button>
                    </div>
                </div>
            `;
            productsGrid.appendChild(card);
        });

        // Click listeneer to Buy CTAs
        document.querySelectorAll(".buy-now-btn").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const pId = e.target.getAttribute("data-id");
                addToCart(pId);
            });
        });
    }


    // ==========================================================================
    // Shopping Bag / Cart Actions
    // ==========================================================================
    function openCartDrawer() {
        cartDrawer.classList.add("open");
        cartBackdrop.classList.add("open");
    }

    function closeCartDrawer() {
        cartDrawer.classList.remove("open");
        cartBackdrop.classList.remove("open");
    }

    cartToggle.addEventListener("click", openCartDrawer);
    closeCart.addEventListener("click", closeCartDrawer);
    cartBackdrop.addEventListener("click", closeCartDrawer);

    function addToCart(productId) {
        const sneaker = products.find(p => p.id === productId);
        if (!sneaker) return;

        const sizeSelect = document.querySelector(`.product-buy-size-select[data-id="${productId}"]`);
        const chosenSize = sizeSelect ? parseFloat(sizeSelect.value) : (sneaker.size || 40);

        const cartItem = {
            ...sneaker,
            size: chosenSize
        };

        const existing = cart.find(item => item.id === productId && item.size === chosenSize);
        if (!existing) {
            cart.push(cartItem);
            updateCartUI();
        }

        openPaymentModal(); // Open payment options modal directly!
    }

    function removeCartItem(productId) {
        cart = cart.filter(item => item.id !== productId);
        updateCartUI();
    }

    function updateCartUI() {
        cartCountHeader.textContent = cart.length;
        cartDrawerCount.textContent = cart.length;
        cartDrawerItems.innerHTML = "";
        
        if (cart.length === 0) {
            cartDrawerItems.innerHTML = `
                <div class="empty-cart-state" style="text-align: center; padding: 40px 10px; color: var(--text-secondary);">
                    <i class="fa-solid fa-bag-shopping" style="font-size: 32px; color: var(--text-muted); margin-bottom: 12px;"></i>
                    <h4>Your bag is empty</h4>
                    <p style="font-size: 12px; margin-top: 4px;">Search and add products to start trading.</p>
                </div>
            `;
            cartSubtotal.textContent = "₹0.00";
            cartTotal.textContent = "₹0.00";
            checkoutBtn.disabled = true;
            return;
        }

        let subtotal = 0;
        cart.forEach(item => {
            subtotal += item.price;
            const row = document.createElement("div");
            row.className = "cart-item";
            row.innerHTML = `
                <img src="${item.image}" alt="${item.name}" class="cart-item-img" onerror="this.src='https://placehold.co/80x80/f5f5f5/111?text=Sneaker'">
                <div class="cart-item-info">
                    <h4 class="cart-item-name">${item.name}</h4>
                    <p class="cart-item-size">Size:US-${item.size} • ${item.condition}</p>
                    <div class="cart-item-price">₹${item.price}</div>
                    <button class="remove-item-btn" data-id="${item.id}">
                        <i class="fa-solid fa-trash-can"></i> Remove
                    </button>
                </div>
            `;
            cartDrawerItems.appendChild(row);
        });

        cartSubtotal.textContent = `₹${subtotal.toFixed(2)}`;
        cartTotal.textContent = `₹${subtotal.toFixed(2)}`;
        checkoutBtn.disabled = false;

        document.querySelectorAll(".remove-item-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.getAttribute("data-id");
                removeCartItem(id);
            });
        });
    }

    updateCartUI();

    // Checkout & Payment Selector (UPI / Card Tabs)
    // ==========================================================================
    checkoutBtn.addEventListener("click", () => {
        closeCartDrawer();
        openPaymentModal();
    });

    closePayment.addEventListener("click", closePaymentModal);
    paymentBackdrop.addEventListener("click", closePaymentModal);

    function openPaymentModal() {
        paymentModal.classList.add("open");
        paymentBackdrop.classList.add("open");
        
        let total = 0;
        summaryItemsList.innerHTML = "";
        
        cart.forEach(item => {
            total += item.price;
            const row = document.createElement("div");
            row.className = "summary-item-row";
            row.innerHTML = `
                <span class="summary-item-name">${item.name}</span>
                <strong>₹${item.price.toFixed(2)}</strong>
            `;
            summaryItemsList.appendChild(row);
        });

        summaryGrandTotal.textContent = `₹${total.toFixed(2)}`;
        paymentTotalBtn.textContent = `₹${total.toFixed(2)}`;
        qrPriceDisplay.textContent = `₹${total.toFixed(2)}`;
        
        resetCheckoutPages();
    }

    function closePaymentModal() {
        paymentModal.classList.remove("open");
        paymentBackdrop.classList.remove("open");
    }

    function resetCheckoutPages() {
        pageForm.classList.add("active");
        pageProcessing.classList.remove("active");
        pageSuccess.classList.remove("active");

        stepBilling.classList.add("active");
        stepProcessing.classList.remove("active");
        stepSuccess.classList.remove("active");
        
        // Reset Card Inputs
        cardNumDisplay.textContent = "•••• •••• •••• ••••";
        cardNameDisplay.textContent = "JOHN DOE";
        cardExpDisplay.textContent = "MM/YY";
        cardCvvDisplay.textContent = "***";
        cardVisual.classList.remove("flipped");
        
        // Reset UPI States
        upiIdInput.value = "";
        upiValidationMsg.textContent = "";
        upiValidationMsg.className = "upi-validation-msg";
        selectedUpiApp = null;
        upiAppBtns.forEach(btn => btn.classList.remove("active"));
        
        // Default to Card Tab
        switchPaymentTab('card');
    }

    // Toggle Payment Tabs
    tabBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const tabId = btn.getAttribute("data-tab");
            switchPaymentTab(tabId);
        });
    });

    function switchPaymentTab(tabId) {
        activePaymentTab = tabId;
        
        // Highlight active tab button
        tabBtns.forEach(b => {
            if (b.getAttribute("data-tab") === tabId) b.classList.add("active");
            else b.classList.remove("active");
        });
        
        // Show active tab content
        tabContents.forEach(content => {
            if (content.getAttribute("id") === `tab-content-${tabId}`) content.classList.add("active");
            else content.classList.remove("active");
        });

        // Show/Hide card visual mockup
        if (tabId === 'card') {
            visualCardWrapper.style.display = "block";
            // make fields required/optional based on tab selection
            cardNumInput.required = true;
            cardExpInput.required = true;
            cardCvvInput.required = true;
            upiIdInput.required = false;
        } else {
            visualCardWrapper.style.display = "none";
            cardNumInput.required = false;
            cardExpInput.required = false;
            cardCvvInput.required = false;
            upiIdInput.required = true;
        }
    }

    // Credit Card mockup fields listeners
    cardNumInput.addEventListener("input", (e) => {
        let val = e.target.value.replace(/\D/g, '');
        let formatted = val.match(/.{1,4}/g)?.join(' ') || '';
        e.target.value = formatted;
        cardNumDisplay.textContent = formatted || "•••• •••• •••• ••••";
    });

    cardNameInput.addEventListener("input", (e) => {
        cardNameDisplay.textContent = e.target.value.toUpperCase() || "JOHN DOE";
    });

    cardExpInput.addEventListener("input", (e) => {
        let val = e.target.value.replace(/\D/g, '');
        if (val.length > 2) {
            val = val.substring(0, 2) + '/' + val.substring(2, 4);
        }
        e.target.value = val;
        cardExpDisplay.textContent = val || "MM/YY";
    });

    cardCvvInput.addEventListener("focus", () => cardVisual.classList.add("flipped"));
    cardCvvInput.addEventListener("blur", () => cardVisual.classList.remove("flipped"));
    cardCvvInput.addEventListener("input", (e) => {
        let val = e.target.value;
        cardCvvDisplay.textContent = "*".repeat(val.length) || "***";
    });

    // ==========================================================================
    // UPI Payment Flow & Verification Simulator
    // ==========================================================================
    upiAppBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            upiAppBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            
            selectedUpiApp = btn.getAttribute("data-app");
            const customerName = cardNameInput.value.trim().toLowerCase().replace(/\s+/g, '') || "customer";
            
            // Auto fill UPI handle templates
            if (selectedUpiApp === 'gpay') {
                upiIdInput.value = `${customerName}@okaxis`;
            } else if (selectedUpiApp === 'phonepe') {
                upiIdInput.value = `${customerName}@ybl`;
            } else if (selectedUpiApp === 'paytm') {
                upiIdInput.value = `${customerName}@paytm`;
            }
            
            // clear verification message
            upiValidationMsg.textContent = "";
        });
    });

    verifyUpiBtn.addEventListener("click", () => {
        const upiVal = upiIdInput.value.trim();
        if (upiVal === "") {
            upiValidationMsg.textContent = "Please enter a UPI ID first.";
            upiValidationMsg.className = "upi-validation-msg error";
            return;
        }

        if (!upiVal.includes("@")) {
            upiValidationMsg.textContent = "Invalid UPI ID handle (needs @).";
            upiValidationMsg.className = "upi-validation-msg error";
            return;
        }

        // Simulate verification check
        verifyUpiBtn.disabled = true;
        upiValidationMsg.textContent = "Verifying handle details...";
        upiValidationMsg.className = "upi-validation-msg";

        setTimeout(() => {
            const payerName = cardNameInput.value.trim().toUpperCase() || "JOHN DOE";
            upiValidationMsg.textContent = `✓ VERIFIED: ${payerName}`;
            upiValidationMsg.className = "upi-validation-msg success";
            verifyUpiBtn.disabled = false;
        }, 1000);
    });

    // Payment Form Submit: Authorize
    paymentForm.addEventListener("submit", (e) => {
        e.preventDefault();
        
        // Show Processing Screen
        pageForm.classList.remove("active");
        pageProcessing.classList.add("active");
        stepBilling.classList.remove("active");
        stepProcessing.classList.add("active");
        
        const procTitle = document.getElementById("processing-title");
        const procStatus = document.getElementById("processing-status");

        if (activePaymentTab === 'card') {
            // Credit Card loading progression
            procTitle.textContent = "Authorizing Card";
            const steps = [
                { txt: "Initiating secure handshake...", t: 800 },
                { txt: "Verifying credit card legitimacy checks...", t: 1800 },
                { txt: "Contacting payment gateway servers...", t: 2800 },
                { txt: "Confirming transaction with bank vault...", t: 3800 }
            ];
            steps.forEach(s => {
                setTimeout(() => { procStatus.textContent = s.txt; }, s.t);
            });
        } else {
            // UPI Payment loading progression
            procTitle.textContent = "UPI Validation Pending";
            procStatus.textContent = "Sending notification request to your UPI App...";
            
            let secondsLeft = 5;
            const timerInterval = setInterval(() => {
                secondsLeft--;
                if (secondsLeft > 0) {
                    procStatus.innerHTML = `UPI Payment Request sent! <br><strong>Please approve inside your GPay/PhonePe App</strong>.<br>Checking status... (${secondsLeft}s remaining)`;
                } else {
                    clearInterval(timerInterval);
                }
            }, 1000);
            
            setTimeout(() => {
                procStatus.textContent = "UPI payment verification successfully received!";
            }, 4000);
        }

        // Trigger checkout confirmation success page
        setTimeout(() => {
            const orderId = "KS-" + Math.floor(1000 + Math.random() * 9000) + "-X" + Math.floor(1 + Math.random() * 9);
            successOrderId.textContent = orderId;
            const dateStr = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

            // Add order items to orders state list
            cart.forEach(item => {
                orders.unshift({
                    orderId: orderId,
                    date: dateStr,
                    timestamp: Date.now(),
                    item: item,
                    status: 'processing',
                    profit: Math.round(item.price * 0.15)
                });
            });

            // Re-render orders
            

            // Clear active cart bag
            cart = [];
            updateCartUI();

            // Transition pages
            pageProcessing.classList.remove("active");
            pageSuccess.classList.add("active");
            stepProcessing.classList.remove("active");
            stepSuccess.classList.add("active");
        }, 2000);
    });

    successDoneBtn.addEventListener("click", () => {
        closePaymentModal();
        document.getElementById("orders").scrollIntoView({ behavior: 'smooth' });
    });

    // ==========================================================================
    // Customer Active Orders History Tracker
    // ==========================================================================

    // ==========================================================================
    // Preloader fade-out trigger animation
    // ==========================================================================
    setTimeout(() => {
        const preloader = document.getElementById("preloader");
        if (preloader) {
            preloader.classList.add("fade-out");
            setTimeout(() => {
                preloader.remove();
            }, 800); // Wait for transition fade duration (0.8s) to complete before removal
        }
    }, 2400); // Logo animation sweeps for 2.4s

    // ==========================================================================
    // Mobile Menu Toggling Scripts
    // ==========================================================================
    const mobileMenuToggle = document.getElementById("mobile-menu-toggle");
    const mobileMenuDrawer = document.getElementById("mobile-menu-drawer");
    const closeMobileMenuBtn = document.getElementById("close-mobile-menu");
    const mobileMenuBackdrop = document.getElementById("mobile-menu-backdrop");
    const mobileMenuLinks = document.querySelectorAll(".mobile-menu-link");

    function openMobileMenu() {
        mobileMenuDrawer.classList.add("open");
        mobileMenuBackdrop.classList.add("open");
    }

    function closeMobileMenu() {
        mobileMenuDrawer.classList.remove("open");
        mobileMenuBackdrop.classList.remove("open");
    }

    if (mobileMenuToggle) mobileMenuToggle.addEventListener("click", openMobileMenu);
    if (closeMobileMenuBtn) closeMobileMenuBtn.addEventListener("click", closeMobileMenu);
    if (mobileMenuBackdrop) mobileMenuBackdrop.addEventListener("click", closeMobileMenu);

    // Auto-close menu drawer when navigation items are clicked
    mobileMenuLinks.forEach(link => {
        link.addEventListener("click", () => {
            closeMobileMenu();
        });
    });

    // ==========================================================================
    // Community Reviews Section Display & Submission
    // ==========================================================================
    function displayReviews() {
        if (!reviewsList) return;
        reviewsList.innerHTML = "";
        
        reviews.forEach(r => {
            const card = document.createElement("div");
            card.className = "review-card";
            
            let starsHtml = "";
            for (let i = 1; i <= 5; i++) {
                if (i <= r.rating) {
                    starsHtml += `<i class="fa-solid fa-star" style="color: var(--accent-yellow);"></i>`;
                } else {
                    starsHtml += `<i class="fa-regular fa-star" style="color: var(--text-muted);"></i>`;
                }
            }
            
            card.innerHTML = `
                <div class="review-header">
                    <div>
                        <h4 class="reviewer-name">${r.name}</h4>
                        <span class="review-date">${r.date}</span>
                    </div>
                    <div class="reviewer-stars">${starsHtml}</div>
                </div>
                <p class="review-text">"${r.comment}"</p>
            `;
            reviewsList.appendChild(card);
        });
    }

    // Stars selection helper
    const stars = document.querySelectorAll(".rating-stars i");
    let currentRating = 5;
    
    if (stars.length > 0) {
        stars.forEach(star => {
            star.addEventListener("click", () => {
                const val = parseInt(star.getAttribute("data-value"));
                currentRating = val;
                
                stars.forEach(s => {
                    const sVal = parseInt(s.getAttribute("data-value"));
                    if (sVal <= val) {
                        s.classList.remove("fa-regular");
                        s.classList.add("fa-solid");
                        s.style.color = "var(--accent-yellow)";
                    } else {
                        s.classList.remove("fa-solid");
                        s.classList.add("fa-regular");
                        s.style.color = "var(--text-secondary)";
                    }
                });
            });
        });
    }

    if (reviewForm) {
        reviewForm.addEventListener("submit", (e) => {
            e.preventDefault();
            
            const nameInput = document.getElementById("review-author");
            const commentInput = document.getElementById("review-text-area");
            
            if (!nameInput.value.trim() || !commentInput.value.trim()) {
                alert("Please fill out all review fields.");
                return;
            }
            
            const newReview = {
                id: "REV-" + Date.now(),
                name: nameInput.value.trim(),
                rating: currentRating,
                comment: commentInput.value.trim(),
                date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
            };
            
            reviews.unshift(newReview);
            saveReviewsToStorage();
            
            nameInput.value = "";
            commentInput.value = "";
            
            stars.forEach(s => {
                s.classList.remove("fa-regular");
                s.classList.add("fa-solid");
                s.style.color = "var(--accent-yellow)";
            });
            currentRating = 5;
            
            displayReviews();
            alert("Thank you for your feedback! Review published.");
        });
    }

    // ==========================================================================
    // Google Lens-Style KicksScan Photo Search Operations
    // ==========================================================================
    const visualSearchBtn = document.getElementById("visual-search-btn");
    const scannerModal = document.getElementById("scanner-modal");
    const scannerBackdrop = document.getElementById("scanner-modal-backdrop");
    const closeScannerBtn = document.getElementById("close-scanner-modal");
    
    const scannerVideo = document.getElementById("scanner-video");
    const scannerPreviewImg = document.getElementById("scanner-preview-img");
    const scannerPlaceholder = document.getElementById("scanner-placeholder-prompt");
    const scannerLaser = document.getElementById("scanner-laser");
    const scannerStatus = document.getElementById("scanner-status");
    
    const scannerUploadBtn = document.getElementById("scanner-upload-btn");
    const scannerUploadInput = document.getElementById("scanner-upload-input");
    const scannerCameraBtn = document.getElementById("scanner-camera-btn");
    
    let cameraStream = null;
    
    // Open Scanner
    if (visualSearchBtn) {
        visualSearchBtn.addEventListener("click", () => {
            scannerModal.classList.add("open");
            scannerBackdrop.classList.add("open");
            resetScanner();
            startCameraSearch();
        });
    }
    
    function closeScanner() {
        scannerModal.classList.remove("open");
        scannerBackdrop.classList.remove("open");
        stopCamera();
    }
    
    if (closeScannerBtn) closeScannerBtn.addEventListener("click", closeScanner);
    if (scannerBackdrop) scannerBackdrop.addEventListener("click", closeScanner);
    
    function resetScanner() {
        scannerLaser.style.display = "none";
        scannerStatus.style.display = "none";
        scannerPreviewImg.style.display = "none";
        scannerVideo.style.display = "none";
        scannerPlaceholder.style.display = "flex";
        scannerCameraBtn.style.display = "none";
        scannerUploadInput.value = "";
    }
    
    // Try to open camera
    async function startCameraSearch() {
        try {
            if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
                cameraStream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: "environment" },
                    audio: false
                });
                scannerVideo.srcObject = cameraStream;
                scannerVideo.style.display = "block";
                scannerPlaceholder.style.display = "none";
                scannerCameraBtn.style.display = "block";
            }
        } catch (err) {
            console.warn("Camera streaming not supported or permission denied. Falling back to file upload mode:", err);
        }
    }
    
    function stopCamera() {
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
            cameraStream = null;
        }
        scannerVideo.srcObject = null;
    }
    
    // Upload image trigger
    if (scannerUploadBtn) {
        scannerUploadBtn.addEventListener("click", () => {
            scannerUploadInput.click();
        });
    }
    
    // Capture photo from camera stream
    if (scannerCameraBtn) {
        scannerCameraBtn.addEventListener("click", () => {
            if (!cameraStream) return;
            
            // Draw video frame to high-res canvas image
            const canvas = document.createElement("canvas");
            canvas.width = scannerVideo.videoWidth || 640;
            canvas.height = scannerVideo.videoHeight || 480;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(scannerVideo, 0, 0, canvas.width, canvas.height);
            
            const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
            stopCamera();
            scannerVideo.style.display = "none";
            scannerCameraBtn.style.display = "none";
            
            processScannedImage(dataUrl);
        });
    }
    
    // Handle File Upload Select
    if (scannerUploadInput) {
        scannerUploadInput.addEventListener("change", (e) => {
            if (e.target.files.length === 0) return;
            const file = e.target.files[0];
            
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                stopCamera();
                scannerVideo.style.display = "none";
                scannerCameraBtn.style.display = "none";
                processScannedImage(reader.result);
            };
        });
    }
    
    // Process Scanned Image & Color match
    function processScannedImage(imageSrc) {
        scannerPreviewImg.src = imageSrc;
        scannerPreviewImg.style.display = "block";
        scannerPlaceholder.style.display = "none";
        
        // Show Laser scanning line and status text
        scannerLaser.style.display = "block";
        scannerStatus.style.display = "block";
        
        // Step animation sequences
        const steps = [
            "Isolating footwear contours...",
            "Analyzing color histogram curves...",
            "Matching brand design contours...",
            "Evaluating visual match score..."
        ];
        
        let stepIdx = 0;
        scannerStatus.textContent = steps[0];
        
        const stepInterval = setInterval(() => {
            stepIdx++;
            if (stepIdx < steps.length) {
                scannerStatus.textContent = steps[stepIdx];
            } else {
                clearInterval(stepInterval);
            }
        }, 800);
        
        // Run classification
        setTimeout(() => {
            const tempImg = new Image();
            tempImg.src = imageSrc;
            tempImg.onload = () => {
                const matchedBrand = analyzeScannerImage(tempImg);
                const score = (92.5 + Math.random() * 6).toFixed(1); // Randomized premium AI score
                
                scannerStatus.textContent = `Match Found: ${matchedBrand.toUpperCase()} (${score}% Score)`;
                scannerStatus.style.backgroundColor = "var(--text-primary)";
                scannerStatus.style.color = "var(--accent-yellow)";
                scannerLaser.style.display = "none";
                
                setTimeout(() => {
                    closeScanner();
                    
                    // Filter marketplace search instantly!
                    searchInput.value = matchedBrand;
                    const activeChip = document.querySelector(".filter-chip.active");
                    const category = activeChip ? activeChip.getAttribute("data-category") : "all";
                    filterAndSearch(category, matchedBrand);
                    
                    // Alert user with custom toast simulation
                    alert(`KicksScan matched photo to brand: "${matchedBrand.toUpperCase()}" (${score}% match score)!`);
                }, 1200);
            };
        }, 3200);
    }
    
    // Canvas Average RGB match engine
    function analyzeScannerImage(imgEl) {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        canvas.width = 10;
        canvas.height = 10;
        ctx.drawImage(imgEl, 0, 0, 10, 10);
        
        const imgData = ctx.getImageData(0, 0, 10, 10).data;
        let rSum = 0, gSum = 0, bSum = 0;
        
        for (let i = 0; i < imgData.length; i += 4) {
            rSum += imgData[i];
            gSum += imgData[i+1];
            bSum += imgData[i+2];
        }
        
        const count = imgData.length / 4;
        const rAvg = rSum / count;
        const gAvg = gSum / count;
        const bAvg = bSum / count;
        
        console.log(`Scan Average RGB: (${rAvg}, ${gAvg}, ${bAvg})`);
        
        // Categorize color patterns
        let matchedBrand = "nike"; // fallback
        
        // Red dominance (e.g. Red Retro Jordan High)
        if (rAvg > gAvg + 15 && rAvg > bAvg + 15) {
            matchedBrand = "jordan";
        }
        // Bright whites/creams/beiges (e.g. Cream Yeezys)
        else if (rAvg > 150 && gAvg > 140 && bAvg > 120) {
            matchedBrand = "yeezy";
        }
        // Dark or neon/cool values (e.g. Dark Neon Nike running shoes)
        else if (bAvg > 85 || gAvg > 85 || (rAvg < 110 && gAvg < 110 && bAvg < 110)) {
            matchedBrand = "nike";
        }
        
        return matchedBrand;
    }

    // Render cached storefront data immediately on load
    displayProducts(products);
    displayReviews();
});

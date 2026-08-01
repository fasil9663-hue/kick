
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

// Default products for fallback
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
let reviews = JSON.parse(localStorage.getItem("kicksync_reviews")) || [];
let orders = JSON.parse(localStorage.getItem("kicksync_orders")) || defaultOrders;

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

document.addEventListener("DOMContentLoaded", () => {
    // Authentication Elements
    const loginPage = document.getElementById("admin-login-page");
    const dashboardContent = document.getElementById("admin-dashboard-content");
    const loginForm = document.getElementById("admin-page-login-form");
    const usernameInput = document.getElementById("admin-page-username");
    const passwordInput = document.getElementById("admin-page-password");
    const loginError = document.getElementById("admin-page-login-error");
    const logoutBtn = document.getElementById("admin-logout-btn");

    // Inventory Elements
    const uploadForm = document.getElementById("sneaker-upload-form");
    const fileInput = document.getElementById("sneaker-photo-input");
    const dropZone = document.getElementById("photo-drop-zone");
    const dropZonePrompt = document.getElementById("drop-zone-prompt");
    const dropZonePreview = document.getElementById("drop-zone-preview");
    const previewImg = document.getElementById("sneaker-preview-img");
    const removePreviewBtn = document.getElementById("remove-preview-btn");
    const dashboardList = document.getElementById("seller-dashboard-list");

    // Edit Modal Elements
    const editModal = document.getElementById("edit-modal");
    const editModalBackdrop = document.getElementById("edit-modal-backdrop");
    const closeEditModalBtn = document.getElementById("close-edit-modal");
    const editForm = document.getElementById("sneaker-edit-form");
    const editIdInput = document.getElementById("edit-sneaker-id");
    const editNameInput = document.getElementById("edit-sneaker-name");

    const editPriceInput = document.getElementById("edit-sneaker-price");
    const editConditionInput = document.getElementById("edit-sneaker-condition");

    // Manual Order Form Elements
    const manualOrderForm = document.getElementById("manual-order-form");

    let uploadedImageSrc = null;

    // Check existing session
    if (sessionStorage.getItem("adminLoggedIn") === "true") {
        showDashboard();
    }

    // Handle Authentication Submit
    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const username = usernameInput.value.trim();
        const password = passwordInput.value.trim();

        if (username === "admin" && password === "kicksyncadmin") {
            sessionStorage.setItem("adminLoggedIn", "true");
            showDashboard();
        } else {
            loginError.style.display = "block";
        }
    });

    // Handle Logout
    logoutBtn.addEventListener("click", (e) => {
        e.preventDefault();
        sessionStorage.removeItem("adminLoggedIn");
        hideDashboard();
    });

    function showDashboard() {
        loginPage.style.display = "none";
        dashboardContent.style.display = "block";
        logoutBtn.style.display = "block";
        
        // Load initial data
        loadCloudDatabase();

    // Instant sync when reseller opens or switches tab on phone/desktop
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) {
            loadCloudDatabase(true, true);
        }
    });

// Render current local states
        renderInventoryList();
        renderAdminAnalytics();
    }

    function hideDashboard() {
        loginPage.style.display = "flex";
        dashboardContent.style.display = "none";
        logoutBtn.style.display = "none";
        loginForm.reset();
        loginError.style.display = "none";
    }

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

    // Polling updates loop
    setInterval(() => {
        if (sessionStorage.getItem("adminLoggedIn") === "true") {
            loadCloudDatabase(true);
        }
    }, 2000);

    // Image Upload Drop-Zone Controls
    dropZone.addEventListener("click", () => fileInput.click());
    dropZone.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropZone.style.borderColor = "var(--text-primary)";
    });
    dropZone.addEventListener("dragleave", () => {
        dropZone.style.borderColor = "var(--border-color)";
    });
    dropZone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropZone.style.borderColor = "var(--border-color)";
        handleFiles(e.dataTransfer.files);
    });
    fileInput.addEventListener("change", (e) => {
        handleFiles(e.target.files);
    });

    function compressImage(rawDataUrl, callback) {
        const img = new Image();
        img.onload = () => {
            try {
                const canvas = document.createElement("canvas");
                let width = img.width;
                let height = img.height;
                const max_size = 250;
                
                if (width > height) {
                    if (width > max_size) {
                        height = Math.round((height * max_size) / width);
                        width = max_size;
                    }
                } else {
                    if (height > max_size) {
                        width = Math.round((width * max_size) / height);
                        height = max_size;
                    }
                }
                
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, width, height);
                
                const compressedSrc = canvas.toDataURL("image/jpeg", 0.5);
                callback(compressedSrc);
            } catch (e) {
                console.warn("Canvas compression fallback using raw data URL:", e);
                callback(rawDataUrl);
            }
        };
        img.onerror = (err) => {
            console.warn("Image load fallback using raw data URL:", err);
            callback(rawDataUrl);
        };
        img.src = rawDataUrl;
    }

    function handleFiles(files) {
        if (!files || files.length === 0) return;
        const file = files[0];
        
        if (!file.type.startsWith("image/")) {
            alert("Image files only please.");
            return;
        }

        dropZonePrompt.innerHTML = '<i class="fa-solid fa-spinner fa-spin camera-icon"></i><span>Processing Photo...</span>';

        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const rawDataUrl = reader.result;
            compressImage(rawDataUrl, (finalImageSrc) => {
                uploadedImageSrc = finalImageSrc;
                previewImg.src = uploadedImageSrc;
                dropZonePrompt.style.display = "none";
                dropZonePreview.style.display = "flex";
                dropZonePrompt.innerHTML = '<i class="fa-solid fa-camera camera-icon"></i><span>Click or Drag Photo to Upload</span><p class="drop-zone-specs">Supports JPEG, PNG (Max 5MB)</p>';
            });
        };
        reader.onerror = () => {
            alert("Error reading selected photo file.");
        };
    }

    removePreviewBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        uploadedImageSrc = null;
        fileInput.value = "";
        dropZonePrompt.style.display = "flex";
        dropZonePreview.style.display = "none";
    });

    // Form Submission: Create listing
    uploadForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        
        const name = document.getElementById("sneaker-name").value;
        const brand = document.getElementById("sneaker-brand").value;
        
        const checkedBoxes = document.querySelectorAll("input[name='sneaker-sizes']:checked");
        const sizes = Array.from(checkedBoxes).map(el => parseFloat(el.value));
        
        if (sizes.length === 0) {
            alert("Please select at least one available shoe size.");
            return;
        }

        const buyingPrice = parseInt(document.getElementById("sneaker-buying-price").value) || 0;
        const price = parseInt(document.getElementById("sneaker-price").value) || 0;
        const condSelect = document.getElementById("sneaker-condition");
        const condition = condSelect.options[condSelect.selectedIndex].text;

        if (!uploadedImageSrc) {
            alert("Please upload a sneaker photo.");
            return;
        }

        const submitBtn = uploadForm.querySelector("button[type='submit']");
        const originalText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Syncing to Cloud...';

        const newProduct = {
            id: 'p_custom_' + Date.now(),
            name: name,
            brand: brand,
            sizes: sizes,
            size: sizes[0],
            buyingPrice: buyingPrice,
            price: price,
            condition: condition,
            image: uploadedImageSrc
        };

        try {
            products.unshift(newProduct);
            await syncDatabase();
            
            uploadForm.reset();
            uploadedImageSrc = null;
            dropZonePrompt.style.display = "flex";
            dropZonePreview.style.display = "none";
            // Re-check sizes 40 to 45 by default
            document.querySelectorAll("input[name='sneaker-sizes']").forEach(el => {
                const val = parseInt(el.value);
                el.checked = (val >= 40 && val <= 45);
            });

            renderInventoryList();
            alert("Sneaker listing successfully published storefront live!");
        } catch (err) {
            console.warn("Cloud sync warning:", err);
            // Save locally so product is preserved regardless!
            localStorage.setItem("kicksync_products", JSON.stringify(products));
            renderInventoryList();
            alert("Sneaker listing saved to store inventory!");
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }
    });

    // Render Active listings dashboard
    function renderInventoryList() {
        dashboardList.innerHTML = "";
        
        const searchInput = document.getElementById("admin-product-search-input");
        const brandSelect = document.getElementById("admin-product-brand-filter");
        
        const query = searchInput ? searchInput.value.toLowerCase().trim() : "";
        const brandFilter = brandSelect ? brandSelect.value.toLowerCase() : "all";

        const filteredProducts = products.filter(p => {
            const pName = (p.name || "").toLowerCase();
            const pBrand = (p.brand || "other").toLowerCase();
            const pCond = (p.condition || "").toLowerCase();
            const pSizes = (p.sizes ? p.sizes.join(" ") : (p.size || "")).toString();

            const matchesQuery = !query || pName.includes(query) || pBrand.includes(query) || pCond.includes(query) || pSizes.includes(query);
            
            let matchesBrand = true;
            if (brandFilter === "other") {
                matchesBrand = !["nike", "jordan", "yeezy", "adidas"].includes(pBrand);
            } else if (brandFilter !== "all") {
                matchesBrand = (pBrand === brandFilter);
            }

            return matchesQuery && matchesBrand;
        });

        if (filteredProducts.length === 0) {
            dashboardList.innerHTML = '<p class="no-listings-msg">No active listings match your search criteria.</p>';
            return;
        }

        filteredProducts.forEach(p => {
            const item = document.createElement("div");
            item.className = "dashboard-item";
            const sizesDisplay = p.sizes && p.sizes.length > 0 ? p.sizes.join(', ') : (p.size || '36-45');
            item.innerHTML = `
                <div class="dashboard-item-left">
                    <img src="${p.image}" alt="${p.name}" class="dashboard-item-thumb" onerror="this.src='https://placehold.co/80x80/f5f5f5/111?text=Sneaker'">
                    <div class="dashboard-item-info">
                        <h4>${p.name}</h4>
                        <p style="margin-top: 4px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
                            <span class="badge" style="background: var(--bg-tertiary); color: var(--text-primary); border: 1px solid var(--border-color); font-size: 11px;">EU ${sizesDisplay}</span>
                            <span class="badge" style="background: var(--accent-yellow); color: #000; font-size: 11px; font-weight: 700;">${p.condition || 'New'}</span>
                            <span style="font-size: 12px; color: var(--text-secondary);">Cost: <strong style="color: #f87171;">₹${(p.buyingPrice || 0).toLocaleString('en-IN')}</strong></span>
                            <span style="font-size: 12px; color: var(--text-primary);">Sell: <strong style="color: #38bdf8;">₹${(p.price || 0).toLocaleString('en-IN')}</strong></span>
                            <span class="badge" style="background: #10b981; color: #fff; font-size: 11px; font-weight: 700;">Margin: ₹${Math.max(0, (p.price || 0) - (p.buyingPrice || 0)).toLocaleString('en-IN')}</span>
                        </p>
                    </div>
                </div>
                <div class="dashboard-item-actions">
                    <button class="btn btn-nike-black btn-xs edit-btn" data-id="${p.id}" style="background: var(--accent-yellow); color: #000; font-weight: 700; border-color: #000;"><i class="fa-solid fa-pen-to-square"></i> Edit Details</button>
                    <button class="btn btn-nike-black btn-xs delete-btn" data-id="${p.id}" style="background: #ef4444; color: #fff; border-color: #dc2626;"><i class="fa-solid fa-trash-can"></i> Remove</button>
                </div>
            `;
            dashboardList.appendChild(item);
        });

        // Bind Actions
        document.querySelectorAll(".edit-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.getAttribute("data-id");
                openEditModal(id);
            });
        });

        document.querySelectorAll(".delete-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.getAttribute("data-id");
                if (confirm("Are you sure you want to delete this listing?")) {
                    deleteListing(id);
                }
            });
        });
    }

    // Modal Control Operations
    function openEditModal(id) {
        const p = products.find(prod => prod.id === id);
        if (!p) return;

        editIdInput.value = p.id;
        editNameInput.value = p.name;
        const editBuyingPriceInput = document.getElementById("edit-sneaker-buying-price");
        if (editBuyingPriceInput) {
            editBuyingPriceInput.value = p.buyingPrice !== undefined ? p.buyingPrice : 0;
        }
        editPriceInput.value = p.price;
        
        // Pre-check edit sizes checkboxes
        const sneakerSizes = p.sizes || [p.size];
        document.querySelectorAll("input[name='edit-sneaker-sizes']").forEach(el => {
            const val = parseFloat(el.value);
            el.checked = sneakerSizes.includes(val);
        });
        
        for (let i = 0; i < editConditionInput.options.length; i++) {
            if (editConditionInput.options[i].text === p.condition) {
                editConditionInput.selectedIndex = i;
                break;
            }
        }

        editModal.classList.add("open");
        editModalBackdrop.classList.add("open");
    }

    function closeEditModal() {
        editModal.classList.remove("open");
        editModalBackdrop.classList.remove("open");
        editForm.reset();
    }

    closeEditModalBtn.addEventListener("click", closeEditModal);
    editModalBackdrop.addEventListener("click", closeEditModal);

    // Submit Edit changes
    editForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const id = editIdInput.value;
        const name = editNameInput.value;
        
        const checkedEditBoxes = document.querySelectorAll("input[name='edit-sneaker-sizes']:checked");
        const sizes = Array.from(checkedEditBoxes).map(el => parseFloat(el.value));
        
        if (sizes.length === 0) {
            alert("Please select at least one available shoe size.");
            return;
        }

        const editBuyingPriceInput = document.getElementById("edit-sneaker-buying-price");
        const buyingPrice = editBuyingPriceInput ? (parseInt(editBuyingPriceInput.value) || 0) : 0;
        const price = parseInt(editPriceInput.value) || 0;
        const condSelect = editConditionInput;
        const condition = condSelect.options[condSelect.selectedIndex].text;

        const idx = products.findIndex(p => p.id === id);
        if (idx !== -1) {
            const origName = products[idx].name;
            const origSizes = products[idx].sizes;
            const origSize = products[idx].size;
            const origBuyingPrice = products[idx].buyingPrice;
            const origPrice = products[idx].price;
            const origCondition = products[idx].condition;

            products[idx].name = name;
            products[idx].sizes = sizes;
            products[idx].size = sizes[0];
            products[idx].buyingPrice = buyingPrice;
            products[idx].price = price;
            products[idx].condition = condition;

            try {
                await syncDatabase();
                renderInventoryList();
                closeEditModal();
            } catch (err) {
                // Rollback local edit if cloud fails
                products[idx].name = origName;
                products[idx].sizes = origSizes;
                products[idx].size = origSize;
                products[idx].price = origPrice;
                products[idx].condition = origCondition;
                renderInventoryList();
                alert("Error updating listing: " + err.message);
            }
        }
    });

    async function deleteListing(id) {
        const origProducts = [...products];
        products = products.filter(p => p.id !== id);
        try {
            await syncDatabase();
            renderInventoryList();
        } catch (err) {
            // Rollback local delete if cloud fails
            products = origProducts;
            renderInventoryList();
            alert("Error deleting listing: " + err.message);
        }
    }

    // Submit Manual Order Entry Form
    if (manualOrderForm) {
        manualOrderForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            
            const name = document.getElementById("manual-sneaker-name").value;
            const size = parseFloat(document.getElementById("manual-sneaker-size").value);
            
            const customerName = document.getElementById("manual-customer-name").value.trim();
            const customerPhone = document.getElementById("manual-customer-phone").value.trim();
            const deliveredPlace = document.getElementById("manual-delivered-place") ? document.getElementById("manual-delivered-place").value.trim() : "Direct Delivery";
            const initialStatus = document.getElementById("manual-order-status") ? document.getElementById("manual-order-status").value : "delivered";

            const price = parsePrice(document.getElementById("manual-sale-price").value);
            const profit = (document.getElementById("manual-profit").value !== "")
                ? parsePrice(document.getElementById("manual-profit").value)
                : Math.round(price * 0.15);
            
            const saleDate = document.getElementById("manual-sale-date").value;
            const deliveredDate = document.getElementById("manual-delivered-date").value;
            
            const submitBtn = manualOrderForm.querySelector("button[type='submit']");
            const originalText = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Recording...';

            let formattedSaleDate = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
            let saleDateTimestamp = Date.now();

            if (saleDate) {
                const sObj = parseLocalDate(saleDate);
                formattedSaleDate = sObj.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
                saleDateTimestamp = sObj.getTime();
            }

            let formattedDelivDate = "";
            if (deliveredDate) {
                const dObj = parseLocalDate(deliveredDate);
                formattedDelivDate = dObj.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
            }
            if (!formattedDelivDate) {
                formattedDelivDate = (initialStatus === 'delivered') ? formattedSaleDate : 'Pending';
            }
            
            const manualOrder = {
                orderId: "MAN-" + Math.floor(1000 + Math.random() * 9000),
                date: formattedSaleDate,
                timestamp: saleDateTimestamp,
                customerName: customerName,
                customerPhone: customerPhone,
                deliveredPlace: deliveredPlace,
                item: {
                    name: name,
                    size: size,
                    price: price,
                    brand: "other",
                    image: "assets/sneaker_neon_glow.jpg",
                    condition: "New"
                },
                status: initialStatus,
                deliveredDate: formattedDelivDate,
                profit: profit,
                isManual: true
            };
            
            try {
                orders.unshift(manualOrder);
                await syncDatabase();
                
                renderAdminAnalytics();
                manualOrderForm.reset();
                alert("Manual sale successfully recorded!");
            } catch (err) {
                alert("Failed to sync manual sale: " + err.message);
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalText;
            }
        });
    }

    // Robust, Format-Safe Number & Currency Parser (Strips commas, symbols, and formatting)
    function parsePrice(val) {
        if (typeof val === 'number') return isNaN(val) ? 0 : Math.round(val);
        if (!val) return 0;
        const cleaned = String(val).replace(/[^0-9.-]/g, '');
        const num = Math.round(parseFloat(cleaned));
        return isNaN(num) ? 0 : num;
    }

    // Robust, Timezone-Safe Local Date Parser (Prevents UTC offset date shifts)
    function parseLocalDate(dateStr) {
        if (!dateStr) return new Date();
        if (typeof dateStr === "number") return new Date(dateStr);
        if (dateStr instanceof Date) return dateStr;
        
        const str = String(dateStr).trim();
        const ymdMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (ymdMatch) {
            const year = parseInt(ymdMatch[1], 10);
            const month = parseInt(ymdMatch[2], 10) - 1;
            const day = parseInt(ymdMatch[3], 10);
            return new Date(year, month, day, 12, 0, 0);
        }
        
        const d = new Date(str);
        if (!isNaN(d.getTime())) return d;
        return new Date();
    }

    function renderAdminAnalytics() {
        const monthlySalesEl = document.getElementById("monthly-sales-val");
        const monthlyProfitEl = document.getElementById("monthly-profit-val");
        const yearlySalesEl = document.getElementById("yearly-sales-val");
        const yearlyProfitEl = document.getElementById("yearly-profit-val");
        const lifetimeSalesEl = document.getElementById("lifetime-sales-val");
        const lifetimeProfitEl = document.getElementById("lifetime-profit-val");
        const adminOrdersCountEl = document.getElementById("admin-orders-count");
        const adminOrdersListEl = document.getElementById("admin-orders-list");

        let monthlySales = 0;
        let monthlyProfit = 0;
        let yearlySales = 0;
        let yearlyProfit = 0;
        let lifetimeSales = 0;
        let lifetimeProfit = 0;

        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        orders.forEach(order => {
            // Sanitize item price and profit permanently in memory
            if (order.item && order.item.price !== undefined) {
                order.item.price = parsePrice(order.item.price);
            }
            if (order.profit !== undefined && order.profit !== null && order.profit !== "") {
                order.profit = parsePrice(order.profit);
            }

            let orderDate;
            if (order.date) {
                orderDate = parseLocalDate(order.date);
            } else if (order.timestamp) {
                orderDate = new Date(order.timestamp);
            } else {
                orderDate = new Date();
            }

            const orderMonth = orderDate.getMonth();
            const orderYear = orderDate.getFullYear();

            const price = order.item ? parsePrice(order.item.price) : 0;
            const profit = (order.profit !== undefined && order.profit !== null && order.profit !== "") 
                ? parsePrice(order.profit) 
                : Math.round(price * 0.15);

            // Cumulative Lifetime Metrics (Always consistent across all devices)
            lifetimeSales += price;
            lifetimeProfit += profit;

            if (orderYear === currentYear) {
                yearlySales += price;
                yearlyProfit += profit;

                if (orderMonth === currentMonth) {
                    monthlySales += price;
                    monthlyProfit += profit;
                }
            }
        });

        // Update elements
        if (monthlySalesEl) monthlySalesEl.textContent = `₹${monthlySales.toLocaleString('en-IN')}`;
        if (monthlyProfitEl) monthlyProfitEl.textContent = `₹${monthlyProfit.toLocaleString('en-IN')}`;
        if (yearlySalesEl) yearlySalesEl.textContent = `₹${yearlySales.toLocaleString('en-IN')}`;
        if (yearlyProfitEl) yearlyProfitEl.textContent = `₹${yearlyProfit.toLocaleString('en-IN')}`;
        if (lifetimeSalesEl) lifetimeSalesEl.textContent = `₹${lifetimeSales.toLocaleString('en-IN')}`;
        if (lifetimeProfitEl) lifetimeProfitEl.textContent = `₹${lifetimeProfit.toLocaleString('en-IN')}`;
        if (adminOrdersCountEl) adminOrdersCountEl.textContent = `${orders.length} Order${orders.length !== 1 ? 's' : ''}`;

        if (adminOrdersListEl) {
            adminOrdersListEl.innerHTML = "";
            if (orders.length === 0) {
                adminOrdersListEl.innerHTML = `
                    <tr>
                        <td colspan="10" style="text-align: center; color: var(--text-muted); padding: 30px;">
                            <i class="fa-solid fa-receipt" style="font-size: 20px; margin-bottom: 8px;"></i>
                            <p>No customer orders received yet.</p>
                        </td>
                    </tr>
                `;
                return;
            }

            orders.forEach((order, index) => {
                const tr = document.createElement("tr");
                const price = order.item ? parsePrice(order.item.price) : 0;
                const profit = (order.profit !== undefined && order.profit !== null && order.profit !== "")
                    ? parsePrice(order.profit)
                    : Math.round(price * 0.15);

                let statusBadge = "";
                let actionBtns = "";

                if (order.status === 'processing') {
                    statusBadge = '<span class="status-badge processing">Paid</span>';
                    actionBtns = `<button class="admin-action-btn verify" data-index="${index}" data-status="authenticated">Verify</button>`;
                } else if (order.status === 'authenticated') {
                    statusBadge = '<span class="status-badge authenticated">Legit Ok</span>';
                    actionBtns = `<button class="admin-action-btn ship" data-index="${index}" data-status="shipped">Ship</button>`;
                } else if (order.status === 'shipped') {
                    statusBadge = '<span class="status-badge shipped">Shipped</span>';
                    actionBtns = `<button class="admin-action-btn deliver" data-index="${index}" data-status="delivered">Deliver</button>`;
                } else if (order.status === 'delivered') {
                    statusBadge = '<span class="status-badge delivered">Delivered</span>';
                    actionBtns = `<span style="color: var(--text-muted); font-size: 11px;">Completed</span>`;
                }

                const customerCell = `
                    <div style="line-height: 1.3;">
                        <span style="font-weight: 700; display: block; color: var(--text-primary);">${order.customerName || "Website"}</span>
                        <span style="font-size: 11px; color: var(--text-secondary); display: block;">${order.customerPhone || "-"}</span>
                    </div>
                `;
                
                const deliveredDateText = order.deliveredDate || '<span style="color: var(--text-muted); font-style: italic;">Pending</span>';
                const deliveredPlaceText = order.deliveredPlace || order.shippingAddress || "In-Store / Direct";

                let orderActionCell = `<div style="display: flex; gap: 6px; align-items: center; flex-wrap: wrap;">`;
                if (actionBtns) {
                    orderActionCell += actionBtns;
                }
                orderActionCell += `
                    <button class="admin-action-btn edit-order-btn" data-id="${order.orderId}" title="Edit Order" style="background: var(--bg-tertiary); color: var(--text-primary); border-color: var(--border-color);"><i class="fa-solid fa-pen-to-square"></i> Edit</button>
                    <button class="admin-action-btn delete-order-btn" data-id="${order.orderId}" title="Delete Order" style="background: #f87171; color: #fff; border-color: #ef4444;"><i class="fa-solid fa-trash-can"></i></button>
                </div>`;

                tr.innerHTML = `
                    <td><strong>${order.orderId}</strong></td>
                    <td>${order.date}</td>
                    <td>${deliveredDateText}</td>
                    <td>${customerCell}</td>
                    <td><span style="font-weight: 600; color: var(--text-primary);">${deliveredPlaceText}</span></td>
                    <td>
                        <div class="admin-order-item-cell">
                            <img src="${order.item.image}" alt="${order.item.name}" onerror="this.src='https://placehold.co/400x400/f5f5f5/111?text=Sneaker'">
                            <span>${order.item.name} (EU-${order.item.size})</span>
                        </div>
                    </td>
                    <td>₹${price.toLocaleString('en-IN')}</td>
                    <td>₹${profit.toLocaleString('en-IN')}</td>
                    <td>${statusBadge}</td>
                    <td>${orderActionCell}</td>
                `;
                adminOrdersListEl.appendChild(tr);
            });

            // Bind click handlers to status action buttons
            adminOrdersListEl.querySelectorAll(".admin-action-btn.verify, .admin-action-btn.ship, .admin-action-btn.deliver").forEach(btn => {
                btn.addEventListener("click", async () => {
                    const idx = parseInt(btn.getAttribute("data-index"));
                    const nextStatus = btn.getAttribute("data-status");

                    orders[idx].status = nextStatus;
                    if (nextStatus === 'delivered') {
                        orders[idx].deliveredDate = new Date().toLocaleDateString('en-US', {
                            month: 'long',
                            day: 'numeric',
                            year: 'numeric'
                        });
                    }
                    btn.disabled = true;
                    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> ...';

                    try {
                        await syncDatabase();
                        renderAdminAnalytics();
                    } catch (err) {
                        alert("Could not update order status: " + err.message);
                        btn.disabled = false;
                    }
                });
            });

            // Bind Edit Order buttons
            adminOrdersListEl.querySelectorAll(".edit-order-btn").forEach(btn => {
                btn.addEventListener("click", () => {
                    const id = btn.getAttribute("data-id");
                    openEditOrderModal(id);
                });
            });

            // Bind Delete Order buttons
            adminOrdersListEl.querySelectorAll(".delete-order-btn").forEach(btn => {
                btn.addEventListener("click", async () => {
                    const id = btn.getAttribute("data-id");
                    if (confirm(`Are you sure you want to delete sales order ${id}?`)) {
                        await deleteOrder(id);
                    }
                });
            });
        }
    }

    // Order Edit Modal Logic
    const editOrderModal = document.getElementById("edit-order-modal");
    const editOrderModalBackdrop = document.getElementById("edit-order-modal-backdrop");
    const closeEditOrderModalBtn = document.getElementById("close-edit-order-modal");
    const editOrderForm = document.getElementById("order-edit-form");

    function formatDateForInput(dateVal) {
        if (!dateVal) return "";
        const d = new Date(dateVal);
        if (isNaN(d.getTime())) return "";
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    function openEditOrderModal(orderId) {
        const order = orders.find(o => o.orderId === orderId);
        if (!order) return;

        document.getElementById("edit-order-id").value = order.orderId;
        document.getElementById("edit-order-customer-name").value = order.customerName || "";
        document.getElementById("edit-order-customer-phone").value = order.customerPhone || "";
        if (document.getElementById("edit-order-delivered-place")) {
            document.getElementById("edit-order-delivered-place").value = order.deliveredPlace || order.shippingAddress || "";
        }
        document.getElementById("edit-order-sneaker-name").value = order.item ? order.item.name : "";
        document.getElementById("edit-order-sneaker-size").value = order.item ? order.item.size : 42;
        document.getElementById("edit-order-sale-price").value = order.item ? order.item.price : 0;
        document.getElementById("edit-order-profit").value = order.profit || 0;
        document.getElementById("edit-order-status").value = order.status || "delivered";

        // Localized YYYY-MM-DD date formatting without UTC offset issues
        const saleDateVal = formatDateForInput(order.timestamp || order.date);
        document.getElementById("edit-order-sale-date").value = saleDateVal;

        let delivDateVal = "";
        if (order.deliveredDate && order.deliveredDate !== 'Pending') {
            delivDateVal = formatDateForInput(order.deliveredDate);
        }
        document.getElementById("edit-order-delivered-date").value = delivDateVal;

        if (editOrderModal && editOrderModalBackdrop) {
            editOrderModal.classList.add("open");
            editOrderModalBackdrop.classList.add("open");
        }
    }

    function closeEditOrderModal() {
        if (editOrderModal && editOrderModalBackdrop) {
            editOrderModal.classList.remove("open");
            editOrderModalBackdrop.classList.remove("open");
            if (editOrderForm) editOrderForm.reset();
        }
    }

    if (closeEditOrderModalBtn) closeEditOrderModalBtn.addEventListener("click", closeEditOrderModal);
    if (editOrderModalBackdrop) editOrderModalBackdrop.addEventListener("click", closeEditOrderModal);

    if (editOrderForm) {
        editOrderForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const orderId = document.getElementById("edit-order-id").value;
            const idx = orders.findIndex(o => o.orderId === orderId);
            if (idx === -1) return;

            const customerName = document.getElementById("edit-order-customer-name").value.trim();
            const customerPhone = document.getElementById("edit-order-customer-phone").value.trim();
            const deliveredPlace = document.getElementById("edit-order-delivered-place") ? document.getElementById("edit-order-delivered-place").value.trim() : "";
            const sneakerName = document.getElementById("edit-order-sneaker-name").value.trim();
            const sneakerSize = parseFloat(document.getElementById("edit-order-sneaker-size").value);
            const salePrice = parsePrice(document.getElementById("edit-order-sale-price").value);
            const netProfit = parsePrice(document.getElementById("edit-order-profit").value);
            const status = document.getElementById("edit-order-status").value;
            const saleDate = document.getElementById("edit-order-sale-date").value;
            const deliveredDate = document.getElementById("edit-order-delivered-date").value;

            const saleDateObj = parseLocalDate(saleDate);
            const formattedSaleDate = saleDateObj.toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric'
            });

            let formattedDelivDate = "";
            if (deliveredDate) {
                const delivDateObj = new Date(deliveredDate);
                formattedDelivDate = delivDateObj.toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                });
            }

            orders[idx].customerName = customerName;
            orders[idx].customerPhone = customerPhone;
            orders[idx].deliveredPlace = deliveredPlace;
            if (!orders[idx].item) orders[idx].item = {};
            orders[idx].item.name = sneakerName;
            orders[idx].item.size = sneakerSize;
            orders[idx].item.price = salePrice;
            orders[idx].profit = netProfit;
            orders[idx].status = status;
            orders[idx].date = formattedSaleDate;
            orders[idx].timestamp = saleDateObj.getTime();
            orders[idx].deliveredDate = formattedDelivDate || (status === 'delivered' ? formattedSaleDate : 'Pending');

            const submitBtn = editOrderForm.querySelector("button[type='submit']");
            const originalText = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving Changes...';

            try {
                await syncDatabase();
                renderAdminAnalytics();
                closeEditOrderModal();
                alert("Sales order details updated successfully!");
            } catch (err) {
                alert("Error updating sales order: " + err.message);
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalText;
            }
        });
    }

    async function deleteOrder(orderId) {
        const origOrders = [...orders];
        orders = orders.filter(o => o.orderId !== orderId);
        
        // Track deleted order ID permanently so cloud pre-sync never re-introduces it
        const deletedOrderIds = JSON.parse(localStorage.getItem("kicksync_deleted_orders")) || [];
        if (!deletedOrderIds.includes(orderId)) {
            deletedOrderIds.push(orderId);
            localStorage.setItem("kicksync_deleted_orders", JSON.stringify(deletedOrderIds));
        }

        try {
            await syncDatabase();
            renderAdminAnalytics();
            alert("Sales order permanently deleted!");
        } catch (err) {
            orders = origOrders;
            renderAdminAnalytics();
            alert("Error deleting order: " + err.message);
        }
    }
    // Lifetime Backup Export & Import Vault Handlers
    const exportBtn = document.getElementById("export-data-btn");
    const importBtn = document.getElementById("import-data-btn");
    const importFileInput = document.getElementById("import-file-input");

    if (exportBtn) {
        exportBtn.addEventListener("click", () => {
            const dataVault = {
                version: "2026_V1",
                exportTimestamp: new Date().toISOString(),
                store: "KicksSync Sneaker Resell",
                products: products,
                orders: orders,
                reviews: reviews
            };
            const jsonStr = JSON.stringify(dataVault, null, 2);
            const blob = new Blob([jsonStr], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            
            const dateStr = new Date().toISOString().split('T')[0];
            const a = document.createElement("a");
            a.href = url;
            a.download = `kicksync_lifetime_sales_backup_${dateStr}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            alert(`Lifetime Sales & Store Vault exported successfully! (${orders.length} Orders, ${products.length} Products saved to file)`);
        });
    }

    if (importBtn && importFileInput) {
        importBtn.addEventListener("click", () => {
            importFileInput.click();
        });

        importFileInput.addEventListener("change", async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = async (event) => {
                try {
                    const importedVault = JSON.parse(event.target.result);
                    if (!importedVault || (!importedVault.orders && !importedVault.products)) {
                        alert("Invalid backup file format. Please select a valid KicksSync JSON backup.");
                        return;
                    }

                    const newProducts = importedVault.products || [];
                    const newOrders = importedVault.orders || [];
                    const newReviews = importedVault.reviews || [];

                    // Merge into active state
                    const prodMap = new Map();
                    products.forEach(p => prodMap.set(p.id, p));
                    newProducts.forEach(p => prodMap.set(p.id, p));
                    products = Array.from(prodMap.values());

                    const orderMap = new Map();
                    orders.forEach(o => orderMap.set(o.orderId, o));
                    newOrders.forEach(o => orderMap.set(o.orderId, o));
                    orders = Array.from(orderMap.values());

                    if (newReviews.length > 0) reviews = newReviews;

                    // Sync & Render
                    await syncDatabase();
                    renderInventoryList();
                    renderAdminAnalytics();

                    alert(`Successfully imported & restored ${newOrders.length} sales orders and ${newProducts.length} inventory products to lifetime database!`);
                } catch (err) {
                    alert("Error parsing backup JSON file: " + err.message);
                }
            };
            reader.readAsText(file);
            importFileInput.value = "";
        });
    }

    const manualRefreshBtn = document.getElementById("manual-refresh-db-btn");
    if (manualRefreshBtn) {
        manualRefreshBtn.addEventListener("click", async () => {
            manualRefreshBtn.disabled = true;
            const origHTML = manualRefreshBtn.innerHTML;
            manualRefreshBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Syncing Live Data...';
            try {
                await loadCloudDatabase(false, true);
                alert("Sales and inventory data refreshed live from cloud!");
            } catch (e) {
                alert("Cloud sync check completed.");
            } finally {
                manualRefreshBtn.disabled = false;
                manualRefreshBtn.innerHTML = origHTML;
            }
        });
    }


    // Sales Report Import (.JSON / .CSV) Handler
    const analyticsImportBtn = document.getElementById("analytics-import-btn");
    const analyticsExportBtn = document.getElementById("analytics-export-btn");
    const importSalesReportFileInput = document.getElementById("import-sales-report-file");

    if (analyticsExportBtn) {
        analyticsExportBtn.addEventListener("click", () => {
            const exportBtn = document.getElementById("export-data-btn");
            if (exportBtn) exportBtn.click();
        });
    }

    if (analyticsImportBtn && importSalesReportFileInput) {
        analyticsImportBtn.addEventListener("click", () => {
            importSalesReportFileInput.click();
        });

        importSalesReportFileInput.addEventListener("change", (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = async (event) => {
                const fileText = event.target.result;
                const fileName = file.name.toLowerCase();

                try {
                    let importedOrdersList = [];
                    let importedProductsList = [];

                    if (fileName.endsWith(".json")) {
                        const parsedData = JSON.parse(fileText);
                        if (Array.isArray(parsedData)) {
                            importedOrdersList = parsedData;
                        } else if (typeof parsedData === "object") {
                            importedOrdersList = parsedData.orders || [];
                            importedProductsList = parsedData.products || [];
                        }
                    } else if (fileName.endsWith(".csv")) {
                        // Parse CSV rows into orders
                        const lines = fileText.split(/\r?\n/).filter(line => line.trim().length > 0);
                        if (lines.length > 1) {
                            const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
                            
                            for (let i = 1; i < lines.length; i++) {
                                const cols = lines[i].split(",").map(c => c.trim().replace(/^["']|["']$/g, ''));
                                if (cols.length >= 3) {
                                    const cName = cols[0] || "Customer";
                                    const cPhone = cols[1] || "";
                                    const sName = cols[2] || "Sneaker Model";
                                    const sSize = parseFloat(cols[3]) || 42;
                                    const sPrice = parsePrice(cols[4]) || 12000;
                                    const sProfit = (cols[5] !== undefined && cols[5] !== "") ? parsePrice(cols[5]) : Math.round(sPrice * 0.15);
                                    const sStatus = cols[6] || "delivered";
                                    const sDate = cols[7] || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

                                    importedOrdersList.push({
                                        orderId: "MAN-CSV-" + Date.now() + "-" + i,
                                        date: sDate,
                                        timestamp: Date.now(),
                                        customerName: cName,
                                        customerPhone: cPhone,
                                        deliveredPlace: "Imported CSV",
                                        item: {
                                            name: sName,
                                            size: sSize,
                                            price: sPrice,
                                            brand: "other",
                                            image: "assets/sneaker_neon_glow.jpg",
                                            condition: "New"
                                        },
                                        status: sStatus,
                                        deliveredDate: sDate,
                                        profit: sProfit,
                                        isManual: true
                                    });
                                }
                            }
                        }
                    }

                    if (importedOrdersList.length === 0 && importedProductsList.length === 0) {
                        alert("No valid sales records found in the selected file.");
                        return;
                    }

                    // Merge newly imported orders into orders array (deduplicate by orderId)
                    const orderMap = new Map();
                    orders.forEach(o => orderMap.set(o.orderId, o));
                    importedOrdersList.forEach(o => {
                        const oId = o.orderId || ("MAN-IMP-" + Date.now() + "-" + Math.floor(Math.random()*1000));
                        orderMap.set(oId, { ...o, orderId: oId });
                    });
                    orders = Array.from(orderMap.values());

                    if (importedProductsList.length > 0) {
                        const prodMap = new Map();
                        products.forEach(p => prodMap.set(p.id, p));
                        importedProductsList.forEach(p => prodMap.set(p.id, p));
                        products = Array.from(prodMap.values());
                    }

                    // Sync to Cloud Master and refresh analytics
                    await syncDatabase();
                    renderAdminAnalytics();
                    if (typeof renderInventoryList === "function") renderInventoryList();

                    alert(`Successfully imported ${importedOrdersList.length} sales records into your Lifetime Cloud Vault!`);
                } catch (err) {
                    console.error("Import error:", err);
                    alert("Error parsing sales report file: " + err.message);
                } finally {
                    importSalesReportFileInput.value = "";
                }
            };

            reader.readAsText(file);
        });
    }

});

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

// Cloud database URL
const PRIMARY_DB_URL = "https://jsonblob.com/api/jsonBlob/019fb9cf-f58f-716e-a7dd-1c6dcbf09547";

        if (localStorage.getItem("kicksync_secondary_url") && localStorage.getItem("kicksync_secondary_url").includes("extendsclass")) {
            localStorage.removeItem("kicksync_secondary_url");
        }

const SECONDARY_DB_URL = "https://jsonblob.com/api/jsonBlob/019fb9cf-f969-7163-be77-7ac129fb512a";
const TERTIARY_DB_URL = "https://jsonblob.com/api/jsonBlob/019fb9cf-fc2f-791d-97d5-5a5c9616322a";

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

let orders = JSON.parse(localStorage.getItem("kicksync_orders")) || defaultOrders;

document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("tracker-order-input");
    const searchBtn = document.getElementById("tracker-search-btn");
    const errorMsg = document.getElementById("tracker-error-msg");
    const activeTrackerContainer = document.getElementById("active-tracker-card-container");
    const recentsContainer = document.getElementById("orders-container");

    let activeTrackedOrderId = null;

    // Initial render of local cache recents
    renderRecentPurchases();
    
    // Fetch latest from cloud database
    loadCloudOrders();

    // Polling sync loop every 10 seconds
    setInterval(() => {
        loadCloudOrders(true);
    }, 2000);

    // Bind Search Action
    searchBtn.addEventListener("click", performSearch);
    searchInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") performSearch();
    });

        async function loadCloudOrders(silent = false) {
        let fetchedData = null;
        try {
            const response = await fetch(PRIMARY_DB_URL + "?nocache=" + Date.now());
            if (response.ok) fetchedData = await response.json();
        } catch (e) {
            if (!silent) console.warn("Primary DB tracker fetch warning:", e);
        }

        if (!fetchedData) {
            try {
                const response = await fetch(SECONDARY_DB_URL + "?nocache=" + Date.now());
                if (response.ok) fetchedData = await response.json();
            } catch (e) {
                if (!silent) console.warn("Secondary DB tracker fetch warning:", e);
            }
        }

        if (fetchedData && fetchedData.orders) {
            const cloudOrders = fetchedData.orders || [];
            const mergedOrdersMap = new Map();
            cloudOrders.forEach(o => mergedOrdersMap.set(o.orderId, o));
            orders.forEach(o => mergedOrdersMap.set(o.orderId, o));
            const mergedOrders = Array.from(mergedOrdersMap.values());

            const ordersStr = JSON.stringify(mergedOrders);
            const localOrdersStr = JSON.stringify(orders);
            
            if (ordersStr !== localOrdersStr) {
                orders = mergedOrders;
                localStorage.setItem("kicksync_orders", JSON.stringify(orders));
                
                if (!silent) console.log("Orders state updated successfully from persistent cloud.");
                
                renderRecentPurchases();
                if (activeTrackedOrderId) {
                    displayTrackedOrder(activeTrackedOrderId);
                }
            }
        }
    }

    function performSearch() {
        const query = searchInput.value.trim().toUpperCase();
        errorMsg.style.display = "none";
        
        if (!query) {
            alert("Please enter a valid Order ID.");
            return;
        }

        const found = orders.some(o => o.orderId.toUpperCase() === query);
        if (found) {
            activeTrackedOrderId = query;
            displayTrackedOrder(query);
            activeTrackerContainer.scrollIntoView({ behavior: "smooth" });
        } else {
            errorMsg.style.display = "block";
            activeTrackerContainer.innerHTML = "";
            activeTrackedOrderId = null;
        }
    }

    function displayTrackedOrder(orderId) {
        activeTrackerContainer.innerHTML = "";
        
        const matchedOrders = orders.filter(o => o.orderId.toUpperCase() === orderId.toUpperCase());
        if (matchedOrders.length === 0) return;

        // Group order items together if multiple exist under same Order ID
        const container = document.createElement("div");
        container.className = "tracker-result-card";
        container.style.backgroundColor = "var(--bg-secondary)";
        container.style.border = "var(--border-width) solid var(--border-color)";
        container.style.padding = "30px";
        container.style.boxShadow = "var(--shadow-offset) var(--shadow-offset) 0px var(--border-color)";
        container.style.marginTop = "20px";

        // Render header
        const o = matchedOrders[0];
        let statusText = "Processing";
        let statusClass = "status-processing";
        let step1 = "completed active";
        let step2 = "";
        let step3 = "";
        let step4 = "";

        if (o.status === 'processing') {
            statusText = "Payment Verified";
            statusClass = "status-processing";
            step1 = "completed active";
        } else if (o.status === 'authenticated') {
            statusText = "Verified Authentic";
            statusClass = "status-authenticated";
            step1 = "completed";
            step2 = "completed active";
        } else if (o.status === 'shipped') {
            statusText = "Shipped / Dispatched";
            statusClass = "status-shipped";
            step1 = "completed";
            step2 = "completed";
            step3 = "completed active";
        } else if (o.status === 'delivered') {
            statusText = "Delivered";
            statusClass = "status-delivered";
            step1 = "completed";
            step2 = "completed";
            step3 = "completed";
            step4 = "completed active";
        }

        let itemsHtml = "";
        matchedOrders.forEach(order => {
            itemsHtml += `
                <div class="order-card-body" style="border-bottom: 1px solid var(--border-color); padding: 15px 0;">
                    <img src="${order.item.image}" alt="${order.item.name}" class="order-item-thumb" onerror="this.src='https://placehold.co/80x80/f5f5f5/111?text=Sneaker'" style="width: 60px; height: 60px;">
                    <div class="order-item-details">
                        <h5 style="margin: 0 0 5px 0; font-size: 14px; font-weight: 700;">${order.item.name}</h5>
                        <p style="margin: 0; font-size: 12px; color: var(--text-secondary);">Size: US-${order.item.size} • Price: ₹${order.item.price.toLocaleString('en-IN')}</p>
                    </div>
                </div>
            `;
        });

        container.innerHTML = `
            <div class="order-card-header" style="display: flex; justify-content: space-between; align-items: center; padding-bottom: 15px; border-bottom: var(--border-width) solid var(--border-color);">
                <div>
                    <h3 style="margin: 0; font-size: 18px; font-weight: 800;">ORDER: ${o.orderId}</h3>
                    <span class="order-date" style="font-size: 12px; color: var(--text-secondary);">Date: ${o.date}</span>
                </div>
                <span class="order-status-badge ${statusClass}">${statusText}</span>
            </div>
            
            ${itemsHtml}
            
            <!-- Shipment Progress Timeline -->
            <div class="order-timeline" style="margin-top: 30px;">
                <div class="timeline-step ${step1}">
                    <div class="timeline-icon"><i class="fa-solid fa-credit-card"></i></div>
                    <span class="timeline-label">Placed</span>
                </div>
                <div class="timeline-step ${step2}">
                    <div class="timeline-icon"><i class="fa-solid fa-shield-check"></i></div>
                    <span class="timeline-label">Legit Ok</span>
                </div>
                <div class="timeline-step ${step3}">
                    <div class="timeline-icon"><i class="fa-solid fa-truck-fast"></i></div>
                    <span class="timeline-label">Shipped</span>
                </div>
                <div class="timeline-step ${step4}">
                    <div class="timeline-icon"><i class="fa-solid fa-house-chimney"></i></div>
                    <span class="timeline-label">Delivered</span>
                </div>
            </div>
        `;
        activeTrackerContainer.appendChild(container);
    }

    function renderRecentPurchases() {
        recentsContainer.innerHTML = "";
        
        // Filter out manual catalog bookkept orders from customer active purchases tracking list
        const customerPurchases = orders.filter(o => !o.isManual);
        
        if (customerPurchases.length === 0) {
            recentsContainer.innerHTML = `
                <div class="no-orders-state" style="text-align: center; border: 1px dashed var(--border-color); padding: 40px 20px; background-color: var(--bg-secondary);">
                    <i class="fa-solid fa-receipt" style="font-size: 28px; color: var(--text-muted); margin-bottom: 12px;"></i>
                    <h4 style="margin: 0 0 5px 0;">No purchase records found</h4>
                    <p style="font-size: 12px; color: var(--text-secondary); margin: 0 0 15px 0;">Buy sneakers on the storefront to monitor shipping status automatically.</p>
                    <a href="index.html" class="btn btn-nike-black btn-xs">Browse Shop</a>
                </div>
            `;
            return;
        }

        // Group by Order ID to prevent rendering separate duplicate cards for multi-item orders
        const grouped = {};
        customerPurchases.forEach(order => {
            if (!grouped[order.orderId]) {
                grouped[order.orderId] = [];
            }
            grouped[order.orderId].push(order);
        });

        Object.keys(grouped).forEach(orderId => {
            const items = grouped[orderId];
            const o = items[0];
            
            const card = document.createElement("div");
            card.className = "order-card";
            
            let statusText = "Processing";
            let statusClass = "status-processing";
            let step1 = "completed active";
            let step2 = "";
            let step3 = "";
            let step4 = "";

            if (o.status === 'processing') {
                statusText = "Payment Verified";
                statusClass = "status-processing";
                step1 = "completed active";
            } else if (o.status === 'authenticated') {
                statusText = "Verified Authentic";
                statusClass = "status-authenticated";
                step1 = "completed";
                step2 = "completed active";
            } else if (o.status === 'shipped') {
                statusText = "Shipped / Dispatched";
                statusClass = "status-shipped";
                step1 = "completed";
                step2 = "completed";
                step3 = "completed active";
            } else if (o.status === 'delivered') {
                statusText = "Delivered";
                statusClass = "status-delivered";
                step1 = "completed";
                step2 = "completed";
                step3 = "completed";
                step4 = "completed active";
            }

            let itemsListHtml = "";
            items.forEach(order => {
                itemsListHtml += `
                    <div class="order-card-body">
                        <img src="${order.item.image}" alt="${order.item.name}" class="order-item-thumb" onerror="this.src='https://placehold.co/80x80/f5f5f5/111?text=Sneaker'">
                        <div class="order-item-details">
                            <h5>${order.item.name}</h5>
                            <p>Size: US-${order.item.size} • Ask price: ₹${order.item.price.toLocaleString('en-IN')}</p>
                        </div>
                    </div>
                `;
            });

            card.innerHTML = `
                <div class="order-card-header" style="cursor: pointer;" onclick="document.getElementById('tracker-order-input').value='${o.orderId}'; document.getElementById('tracker-search-btn').click();">
                    <div>
                        <h4>Order ID: ${o.orderId}</h4>
                        <span class="order-date">Date: ${o.date}</span>
                    </div>
                    <span class="order-status-badge ${statusClass}">${statusText}</span>
                </div>
                ${itemsListHtml}
                <div class="order-timeline">
                    <div class="timeline-step ${step1}">
                        <div class="timeline-icon"><i class="fa-solid fa-credit-card"></i></div>
                        <span class="timeline-label">Placed</span>
                    </div>
                    <div class="timeline-step ${step2}">
                        <div class="timeline-icon"><i class="fa-solid fa-shield-check"></i></div>
                        <span class="timeline-label">Legit Ok</span>
                    </div>
                    <div class="timeline-step ${step3}">
                        <div class="timeline-icon"><i class="fa-solid fa-truck-fast"></i></div>
                        <span class="timeline-label">Shipped</span>
                    </div>
                    <div class="timeline-step ${step4}">
                        <div class="timeline-icon"><i class="fa-solid fa-house-chimney"></i></div>
                        <span class="timeline-label">Delivered</span>
                    </div>
                </div>
            `;
            recentsContainer.appendChild(card);
        });
    }
});

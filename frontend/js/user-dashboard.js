// ================= User Dashboard JS =================
// Real backend mode only
// No localStorage request data used

const USER_API_URL = "http://localhost:5000/api";

let indiaMap;
let userMarker;

const serviceCities = [
    { name: "Kolkata", lat: 22.5726, lng: 88.3639, services: "Tyre, Battery, Towing, Engine Support" },
    { name: "Delhi", lat: 28.6139, lng: 77.2090, services: "Tyre, Battery, Towing, Fuel Support" },
    { name: "Mumbai", lat: 19.0760, lng: 72.8777, services: "Tyre, Battery, Towing, Emergency Support" },
    { name: "Bengaluru", lat: 12.9716, lng: 77.5946, services: "Tyre, Battery, Engine, Towing" },
    { name: "Chennai", lat: 13.0827, lng: 80.2707, services: "Tyre, Battery, Fuel, Towing" },
    { name: "Hyderabad", lat: 17.3850, lng: 78.4867, services: "Battery, Engine, Towing, Emergency Support" },
    { name: "Pune", lat: 18.5204, lng: 73.8567, services: "Tyre, Battery, Fuel, Engine Support" },
    { name: "Ahmedabad", lat: 23.0225, lng: 72.5714, services: "Tyre, Battery, Towing, Fuel Support" }
];

// ================= Auth Helpers =================

function getUserToken() {
    return localStorage.getItem("token");
}

function logoutUser() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("mechanic");

    alert("Logged out successfully");
    window.location.href = "index.html";
}

// ================= Leaflet India Map =================

function initIndiaMap() {
    const mapElement = document.getElementById("indiaMap");

    if (!mapElement || typeof L === "undefined") return;

    indiaMap = L.map("indiaMap", {
        zoomControl: true,
        scrollWheelZoom: true
    }).setView([22.9734, 78.6569], 5);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "© OpenStreetMap"
    }).addTo(indiaMap);

    serviceCities.forEach((city) => {
        const marker = L.marker([city.lat, city.lng]).addTo(indiaMap);

        marker.bindPopup(`
            <div style="font-family: Inter, Arial; min-width: 190px;">
                <h3 style="margin-bottom: 6px; color:#0f172a;">${city.name}</h3>
                <p style="margin: 0 0 8px; color:#475569;">
                    RoadAssist services available here.
                </p>
                <strong style="color:#0077f0;">Services:</strong>
                <p style="margin: 5px 0 0; color:#334155;">${city.services}</p>
            </div>
        `);
    });

    setTimeout(() => {
        indiaMap.flyTo([22.9734, 78.6569], 5, {
            animate: true,
            duration: 1.8
        });
    }, 500);
}

function zoomToIndia() {
    if (!indiaMap) return;

    indiaMap.flyTo([22.9734, 78.6569], 5, {
        animate: true,
        duration: 1.5
    });
}

function flyToCity(cityName) {
    if (!indiaMap) return;

    const city = serviceCities.find(
        item => item.name.toLowerCase() === cityName.toLowerCase()
    );

    if (!city) return;

    indiaMap.flyTo([city.lat, city.lng], 12, {
        animate: true,
        duration: 1.7
    });

    L.popup()
        .setLatLng([city.lat, city.lng])
        .setContent(`
            <div style="font-family: Inter, Arial;">
                <h3 style="margin-bottom: 6px;">${city.name}</h3>
                <p>RoadAssist service is available in this city.</p>
                <strong>Available:</strong>
                <p>${city.services}</p>
            </div>
        `)
        .openOn(indiaMap);
}

async function searchLocationOnMap() {
    const input = document.getElementById("mapSearchInput");

    if (!input || !input.value.trim()) {
        alert("Please enter a city or location name");
        return;
    }

    const location = input.value.trim();

    const localCity = serviceCities.find(
        city => city.name.toLowerCase() === location.toLowerCase()
    );

    if (localCity) {
        flyToCity(localCity.name);
        return;
    }

    try {
        const searchUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location + ", India")}`;

        const response = await fetch(searchUrl);
        const data = await response.json();

        if (!data.length) {
            alert("Location not found. Try another city or place.");
            return;
        }

        const lat = Number(data[0].lat);
        const lon = Number(data[0].lon);
        const displayName = data[0].display_name;

        indiaMap.flyTo([lat, lon], 13, {
            animate: true,
            duration: 1.8
        });

        L.popup()
            .setLatLng([lat, lon])
            .setContent(`
                <div style="font-family: Inter, Arial;">
                    <h3 style="margin-bottom: 6px;">Search Result</h3>
                    <p>${displayName}</p>
                    <p style="color:#0077f0;">
                        <strong>Nearby service availability can be checked from RoadAssist providers.</strong>
                    </p>
                </div>
            `)
            .openOn(indiaMap);

    } catch (error) {
        console.error("Map search error:", error);
        alert("Unable to search location right now. Please check internet connection.");
    }
}

function locateUserOnMap() {
    if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser.");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            indiaMap.flyTo([lat, lng], 14, {
                animate: true,
                duration: 1.8
            });

            if (userMarker) {
                indiaMap.removeLayer(userMarker);
            }

            userMarker = L.marker([lat, lng]).addTo(indiaMap);

            userMarker.bindPopup(`
                <div style="font-family: Inter, Arial;">
                    <h3>Your Current Location</h3>
                    <p>RoadAssist can use this location for emergency service requests.</p>
                </div>
            `).openPopup();
        },
        () => {
            alert("Please allow location permission to detect your location.");
        }
    );
}

// ================= Quick Service Redirect =================

function openQuickHelp(serviceName) {
    const encodedService = encodeURIComponent(serviceName);
    window.location.href = `quick-help.html?service=${encodedService}`;
}

// ================= Backend User Requests =================

async function loadDashboardRequests() {
    const container = document.getElementById("userRequests");

    if (!container) return;

    const token = getUserToken();

    if (!token) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    try {
        const response = await fetch(`${USER_API_URL}/requests/my`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const requests = await response.json();

        if (!response.ok) {
            container.innerHTML = `
                <div class="empty-request-box">
                    <i class="fa-solid fa-circle-exclamation"></i>
                    <h3>Unable to load requests</h3>
                    <p>${requests.message || "Please try again later."}</p>
                </div>
            `;
            return;
        }

        if (!requests.length) {
            container.innerHTML = `
                <div class="empty-request-box">
                    <i class="fa-solid fa-folder-open"></i>
                    <h3>No service requests yet</h3>
                    <p>You have not requested any roadside assistance yet.</p>
                    <a href="request-help.html" class="primary-dashboard-btn">Create Request</a>
                </div>
            `;
            return;
        }

        container.innerHTML = requests.map(req => `
            <div class="card request-item-card">
                <div class="request-card-top">
                    <div>
                        <h3>${req.problemType || "Roadside Assistance"}</h3>
                        <span class="status">${req.status || "Pending"}</span>
                    </div>
                </div>

                ${
                    req.mechanicId
                        ? `
                            <div class="user-mechanic-profile">
                                <div class="user-mechanic-icon">
                                    <i class="fa-solid fa-user-gear"></i>
                                </div>

                                <div class="user-mechanic-details">
                                    <h4>${req.mechanicId.userId?.name || "Assigned Mechanic"}</h4>
                                    <p><i class="fa-solid fa-phone"></i> ${req.mechanicId.userId?.phone || "Phone not available"}</p>
                                    <p><i class="fa-solid fa-envelope"></i> ${req.mechanicId.userId?.email || "Email not available"}</p>
                                    <p><i class="fa-solid fa-screwdriver-wrench"></i> ${req.mechanicId.serviceType || "General Service"}</p>
                                    <p><i class="fa-solid fa-briefcase"></i> ${req.mechanicId.experience || "Experience not available"}</p>
                                    <p><i class="fa-solid fa-star"></i> Rating: ${req.mechanicId.rating || 4.5} / 5</p>
                                </div>
                            </div>
                        `
                        : `
                            <div class="waiting-mechanic-box">
                                <i class="fa-solid fa-clock"></i>
                                <div>
                                    <h4>Waiting for mechanic</h4>
                                    <p>Your request is pending. A mechanic will be assigned after accepting your job.</p>
                                </div>
                            </div>
                        `
                }

                <p><b>Description:</b> ${req.description || "No description"}</p>
                <p><b>Phone:</b> ${req.phone || "Not added"}</p>
                <p><b>Priority:</b> ${req.priority || "Normal"}</p>
                <p><b>Vehicle Type:</b> ${req.vehicleType || "Not added"}</p>
                <p><b>Vehicle Number:</b> ${req.vehicleNumber || "Not added"}</p>
                <p><b>Location:</b> ${req.location || "Location not added"}</p>
                <p class="small-text">Created: ${req.createdAt ? new Date(req.createdAt).toLocaleString() : "Not available"}</p>
            </div>
        `).join("");

    } catch (error) {
        console.error("User request load error:", error);

        container.innerHTML = `
            <div class="empty-request-box">
                <i class="fa-solid fa-wifi"></i>
                <h3>Backend connection failed</h3>
                <p>Please check if your backend server is running.</p>
            </div>
        `;
    }
}

async function updateDashboardStats() {
    const totalElement = document.getElementById("totalRequests");
    const pendingElement = document.getElementById("pendingRequestsCount");
    const completedElement = document.getElementById("completedRequestsCount");

    if (!totalElement || !pendingElement || !completedElement) return;

    const token = getUserToken();

    if (!token) {
        totalElement.innerText = "0";
        pendingElement.innerText = "0";
        completedElement.innerText = "0";
        return;
    }

    try {
        const response = await fetch(`${USER_API_URL}/requests/my`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const requests = await response.json();

        if (!Array.isArray(requests)) {
            totalElement.innerText = "0";
            pendingElement.innerText = "0";
            completedElement.innerText = "0";
            return;
        }

        totalElement.innerText = requests.length;
        pendingElement.innerText = requests.filter(req => req.status === "Pending").length;
        completedElement.innerText = requests.filter(req => req.status === "Completed").length;

    } catch (error) {
        console.error("Stats error:", error);

        totalElement.innerText = "0";
        pendingElement.innerText = "0";
        completedElement.innerText = "0";
    }
}

// ================= Page Init =================

document.addEventListener("DOMContentLoaded", () => {
    initIndiaMap();
    updateDashboardStats();
    loadDashboardRequests();
});
// ================= Mechanic Dashboard JS =================
// Real backend mode only
// No localStorage request data used

const MECHANIC_API_URL = "http://localhost:5000/api";

let mechanicMap;
let mechanicMarker;

const mechanicCities = [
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

function getMechanicToken() {
    return localStorage.getItem("token");
}

function getLoggedInUser() {
    return JSON.parse(localStorage.getItem("user") || "null");
}

function logoutMechanic() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("mechanic");

    alert("Logged out successfully");
    window.location.href = "index.html";
}

// ================= Mechanic Profile =================

function loadMechanicProfile() {
    const user = getLoggedInUser();
    const mechanicName = document.getElementById("mechanicName");

    if (mechanicName) {
        mechanicName.innerText = user?.name || "Mechanic";
    }
}

// ================= Availability UI =================

function toggleAvailability() {
    const text = document.getElementById("availabilityText");
    const btn = document.getElementById("availabilityBtn");

    const current = localStorage.getItem("mechanicAvailability") || "available";

    if (current === "available") {
        localStorage.setItem("mechanicAvailability", "busy");

        if (text) {
            text.innerText = "Currently Busy";
            text.style.color = "#dc2626";
        }

        if (btn) {
            btn.innerText = "Set Available";
        }
    } else {
        localStorage.setItem("mechanicAvailability", "available");

        if (text) {
            text.innerText = "Available for Jobs";
            text.style.color = "#16a34a";
        }

        if (btn) {
            btn.innerText = "Set Busy";
        }
    }
}

function loadAvailability() {
    const text = document.getElementById("availabilityText");
    const btn = document.getElementById("availabilityBtn");

    const current = localStorage.getItem("mechanicAvailability") || "available";

    if (current === "busy") {
        if (text) {
            text.innerText = "Currently Busy";
            text.style.color = "#dc2626";
        }

        if (btn) {
            btn.innerText = "Set Available";
        }
    } else {
        if (text) {
            text.innerText = "Available for Jobs";
            text.style.color = "#16a34a";
        }

        if (btn) {
            btn.innerText = "Set Busy";
        }
    }
}

// ================= Status Helper =================

function getStatusClass(status) {
    if (status === "Pending") return "pending";
    if (status === "Accepted") return "accepted";
    if (status === "On the Way") return "way";
    if (status === "Completed") return "completed";
    if (status === "Cancelled") return "cancelled";
    return "";
}

// ================= Available Requests =================

async function loadAvailableRequests() {
    const container = document.getElementById("availableRequests");

    if (!container) return;

    const token = getMechanicToken();

    if (!token) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    try {
        const response = await fetch(`${MECHANIC_API_URL}/requests/pending`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const requests = await response.json();

        if (!response.ok) {
            container.innerHTML = `
                <div class="empty-box">
                    <i class="fa-solid fa-circle-exclamation"></i>
                    <h3>Unable to load requests</h3>
                    <p>${requests.message || "Please try again later."}</p>
                </div>
            `;
            return;
        }

        if (!requests.length) {
            container.innerHTML = `
                <div class="empty-box">
                    <i class="fa-solid fa-bell-slash"></i>
                    <h3>No Available Requests</h3>
                    <p>There are no pending roadside assistance requests right now.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = requests.map(req => `
            <div class="mechanic-request-card">
                <div class="request-top">
                    <div>
                        <h3>${req.problemType || "Roadside Assistance"}</h3>
                        <span class="request-status ${getStatusClass(req.status)}">${req.status || "Pending"}</span>
                    </div>
                    <span class="request-id">${req._id}</span>
                </div>

                <div class="request-info">
                    <p><i class="fa-solid fa-user"></i> <b>User:</b> ${req.userId?.name || "User"}</p>
                    <p><i class="fa-solid fa-phone"></i> <b>User Phone:</b> ${req.phone || req.userId?.phone || "Not added"}</p>
                    <p><i class="fa-solid fa-envelope"></i> <b>User Email:</b> ${req.userId?.email || "Not available"}</p>
                    <p><i class="fa-solid fa-location-dot"></i> <b>User Location:</b> ${req.location || "Not added"}</p>
                    <p><i class="fa-solid fa-car"></i> <b>Vehicle:</b> ${req.vehicleType || "Not added"} ${req.vehicleNumber || ""}</p>
                    <p><i class="fa-solid fa-signal"></i> <b>Priority:</b> ${req.priority || "Normal"}</p>
                    <p><i class="fa-solid fa-align-left"></i> <b>Description:</b> ${req.description || "No description"}</p>
                    <p><i class="fa-solid fa-clock"></i> <b>Created:</b> ${req.createdAt ? new Date(req.createdAt).toLocaleString() : "Not available"}</p>
                </div>

                <div class="request-actions">
                    <button class="accept-btn" onclick="acceptBackendRequest('${req._id}')">
                        <i class="fa-solid fa-check"></i>
                        Accept Job
                    </button>

                    ${
                        req.userLatitude && req.userLongitude
                            ? `
                                <a class="map-btn" target="_blank" href="https://www.google.com/maps?q=${req.userLatitude},${req.userLongitude}">
                                    <i class="fa-solid fa-map-location-dot"></i>
                                    Open Map
                                </a>
                            `
                            : ""
                    }
                </div>
            </div>
        `).join("");

    } catch (error) {
        console.error("Pending requests error:", error);

        container.innerHTML = `
            <div class="empty-box">
                <i class="fa-solid fa-wifi"></i>
                <h3>Backend connection failed</h3>
                <p>Please check if your backend server is running.</p>
            </div>
        `;
    }
}

// ================= Mechanic Jobs =================

async function loadMechanicJobs() {
    const container = document.getElementById("mechanicJobs");

    if (!container) return;

    const token = getMechanicToken();

    if (!token) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    try {
        const response = await fetch(`${MECHANIC_API_URL}/requests/mechanic`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const requests = await response.json();

        if (!response.ok) {
            container.innerHTML = `
                <div class="empty-box">
                    <i class="fa-solid fa-circle-exclamation"></i>
                    <h3>Unable to load jobs</h3>
                    <p>${requests.message || "Please try again later."}</p>
                </div>
            `;
            return;
        }

        if (!requests.length) {
            container.innerHTML = `
                <div class="empty-box">
                    <i class="fa-solid fa-briefcase"></i>
                    <h3>No Accepted Jobs</h3>
                    <p>Accepted and completed jobs will appear here.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = requests.map(req => `
            <div class="mechanic-request-card">
                <div class="request-top">
                    <div>
                        <h3>${req.problemType || "Roadside Assistance"}</h3>
                        <span class="request-status ${getStatusClass(req.status)}">${req.status || "Accepted"}</span>
                    </div>
                    <span class="request-id">${req._id}</span>
                </div>

                <div class="request-info">
                    <p><i class="fa-solid fa-user"></i> <b>User:</b> ${req.userId?.name || "User"}</p>
                    <p><i class="fa-solid fa-phone"></i> <b>User Phone:</b> ${req.phone || req.userId?.phone || "Not added"}</p>
                    <p><i class="fa-solid fa-envelope"></i> <b>User Email:</b> ${req.userId?.email || "Not available"}</p>
                    <p><i class="fa-solid fa-location-dot"></i> <b>User Location:</b> ${req.location || "Not added"}</p>
                    <p><i class="fa-solid fa-car"></i> <b>Vehicle:</b> ${req.vehicleType || "Not added"} ${req.vehicleNumber || ""}</p>
                    <p><i class="fa-solid fa-signal"></i> <b>Priority:</b> ${req.priority || "Normal"}</p>
                    <p><i class="fa-solid fa-align-left"></i> <b>Description:</b> ${req.description || "No description"}</p>
                    <p><i class="fa-solid fa-clock"></i> <b>Created:</b> ${req.createdAt ? new Date(req.createdAt).toLocaleString() : "Not available"}</p>
                </div>

                <div class="request-actions">
                    ${
                        req.status === "Accepted"
                            ? `
                                <button class="way-btn" onclick="updateBackendJobStatus('${req._id}', 'On the Way')">
                                    <i class="fa-solid fa-route"></i>
                                    On the Way
                                </button>
                            `
                            : ""
                    }

                    ${
                        req.status === "Accepted" || req.status === "On the Way"
                            ? `
                                <button class="complete-btn" onclick="updateBackendJobStatus('${req._id}', 'Completed')">
                                    <i class="fa-solid fa-circle-check"></i>
                                    Completed
                                </button>
                            `
                            : ""
                    }

                    ${
                        req.userLatitude && req.userLongitude
                            ? `
                                <a class="map-btn" target="_blank" href="https://www.google.com/maps?q=${req.userLatitude},${req.userLongitude}">
                                    <i class="fa-solid fa-map-location-dot"></i>
                                    Open Map
                                </a>
                            `
                            : ""
                    }
                </div>
            </div>
        `).join("");

    } catch (error) {
        console.error("Mechanic jobs error:", error);

        container.innerHTML = `
            <div class="empty-box">
                <i class="fa-solid fa-wifi"></i>
                <h3>Backend connection failed</h3>
                <p>Please check if your backend server is running.</p>
            </div>
        `;
    }
}

// ================= Accept / Status APIs =================

async function acceptBackendRequest(id) {
    const token = getMechanicToken();

    if (!token) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    try {
        const response = await fetch(`${MECHANIC_API_URL}/requests/${id}/accept`, {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to accept request.");
            return;
        }

        alert("Request accepted successfully.");
        refreshMechanicDashboard();

    } catch (error) {
        console.error("Accept request error:", error);
        alert("Backend connection failed.");
    }
}

async function updateBackendJobStatus(id, status) {
    const token = getMechanicToken();

    if (!token) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    try {
        const response = await fetch(`${MECHANIC_API_URL}/requests/${id}/status`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ status })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to update status.");
            return;
        }

        alert(`Job status updated to ${status}.`);
        refreshMechanicDashboard();

    } catch (error) {
        console.error("Status update error:", error);
        alert("Backend connection failed.");
    }
}

// ================= Stats =================

async function updateMechanicStats() {
    const availableElement = document.getElementById("availableCount");
    const acceptedElement = document.getElementById("acceptedCount");
    const completedElement = document.getElementById("completedCount");

    if (!availableElement || !acceptedElement || !completedElement) return;

    const token = getMechanicToken();

    if (!token) {
        availableElement.innerText = "0";
        acceptedElement.innerText = "0";
        completedElement.innerText = "0";
        return;
    }

    try {
        const pendingResponse = await fetch(`${MECHANIC_API_URL}/requests/pending`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const jobsResponse = await fetch(`${MECHANIC_API_URL}/requests/mechanic`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const pending = await pendingResponse.json();
        const jobs = await jobsResponse.json();

        availableElement.innerText = Array.isArray(pending) ? pending.length : 0;

        acceptedElement.innerText = Array.isArray(jobs)
            ? jobs.filter(req => req.status === "Accepted" || req.status === "On the Way").length
            : 0;

        completedElement.innerText = Array.isArray(jobs)
            ? jobs.filter(req => req.status === "Completed").length
            : 0;

    } catch (error) {
        console.error("Mechanic stats error:", error);

        availableElement.innerText = "0";
        acceptedElement.innerText = "0";
        completedElement.innerText = "0";
    }
}

function refreshMechanicDashboard() {
    loadAvailableRequests();
    loadMechanicJobs();
    updateMechanicStats();
}

// ================= Mechanic Map =================

function initMechanicMap() {
    const mapElement = document.getElementById("mechanicMap");

    if (!mapElement || typeof L === "undefined") return;

    mechanicMap = L.map("mechanicMap", {
        zoomControl: true,
        scrollWheelZoom: true
    }).setView([22.9734, 78.6569], 5);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "© OpenStreetMap"
    }).addTo(mechanicMap);

    mechanicCities.forEach((city) => {
        const marker = L.marker([city.lat, city.lng]).addTo(mechanicMap);

        marker.bindPopup(`
            <div style="font-family: Inter, Arial; min-width: 190px;">
                <h3 style="margin-bottom: 6px; color:#0f172a;">${city.name}</h3>
                <p style="margin: 0 0 8px; color:#475569;">
                    RoadAssist mechanic services available here.
                </p>
                <strong style="color:#0077f0;">Services:</strong>
                <p style="margin: 5px 0 0; color:#334155;">${city.services}</p>
            </div>
        `);
    });
}

function mechanicMapIndiaView() {
    if (!mechanicMap) return;

    mechanicMap.flyTo([22.9734, 78.6569], 5, {
        animate: true,
        duration: 1.5
    });
}

async function searchMechanicMapLocation() {
    const input = document.getElementById("mechanicMapSearch");

    if (!input || !input.value.trim()) {
        alert("Please enter a city or location name.");
        return;
    }

    const location = input.value.trim();

    const localCity = mechanicCities.find(
        city => city.name.toLowerCase() === location.toLowerCase()
    );

    if (localCity) {
        mechanicMap.flyTo([localCity.lat, localCity.lng], 12, {
            animate: true,
            duration: 1.7
        });

        L.popup()
            .setLatLng([localCity.lat, localCity.lng])
            .setContent(`
                <div style="font-family: Inter, Arial;">
                    <h3>${localCity.name}</h3>
                    <p>${localCity.services}</p>
                </div>
            `)
            .openOn(mechanicMap);

        return;
    }

    try {
        const searchUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location + ", India")}`;
        const response = await fetch(searchUrl);
        const data = await response.json();

        if (!data.length) {
            alert("Location not found.");
            return;
        }

        const lat = Number(data[0].lat);
        const lon = Number(data[0].lon);

        mechanicMap.flyTo([lat, lon], 13, {
            animate: true,
            duration: 1.8
        });

        L.popup()
            .setLatLng([lat, lon])
            .setContent(`
                <div style="font-family: Inter, Arial;">
                    <h3>Search Result</h3>
                    <p>${data[0].display_name}</p>
                </div>
            `)
            .openOn(mechanicMap);

    } catch (error) {
        console.error("Map search error:", error);
        alert("Unable to search location right now.");
    }
}

function detectMechanicCurrentLocation() {
    if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser.");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            mechanicMap.flyTo([lat, lng], 14, {
                animate: true,
                duration: 1.8
            });

            if (mechanicMarker) {
                mechanicMap.removeLayer(mechanicMarker);
            }

            mechanicMarker = L.marker([lat, lng]).addTo(mechanicMap);

            mechanicMarker.bindPopup(`
                <div style="font-family: Inter, Arial;">
                    <h3>Your Mechanic Location</h3>
                    <p>You are currently available from this location.</p>
                </div>
            `).openPopup();
        },
        () => {
            alert("Please allow location permission.");
        }
    );
}

// ================= Page Init =================

document.addEventListener("DOMContentLoaded", () => {
    loadMechanicProfile();
    loadAvailability();
    refreshMechanicDashboard();
    initMechanicMap();
});
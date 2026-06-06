const serviceDetails = {
    "Tyre Puncture": {
        title: "Tyre Puncture Assistance",
        description: "Request quick help for flat tyre repair, puncture support, or emergency tyre replacement.",
        icon: "fa-solid fa-circle-dot"
    },
    "Battery Jump Start": {
        title: "Battery Jump Start",
        description: "Request roadside support when your vehicle battery is dead or the vehicle does not start.",
        icon: "fa-solid fa-car-battery"
    },
    "Towing Service": {
        title: "Towing Service",
        description: "Request towing support to move your broken-down vehicle to a nearby garage or service center.",
        icon: "fa-solid fa-truck-pickup"
    },
    "Fuel Shortage": {
        title: "Fuel Shortage Help",
        description: "Request emergency fuel support when your vehicle runs out of fuel on the road.",
        icon: "fa-solid fa-gas-pump"
    }
};

function getQueryService() {
    const params = new URLSearchParams(window.location.search);
    return params.get("service") || "Emergency Support";
}

function getRequests() {
    return JSON.parse(localStorage.getItem("roadassistRequests") || "[]");
}

function saveRequests(requests) {
    localStorage.setItem("roadassistRequests", JSON.stringify(requests));
}

function loadQuickServiceDetails() {
    const service = getQueryService();
    const details = serviceDetails[service] || {
        title: service,
        description: "Request quick roadside emergency assistance.",
        icon: "fa-solid fa-screwdriver-wrench"
    };

    document.getElementById("serviceTitle").innerText = details.title;
    document.getElementById("serviceDescription").innerText = details.description;
    document.getElementById("selectedService").value = details.title;

    const icon = document.getElementById("serviceIcon");
    icon.className = details.icon;
}

function detectQuickLocation() {
    if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser.");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        function (position) {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            document.getElementById("quickLatitude").value = lat;
            document.getElementById("quickLongitude").value = lng;
            document.getElementById("quickLocation").value = `Latitude: ${lat}, Longitude: ${lng}`;

            alert("Location detected successfully");
        },
        function () {
            alert("Please allow location permission.");
        }
    );
}

function submitQuickHelp(event) {
    event.preventDefault();

    const service = document.getElementById("selectedService").value;
    const phone = document.getElementById("quickPhone").value;
    const location = document.getElementById("quickLocation").value;
    const latitude = document.getElementById("quickLatitude").value;
    const longitude = document.getElementById("quickLongitude").value;
    const description = document.getElementById("quickDescription").value;

    if (!service || !phone || !location) {
        alert("Please fill required details.");
        return;
    }

    const requests = getRequests();

    const newRequest = {
        id: "REQ-" + Date.now(),
        service,
        phone,
        location,
        latitude,
        longitude,
        description,
        status: "Pending",
        createdAt: new Date().toLocaleString()
    };

    requests.unshift(newRequest);
    saveRequests(requests);

    alert("Your quick help request has been submitted successfully.");

    window.location.href = "user-dashboard.html#my-requests";
}

function logoutUser() {
    localStorage.removeItem("testUser");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("mechanic");

    alert("Logged out successfully");
    window.location.href = "index.html";
}

document.addEventListener("DOMContentLoaded", loadQuickServiceDetails);
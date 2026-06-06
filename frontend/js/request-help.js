const REQUEST_API_URL = "http://localhost:5000/api";

function getRequestToken() {
    return localStorage.getItem("token");
}

function selectService(serviceName) {
    const problemType = document.getElementById("problemType");

    if (problemType) {
        problemType.value = serviceName;
    }

    document.querySelectorAll(".request-service-card").forEach(card => {
        card.classList.remove("active-service");
    });

    document.querySelectorAll(".request-service-card").forEach(card => {
        const title = card.querySelector("h3")?.innerText;

        if (
            title === serviceName ||
            serviceName.includes(title) ||
            title.includes(serviceName)
        ) {
            card.classList.add("active-service");
        }
    });

    document.getElementById("request-form-section").scrollIntoView({
        behavior: "smooth"
    });
}

function detectRequestLocation() {
    if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser.");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        function(position) {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            document.getElementById("userLatitude").value = lat;
            document.getElementById("userLongitude").value = lng;
            document.getElementById("userLocation").value = `Latitude: ${lat}, Longitude: ${lng}`;

            alert("Location detected successfully.");
        },
        function() {
            alert("Please allow location permission.");
        }
    );
}

async function submitRequestHelp(event) {
    event.preventDefault();

    const token = getRequestToken();

    if (!token) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    const payload = {
        problemType: document.getElementById("problemType").value,
        description: document.getElementById("description").value,
        phone: document.getElementById("phone").value,
        priority: document.getElementById("priority").value,
        vehicleType: document.getElementById("vehicleType").value,
        vehicleNumber: document.getElementById("vehicleNumber").value,
        location: document.getElementById("userLocation").value,
        userLatitude: document.getElementById("userLatitude").value,
        userLongitude: document.getElementById("userLongitude").value
    };

    if (!payload.problemType || !payload.phone || !payload.vehicleType || !payload.location) {
        alert("Please fill all required fields.");
        return;
    }

    try {
        const response = await fetch(`${REQUEST_API_URL}/requests`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Request submission failed.");
            return;
        }

        alert("Your roadside assistance request has been submitted successfully.");
        window.location.href = "user-dashboard.html#my-requests";

    } catch (error) {
        console.error("Request Error:", error);
        alert("Backend connection failed. Please check server.");
    }
}

function logoutRequestHelp() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("mechanic");
    window.location.href = "index.html";
}
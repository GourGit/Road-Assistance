const API_URL = "http://localhost:5000/api";

function saveSession(data) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    if (data.mechanic) {
        localStorage.setItem("mechanic", JSON.stringify(data.mechanic));
    } else {
        localStorage.removeItem("mechanic");
    }
}

function getToken() {
    return localStorage.getItem("token");
}

function getUser() {
    return JSON.parse(localStorage.getItem("user") || "null");
}

async function registerUser(event) {
    event.preventDefault();

    const role = document.getElementById("role").value;

    const payload = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim().toLowerCase(),
        password: document.getElementById("password").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        role,
        serviceType: document.getElementById("serviceType")?.value.trim() || "",
        experience: document.getElementById("experience")?.value.trim() || "",
        latitude: document.getElementById("latitude")?.value.trim() || 0,
        longitude: document.getElementById("longitude")?.value.trim() || 0
    };

    if (!payload.name || !payload.email || !payload.password || !payload.phone) {
        alert("Please fill all required fields.");
        return;
    }

    if (role === "mechanic" && (!payload.serviceType || !payload.experience)) {
        alert("Please fill mechanic service type and experience.");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Registration failed.");
            return;
        }

        saveSession(data);

        alert("Registration successful.");

        if (data.user.role === "mechanic") {
            window.location.href = "mechanic-dashboard.html";
        } else {
            window.location.href = "user-dashboard.html";
        }

    } catch (error) {
        console.error("Register Error:", error);
        alert("Backend connection failed. Please check if server is running.");
    }
}

async function loginUser(event) {
    event.preventDefault();

    const payload = {
        email: document.getElementById("email").value.trim().toLowerCase(),
        password: document.getElementById("password").value.trim()
    };

    if (!payload.email || !payload.password) {
        alert("Please enter email and password.");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Invalid email or password.");
            return;
        }

        saveSession(data);

        alert("Login successful.");

        if (data.user.role === "mechanic") {
            window.location.href = "mechanic-dashboard.html";
        } else {
            window.location.href = "user-dashboard.html";
        }

    } catch (error) {
        console.error("Login Error:", error);
        alert("Backend connection failed. Please check if server is running.");
    }
}

function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("mechanic");
    window.location.href = "index.html";
}

function logoutUser() {
    logout();
}

function logoutMechanic() {
    logout();
}

function logoutRequestHelp() {
    logout();
}

function toggleMechanicFields() {
    const role = document.getElementById("role")?.value;
    const mechanicFields = document.getElementById("mechanicFields");

    if (mechanicFields) {
        mechanicFields.style.display = role === "mechanic" ? "block" : "none";
    }
}

function getMechanicLocation() {
    navigator.geolocation.getCurrentPosition(
        function(position) {
            document.getElementById("latitude").value = position.coords.latitude;
            document.getElementById("longitude").value = position.coords.longitude;
            alert("Mechanic location detected successfully.");
        },
        function() {
            alert("Please allow location permission.");
        }
    );
}
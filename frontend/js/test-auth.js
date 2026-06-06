// ===============================
// Frontend Testing Auth System
// No backend required
// Demo accounts included
// ===============================

const demoAccounts = [
    {
        email: "user@roadassist.com",
        password: "user123",
        role: "user",
        name: "Demo User",
        phone: "9876543210"
    },
    {
        email: "mechanic@roadassist.com",
        password: "mechanic123",
        role: "mechanic",
        name: "Demo Mechanic",
        phone: "9876543211"
    }
];

function saveTestUser(user) {
    localStorage.setItem("testUser", JSON.stringify(user));
}

function getTestUser() {
    return JSON.parse(localStorage.getItem("testUser") || "null");
}

function registerUser(event) {
    event.preventDefault();

    const name = document.getElementById("name")?.value;
    const email = document.getElementById("email")?.value;
    const password = document.getElementById("password")?.value;
    const phone = document.getElementById("phone")?.value;
    const role = document.getElementById("role")?.value;

    if (!name || !email || !password || !phone || !role) {
        alert("Please fill all required fields");
        return;
    }

    const user = {
        name,
        email,
        password,
        phone,
        role
    };

    saveTestUser(user);

    alert(`Registration successful as ${role}`);

    if (role === "mechanic") {
        window.location.href = "mechanic-dashboard.html";
    } else {
        window.location.href = "user-dashboard.html";
    }
}

function loginUser(event) {
    event.preventDefault();

    const email = document.getElementById("email")?.value;
    const password = document.getElementById("password")?.value;

    if (!email || !password) {
        alert("Please enter email and password");
        return;
    }

    const savedUser = getTestUser();

    const demoUser = demoAccounts.find(
        account => account.email === email && account.password === password
    );

    const matchedUser =
        demoUser ||
        (savedUser && savedUser.email === email && savedUser.password === password ? savedUser : null);

    if (!matchedUser) {
        alert("Invalid email or password");
        return;
    }

    saveTestUser(matchedUser);

    alert(`Login successful as ${matchedUser.role}`);

    if (matchedUser.role === "mechanic") {
        window.location.href = "mechanic-dashboard.html";
    } else {
        window.location.href = "user-dashboard.html";
    }
}

function logout() {
    localStorage.removeItem("testUser");
    window.location.href = "index.html";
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
            alert("Mechanic location detected successfully");
        },
        function() {
            alert("Please allow location permission");
        }
    );
}
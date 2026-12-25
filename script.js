const overlay = document.getElementById("authOverlay");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

// Open Login
document.querySelector(".login-btn").onclick = () => {
    overlay.classList.add("active");
    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");
};

// Open Register
document.querySelector(".signup-btn").onclick = openRegister;

document.querySelector(".primary-btn").onclick = openRegister;

function openRegister() {
    overlay.classList.add("active");
    registerForm.classList.remove("hidden");
    loginForm.classList.add("hidden");
}

// Close Modal
document.getElementById("closeAuth").onclick = () => {
    overlay.classList.remove("active");
};

// Switch to Register
document.getElementById("showRegister").onclick = (e) => {
    e.preventDefault();
    openRegister();
};

// Switch to Login
document.getElementById("showLogin").onclick = (e) => {
    e.preventDefault();
    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");
};

// Register User
registerForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const user = {
        name: document.getElementById("regName").value,
        email: document.getElementById("regEmail").value,
        city: document.getElementById("regCity").value,
        password: document.getElementById("regPassword").value
    };

    let users = JSON.parse(localStorage.getItem("users")) || [];

    const exists = users.some(u => u.email === user.email);

    if (exists) {
        alert("Email already registered!");
        return;
    }

    users.push(user);

    localStorage.setItem("users", JSON.stringify(users));

    alert("Account created successfully!");

    registerForm.reset();

    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");
});

// Login User
loginForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    let users = JSON.parse(localStorage.getItem("users")) || [];

    const foundUser = users.find(
        u => u.email === email && u.password === password
    );

    if (foundUser) {
        localStorage.setItem("loggedInUser",
            JSON.stringify(foundUser));

        window.location.href = 
        "dashboard.html";
    } 
    else {
        alert("Invalid Email or Password!");
    }
});
const role = getSelectedRole();

if (!role) {
    window.location.href = "index.html";
}

const title = document.getElementById("title");
const roleLabel = document.getElementById("role-label");
const usernameGroup = document.getElementById("username-group");
const emailGroup = document.getElementById("email-group");
const submitBtn = document.getElementById("submit-btn");
const registerCopy = document.getElementById("register-copy");

title.textContent = `${role.charAt(0).toUpperCase()}${role.slice(1)} Login`;
roleLabel.textContent = role;

if (role === "student") {
    usernameGroup.classList.remove("hidden");
    emailGroup.classList.add("hidden");
    document.getElementById("username").required = true;
    document.getElementById("email").required = false;
} else {
    usernameGroup.classList.add("hidden");
    emailGroup.classList.remove("hidden");
    document.getElementById("username").required = false;
    document.getElementById("email").required = true;
}

if (role === "admin") {
    registerCopy.classList.add("hidden");
} else if (role === "teacher") {
    registerCopy.querySelector("a").setAttribute("href", "teacher-register.html");
}

togglePassword("show_password", "password");

document.getElementById("login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    showStatus("");
    setButtonLoading(submitBtn, true, "Login");

    const password = document.getElementById("password").value.trim();
    const payload = {
        password
    };

    if (role === "student") {
        payload.username = document.getElementById("username").value.trim();
        if (payload.username.length < 5 || payload.username.length > 50) {
            showStatus("Username must be between 5 and 50 characters.", "error");
            setButtonLoading(submitBtn, false, "Login");
            return;
        }
    } else {
        payload.email = document.getElementById("email").value.trim();
    }

    try {
        const response = await fetch(`${API_URL}/auth/account/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(formatApiError(data));
        }

        localStorage.setItem("access_token", data.access_token);
        localStorage.setItem("role", role);
        localStorage.setItem("selectedRole", role);
        localStorage.setItem("account_identity", role === "student" ? payload.username : payload.email);

        showStatus("Login successful. Redirecting...", "success");

        setTimeout(() => {
            window.location.href = role === "admin" || data.profile_completed ? "dashboard.html" : "profile.html";
        }, 500);
    } catch (error) {
        showStatus(error.message, "error");
    } finally {
        setButtonLoading(submitBtn, false, "Login");
    }
});

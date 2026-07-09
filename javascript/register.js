const role = getSelectedRole();

if (!role) {
    window.location.href = "index.html";
}

if (role === "teacher") {
    window.location.href = "teacher-register.html";
}

const title = document.getElementById("title");
const roleLabel = document.getElementById("role-label");
const usernameGroup = document.getElementById("username-group");
const emailGroup = document.getElementById("email-group");
const submitBtn = document.getElementById("submit-btn");

title.textContent = `${role === "student" ? "Student" : "Teacher"} Register`;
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

togglePassword("show_password", "password");

document.getElementById("register-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    showStatus("");
    setButtonLoading(submitBtn, true, "Create account");

    const password = document.getElementById("password").value.trim();
    const payload = {
        password,
        role
    };

    if (role === "student") {
        payload.username = document.getElementById("username").value.trim();
        if (payload.username.length < 5 || payload.username.length > 50) {
            showStatus("Username must be between 5 and 50 characters.", "error");
            setButtonLoading(submitBtn, false, "Create account");
            return;
        }
        if (!/^[A-Z]/.test(payload.username)) {
            showStatus("Username must start with an uppercase letter.", "error");
            setButtonLoading(submitBtn, false, "Create account");
            return;
        }
        if (password.toLowerCase() === payload.username.toLowerCase()) {
            showStatus("Password must not be the same as username.", "error");
            setButtonLoading(submitBtn, false, "Create account");
            return;
        }
    } else {
        payload.email = document.getElementById("email").value.trim();
    }

    try {
        const response = await fetch(`${API_URL}/auth/account/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(formatApiError(data));
        }

        localStorage.setItem("selectedRole", role);
        showStatus("Registration successful. Redirecting to login...", "success");

        setTimeout(() => {
            window.location.href = "login.html";
        }, 700);
    } catch (error) {
        showStatus(error.message, "error");
    } finally {
        setButtonLoading(submitBtn, false, "Create account");
    }
});

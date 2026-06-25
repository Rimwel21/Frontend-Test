const role = getSelectedRole();

if (!role) {
    window.location.href = "index.html";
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

    const payload = {
        password: document.getElementById("password").value.trim(),
        role
    };

    if (role === "student") {
        payload.username = document.getElementById("username").value.trim();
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

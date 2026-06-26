const API_URL = "http://127.0.0.1:8000";

function getSelectedRole() {
    const role = localStorage.getItem("selectedRole") || localStorage.getItem("role");
    return role === "student" || role === "teacher" || role === "admin" ? role : null;
}

function showStatus(message, type = "info") {
    const status = document.getElementById("form-status");
    if (!status) return;
    status.textContent = message || "";
    status.dataset.type = type;
}

function formatApiError(data) {
    if (!data) return "Request failed";
    if (typeof data.detail === "string") return data.detail;
    if (Array.isArray(data.detail)) {
        return data.detail.map((error) => error.msg || error.message || JSON.stringify(error)).join(", ");
    }
    if (data.detail) return JSON.stringify(data.detail);
    return data.message || "Request failed";
}

function togglePassword(buttonId, inputId) {
    const button = document.getElementById(buttonId);
    const input = document.getElementById(inputId);
    if (!button || !input) return;

    button.addEventListener("click", () => {
        input.type = input.type === "password" ? "text" : "password";
        button.textContent = input.type === "password" ? "Show" : "Hide";
    });
}

function setButtonLoading(button, loading, label) {
    if (!button) return;
    button.disabled = loading;
    button.textContent = loading ? "Please wait..." : label;
}

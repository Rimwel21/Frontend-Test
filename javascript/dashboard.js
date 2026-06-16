const role = localStorage.getItem("role");
const token = localStorage.getItem("access_token");

if (!role || !token) {
    window.location.href = "forbidden.html";
}

const welcome = document.getElementById("welcome");

welcome.textContent = `Welcome ${role}`;

document.getElementById("logout-btn").addEventListener("click", () => {

    localStorage.removeItem("access_token");
    localStorage.removeItem("role");
    localStorage.removeItem("selectedRole");

    window.location.href = "index.html";
});
const role = localStorage.getItem("selectedRole");

if (!role) {
    window.location.href = "index.html";
}

const title = document.getElementById("title");
const usernameGroup = document.getElementById("username-group");
const emailGroup = document.getElementById("email-group");

if (role === "student") {
    title.textContent = "Student Login";
    usernameGroup.style.display = "block";
    emailGroup.style.display = "none";
}

if (role === "teacher") {
    title.textContent = "Teacher Login";
    usernameGroup.style.display = "none";
    emailGroup.style.display = "block";
}

document.getElementById("login-form").addEventListener("submit", async (e) => {

    e.preventDefault();

    const password = document.getElementById("password").value.trim();

    const payload = { password };

    if (role === "student") {

        const username = document.getElementById("username").value.trim();

        if (!username) return alert("Username is required");

        payload.username = username;
    }

    if (role === "teacher") {

        const email = document.getElementById("email").value.trim();

        if (!email) return alert("Email is required");

        payload.email = email;
    }

    try {

        const response = await fetch(`${API_URL}/auth/account/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {

            let message;

            if(Array.isArray(data.detail)){
                message = data.detail
                    .map(error => error.msg)
                    .join(", ")
            }else{
                message = data.detail
            }

            throw new Error(message)
        }

        // =========================
        // SAVE TOKEN ONLY
        // =========================
        localStorage.setItem("access_token", data.access_token);

        // IMPORTANT: keep selectedRole (UI purpose only)
        localStorage.setItem("role", role);

        // =========================
        // REDIRECT LOGIC
        // =========================
        
        if (data.profile_completed) {
            window.location.href = "dashboard.html";
        } else {
            window.location.href = "profile.html";
        }

    } catch (error) {
        alert(error.message);
    }
});
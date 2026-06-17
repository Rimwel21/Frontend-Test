const role = localStorage.getItem("selectedRole");

if (!role) {
    window.location.href = "index.html";
}

const title = document.getElementById("title");
const usernameGroup = document.getElementById("username-group");
const emailGroup = document.getElementById("email-group");

if (role === "student") {
    title.textContent = "Student Register";
    usernameGroup.style.display = "block";
    emailGroup.style.display = "none";
}

if (role === "teacher") {
    title.textContent = "Teacher Register";
    usernameGroup.style.display = "none";
    emailGroup.style.display = "block";
}

document.getElementById("register-form").addEventListener("submit", async (e) => {
    e.preventDefault();

    const password = document.getElementById("password").value.trim();

    const payload = {
        password,
        role
    };

    if (role === "student") {

        const username = document.getElementById("username").value.trim();

        if (!username) {
            return alert("Username is required");
        }

        payload.username = username;
    }

    if (role === "teacher") {

        const email = document.getElementById("email").value.trim();

        if (!email) {
            return alert("Email is required");
        }

        payload.email = email;
    }

    if (!password) {
        return alert("Password is required");
    }

    try {

        const response = await fetch(`${API_URL}/auth/account/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        console.log(data.detail)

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

        alert("Registration Successful");

        window.location.href = "login.html";

    } catch (error) {
        alert(error.message);
    }
});
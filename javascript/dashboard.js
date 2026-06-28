const role = localStorage.getItem("role");
const token = localStorage.getItem("access_token");
const identity = localStorage.getItem("account_identity");

if (!role || !token) {
    window.location.href = "forbidden.html";
}

const welcome = document.getElementById("welcome");
const roleLabel = document.getElementById("role-label");
const profileName = document.getElementById("profile-name");
const accountIdentity = document.getElementById("account-identity");
const detailsList = document.getElementById("profile-details");
const profileImage = document.getElementById("profile-image");
const avatarFallback = document.getElementById("avatar-fallback");
const dashboardGreeting = document.getElementById("dashboard-greeting");
const deleteImageBtn = document.getElementById("delete-image-btn");

roleLabel.textContent = role;
welcome.textContent = `Welcome, ${role}`;
accountIdentity.textContent = identity || "Logged in account";

profileName.textContent = "Loading...";
avatarFallback.textContent = role.charAt(0).toUpperCase();

function addDetail(label, value) {
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = value || "Not provided";
    detailsList.append(term, description);
}

function formatGrade(value) {
    if (!value) return "";
    return value.replace("grade_", "Grade ");
}

function formatTeacherGrades(grades) {
    if (!Array.isArray(grades) || grades.length === 0) return "";
    return grades
        .map((grade) => formatGrade(typeof grade === "string" ? grade : grade.grade_level_handles))
        .filter(Boolean)
        .join(", ");
}

function renderProfile(profileData, imageData) {
    detailsList.textContent = "";
    profileName.textContent = profileData.name;
    dashboardGreeting.textContent = `Welcome, ${profileData.name}!`;
    avatarFallback.textContent = profileData.name.charAt(0).toUpperCase();

    if (imageData && imageData.file_url) {
        profileImage.src = imageData.file_url;
        profileImage.classList.remove("hidden");
        avatarFallback.classList.add("hidden");
        deleteImageBtn.classList.remove("hidden");
    } else {
        profileImage.classList.add("hidden");
        avatarFallback.classList.remove("hidden");
        deleteImageBtn.classList.add("hidden");
    }

    addDetail("Name", profileData.name);
    addDetail("Role", role);
    addDetail("Age", profileData.age);
    addDetail("Sex", profileData.sex);

    if (role === "student") {
        addDetail("Grade Level", formatGrade(profileData.grade_level));
        addDetail("Section", profileData.section);
        addDetail("Student Type", profileData.student_type);
        addDetail("Guardian", profileData.guardians_name);
        addDetail("Guardian Contact", profileData.guardians_contact_no);
        addDetail("Address", profileData.address);
    } else {
        addDetail("Grade Levels Handled", formatTeacherGrades(profileData.handle_grade_levels));
        addDetail("Contact Number", profileData.contact_no);
        addDetail("Email", profileData.email_address || identity);
        addDetail("Address", profileData.address);
    }
}

async function fetchJson(url) {
    const response = await fetch(url, {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const error = new Error(formatApiError(data));
        error.status = response.status;
        throw error;
    }

    return data;
}

async function loadDashboard() {
    if (role === "admin") {
        renderAdminDashboard();
        return;
    }

    try {
        const profileData = await fetchJson(`${API_URL}/profile/${role}/get_profile`);
        localStorage.setItem("profile_data", JSON.stringify(profileData));

        let imageData = null;
        try {
            imageData = await fetchJson(`${API_URL}/profile/image/get_image`);
            localStorage.setItem("profile_image", JSON.stringify(imageData));
        } catch (error) {
            if (error.status !== 404) throw error;
            localStorage.removeItem("profile_image");
        }

        renderProfile(profileData, imageData);
    } catch (error) {
        profileName.textContent = "Profile not found";
        dashboardGreeting.textContent = "Welcome!";
        detailsList.textContent = "";
        addDetail("Status", error.message);
        addDetail("Next Step", "Open profile setup to create your profile.");
    }
}

function renderAdminDashboard() {
    detailsList.textContent = "";
    profileName.textContent = "Admin";
    dashboardGreeting.textContent = "Welcome, Admin!";
    avatarFallback.textContent = "A";
    profileImage.classList.add("hidden");
    avatarFallback.classList.remove("hidden");
    deleteImageBtn.classList.add("hidden");

    addDetail("Role", "admin");
    addDetail("Account", identity || "Admin account");
    addDetail("Profile Setup", "Not required");
    addDetail("Status", "Logged in directly to dashboard");
}

async function deleteProfileImage() {
    deleteImageBtn.disabled = true;
    deleteImageBtn.textContent = "Deleting...";

    try {
        const response = await fetch(`${API_URL}/profile/image/delete`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });
        const data = await response.json().catch(() => null);

        if (!response.ok) {
            throw new Error(formatApiError(data));
        }

        profileImage.removeAttribute("src");
        profileImage.classList.add("hidden");
        avatarFallback.classList.remove("hidden");
        deleteImageBtn.classList.add("hidden");
        localStorage.removeItem("profile_image");
    } catch (error) {
        detailsList.textContent = "";
        addDetail("Image Delete", error.message);
    } finally {
        deleteImageBtn.disabled = false;
        deleteImageBtn.textContent = "Delete image";
    }
}

document.getElementById("logout-btn").addEventListener("click", () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("role");
    localStorage.removeItem("selectedRole");
    localStorage.removeItem("account_identity");
    localStorage.removeItem("profile_data");
    localStorage.removeItem("profile_image");
    window.location.href = "index.html";
});

deleteImageBtn.addEventListener("click", deleteProfileImage);

loadDashboard();

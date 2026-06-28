const role = localStorage.getItem("role");
const token = localStorage.getItem("access_token");

if (!role || !token) {
    window.location.href = "forbidden.html";
}

if (role === "admin") {
    window.location.href = "dashboard.html";
}

const title = document.getElementById("title");
const roleLabel = document.getElementById("role-label");
const studentFields = document.getElementById("student-fields");
const teacherFields = document.getElementById("teacher-fields");
const imageInput = document.getElementById("profile_image");
const imagePreview = document.getElementById("image-preview");
const submitBtn = document.getElementById("submit-btn");
let profileExists = false;

title.textContent = `${role === "student" ? "Student" : "Teacher"} Profile Setup`;
roleLabel.textContent = role;

if (role === "student") {
    studentFields.classList.remove("hidden");
    teacherFields.classList.add("hidden");
    document.getElementById("name").required = true;
    document.getElementById("age").required = true;
    document.getElementById("sex").required = true;
    document.getElementById("grade_level").required = true;
    document.getElementById("section").required = true;
    document.getElementById("student_type").required = true;
} else {
    studentFields.classList.add("hidden");
    teacherFields.classList.remove("hidden");
    document.getElementById("teacher_name").required = true;
    document.getElementById("teacher_age").required = true;
    document.getElementById("teacher_sex").required = true;
    document.getElementById("teacher_contact").required = true;
    document.getElementById("teacher_address").required = true;
}

imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];
    if (!file) {
        imagePreview.classList.add("hidden");
        imagePreview.removeAttribute("src");
        return;
    }

    imagePreview.src = URL.createObjectURL(file);
    imagePreview.classList.remove("hidden");
});

function buildProfilePayload() {
    if (role === "student") {
        return {
            name: document.getElementById("name").value.trim(),
            age: Number(document.getElementById("age").value),
            sex: document.getElementById("sex").value,
            grade_level: document.getElementById("grade_level").value,
            section: document.getElementById("section").value.trim(),
            student_type: document.getElementById("student_type").value || "regular", 
            guardians_name: document.getElementById("guardian_name").value.trim() || null,
            guardians_contact_no: document.getElementById("guardian_contact").value.trim() || null,
            address: document.getElementById("address").value.trim() || null
        };
    }

    return {
        name: document.getElementById("teacher_name").value.trim(),
        age: Number(document.getElementById("teacher_age").value),
        sex: document.getElementById("teacher_sex").value,
        contact_no: document.getElementById("teacher_contact").value.trim(),
        grade_level_handles: getCheckedTeacherGrades(),
        address: document.getElementById("teacher_address").value.trim()
    };
}

function getCheckedTeacherGrades() {
    return Array.from(document.querySelectorAll("input[name='teacher_grade_levels']:checked"))
        .map((checkbox) => checkbox.value);
}

function setCheckedTeacherGrades(grades) {
    const selectedGrades = new Set((grades || []).map((grade) => {
        if (typeof grade === "string") return grade;
        return grade.grade_level_handles;
    }));

    document.querySelectorAll("input[name='teacher_grade_levels']").forEach((checkbox) => {
        checkbox.checked = selectedGrades.has(checkbox.value);
    });
}

async function uploadProfileImage() {
    const file = imageInput.files[0];
    if (!file) return null;

    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch(`${API_URL}/profile/image/upload`, {
        method: "PUT",
        headers: {
            "Authorization": `Bearer ${token}`
        },
        body: formData
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(formatApiError(data));
    }

    return data;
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

function fillProfileForm(profileData) {
    if (role === "student") {
        document.getElementById("name").value = profileData.name || "";
        document.getElementById("age").value = profileData.age || "";
        document.getElementById("sex").value = profileData.sex || "";
        document.getElementById("grade_level").value = profileData.grade_level || "";
        document.getElementById("section").value = profileData.section || "";
        document.getElementById("student_type").value = profileData.student_type || "";
        document.getElementById("guardian_name").value = profileData.guardians_name || "";
        document.getElementById("guardian_contact").value = profileData.guardians_contact_no || "";
        document.getElementById("address").value = profileData.address || "";
        return;
    }

    document.getElementById("teacher_name").value = profileData.name || "";
    document.getElementById("teacher_age").value = profileData.age || "";
    document.getElementById("teacher_sex").value = profileData.sex || "";
    document.getElementById("teacher_contact").value = profileData.contact_no || "";
    setCheckedTeacherGrades(profileData.handle_grade_levels);
    document.getElementById("teacher_address").value = profileData.address || "";
}

async function loadExistingProfile() {
    try {
        const profileData = await fetchJson(`${API_URL}/profile/${role}/get_profile`);
        profileExists = true;
        fillProfileForm(profileData);
        localStorage.setItem("profile_data", JSON.stringify(profileData));
        submitBtn.textContent = "Update profile";
        showStatus("Existing profile loaded.", "success");

        try {
            const imageData = await fetchJson(`${API_URL}/profile/image/get_image`);
            imagePreview.src = imageData.file_url;
            imagePreview.classList.remove("hidden");
            localStorage.setItem("profile_image", JSON.stringify(imageData));
        } catch (error) {
            if (error.status !== 404) throw error;
            localStorage.removeItem("profile_image");
        }
    } catch (error) {
        if (error.status !== 404) {
            showStatus(error.message, "error");
        }
    }
}

document.getElementById("profile-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    showStatus("");
    setButtonLoading(submitBtn, true, "Save profile");

    try {
        const payload = buildProfilePayload();
        if (role === "teacher" && payload.grade_level_handles.length === 0) {
            throw new Error("Select at least one grade level handled.");
        }

        const profileUrl = profileExists
            ? `${API_URL}/profile/${role}/update`
            : `${API_URL}/profile/${role}/create`;
        const profileMethod = profileExists ? "PATCH" : "POST";

        const profileResponse = await fetch(profileUrl, {
            method: profileMethod,
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        const profileData = await profileResponse.json();

        if (!profileResponse.ok) {
            throw new Error(formatApiError(profileData));
        }

        showStatus("Profile saved. Uploading image if selected...", "success");
        const imageData = await uploadProfileImage();

        localStorage.setItem("profile_data", JSON.stringify(profileData));
        profileExists = true;
        if (imageData) {
            localStorage.setItem("profile_image", JSON.stringify(imageData));
        }

        showStatus("Profile complete. Opening dashboard...", "success");

        setTimeout(() => {
            window.location.href = "dashboard.html";
        }, 700);
    } catch (error) {
        showStatus(error.message, "error");
    } finally {
        setButtonLoading(submitBtn, false, profileExists ? "Update profile" : "Save profile");
    }
});

loadExistingProfile();

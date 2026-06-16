const role = localStorage.getItem("role");
const token = localStorage.getItem("access_token");

if (!role || !token) {
    window.location.href = "forbidden.html";
}

const title = document.getElementById("title");
const studentFields = document.getElementById("student-fields");
const teacherFields = document.getElementById("teacher-fields");

if (role === "student") {
    title.textContent = "Student Profile Setup";
    studentFields.style.display = "block";
    teacherFields.style.display = "none";
}

if (role === "teacher") {
    title.textContent = "Teacher Profile Setup";
    studentFields.style.display = "none";
    teacherFields.style.display = "block";
}

document.getElementById("profile-form").addEventListener("submit", async (e) => {
    e.preventDefault();

    let url = "";
    let payload = {
        name: document.getElementById("name").value.trim()
    };

    // =========================
    // STUDENT PROFILE
    // =========================
    if (role === "student") {

        url = `${API_URL}/profile/student`;

        payload.student_type =
            document.getElementById("student_type").value;

        payload.guardians_name =
            document.getElementById("guardian_name").value.trim();

        payload.guardians_contact_no =
            document.getElementById("guardian_contact").value.trim();

        payload.address =
            document.getElementById("address").value.trim();
    }

    // =========================
    // TEACHER PROFILE
    // =========================
    if (role === "teacher") {

        url = `${API_URL}/profile/teacher`;

        payload.teacher_name =
            document.getElementById("teacher_name").value.trim();

        payload.field1 =
            document.getElementById("teacher_field1").value.trim();

        payload.field2 =
            document.getElementById("teacher_field2").value.trim();
    }

    try {

        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {

            let message = "";

            if (typeof data.detail === "string") {
                message = data.detail;
            } else if (Array.isArray(data.detail)) {
                message = data.detail.map(e => e.msg).join(", ");
            } else {
                message = JSON.stringify(data.detail);
            }

            throw new Error(message);
        }

        alert("Profile Saved");

        window.location.href = "dashboard.html";

    } catch (error) {
        console.error(error);
        alert(error.message || "Error saving profile");
    }
});
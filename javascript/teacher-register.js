const teacherRole = getSelectedRole();

if (teacherRole !== "teacher") {
    window.location.href = "index.html";
}

const OTP_DURATION_MS = 5 * 60 * 1000;
const OTP_EXPIRY_KEY = "teacher_otp_expires_at";
const OTP_EMAIL_KEY = "teacher_pending_email";
const VERIFIED_EMAIL_KEY = "teacher_verified_email";

const requestOtpBtn = document.getElementById("request-otp-btn");
const verifyOtpBtn = document.getElementById("verify-otp-btn");
const submitBtn = document.getElementById("submit-btn");
const emailInput = document.getElementById("teacher-email");
const passwordInput = document.getElementById("teacher-password");
const requestStatus = document.getElementById("request-status");
const verifyStatus = document.getElementById("verify-status");
const otpStatus = document.getElementById("otp-status");
const otpTimer = document.getElementById("otp-timer");
const otpDigits = Array.from(document.querySelectorAll("[data-otp-digit]"));

let countdownInterval = null;
let otpExpiresAt = null;

togglePassword("show_password", "teacher-password");

function setRequestStatus(message, type = "info") {
    if (!requestStatus) return;
    requestStatus.textContent = message || "";
    requestStatus.dataset.type = type;
}

function setVerifyStatus(message, type = "info") {
    if (!verifyStatus) return;
    verifyStatus.textContent = message || "";
    verifyStatus.dataset.type = type;
}

function setOtpStatus(message, type = "info") {
    if (!otpStatus) return;
    otpStatus.textContent = message || "";
    otpStatus.dataset.type = type;
}

function setTimerText(message, type = "info") {
    if (!otpTimer) return;
    otpTimer.textContent = message || "";
    otpTimer.dataset.type = type;
}

function getOtpValue() {
    return otpDigits.map((input) => input.value.trim()).join("");
}

function clearOtpValue() {
    otpDigits.forEach((input) => {
        input.value = "";
    });
}

function setOtpInputsEnabled(enabled) {
    otpDigits.forEach((input) => {
        input.disabled = !enabled;
    });
    verifyOtpBtn.disabled = !enabled;
}

function setRequestButtonEnabled(enabled) {
    requestOtpBtn.disabled = !enabled;
    requestOtpBtn.textContent = enabled ? "Request OTP" : "Request OTP";
}

function stopCountdown() {
    if (countdownInterval) {
        clearInterval(countdownInterval);
        countdownInterval = null;
    }
}

function clearOtpSession() {
    stopCountdown();
    otpExpiresAt = null;
    localStorage.removeItem(OTP_EXPIRY_KEY);
    localStorage.removeItem(OTP_EMAIL_KEY);
}

function expireOtpSession() {
    clearOtpSession();
    clearOtpValue();
    setOtpInputsEnabled(false);
    setRequestButtonEnabled(true);
    setTimerText("OTP expired. Request a new code.", "error");
    setRequestStatus("OTP expired. Please request a new code.", "error");
    setVerifyStatus("");
}

function formatRemaining(ms) {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
}

function updateCountdown() {
    if (!otpExpiresAt) {
        setTimerText("");
        return;
    }

    const remaining = otpExpiresAt - Date.now();

    if (remaining <= 0) {
        expireOtpSession();
        return;
    }

    setTimerText(`OTP expires in ${formatRemaining(remaining)}`);
}

function startCountdown(expiresAt) {
    stopCountdown();
    otpExpiresAt = expiresAt;
    updateCountdown();
    countdownInterval = setInterval(updateCountdown, 1000);
}

function focusOtpDigit(index) {
    const target = otpDigits[index];
    if (target) {
        target.focus();
        target.select();
    }
}

function setOtpDigitStateFromPaste(index, pastedValue) {
    const digits = pastedValue.replace(/\D/g, "").slice(0, otpDigits.length - index).split("");
    digits.forEach((digit, offset) => {
        const target = otpDigits[index + offset];
        if (target) target.value = digit;
    });

    const nextIndex = Math.min(index + digits.length, otpDigits.length - 1);
    if (otpDigits[nextIndex]) {
        focusOtpDigit(nextIndex);
    }
}

function restoreOtpSession() {
    const savedExpiry = Number(localStorage.getItem(OTP_EXPIRY_KEY));
    const savedEmail = localStorage.getItem(OTP_EMAIL_KEY);

    if (!savedExpiry || !savedEmail) {
        setOtpInputsEnabled(false);
        setRequestButtonEnabled(true);
        setTimerText("");
        return;
    }

    emailInput.value = savedEmail;

    if (savedExpiry <= Date.now()) {
        expireOtpSession();
        return;
    }

    setOtpInputsEnabled(true);
    setRequestButtonEnabled(false);
    startCountdown(savedExpiry);
    setRequestStatus("OTP already sent. Check your email and verify before it expires.", "success");
}

function resetVerificationState() {
    localStorage.removeItem(VERIFIED_EMAIL_KEY);
    setRegistrationEnabled(false);
}

function setRegistrationEnabled(enabled) {
    document.getElementById("account-step").classList.toggle("hidden", !enabled);
    submitBtn.disabled = !enabled;
}

function getOtpFromInputs() {
    return otpDigits.map((input) => input.value.trim()).join("");
}

otpDigits.forEach((input, index) => {
    input.addEventListener("input", (event) => {
        const cleaned = event.target.value.replace(/\D/g, "");

        if (!cleaned) {
            event.target.value = "";
            return;
        }

        if (cleaned.length > 1) {
            setOtpDigitStateFromPaste(index, cleaned);
            return;
        }

        event.target.value = cleaned.slice(0, 1);

        if (index < otpDigits.length - 1) {
            focusOtpDigit(index + 1);
        }
    });

    input.addEventListener("keydown", (event) => {
        if (event.key === "Backspace" && !event.target.value && index > 0) {
            focusOtpDigit(index - 1);
        }
    });

    input.addEventListener("paste", (event) => {
        event.preventDefault();
        const pasted = event.clipboardData.getData("text");
        setOtpDigitStateFromPaste(index, pasted);
    });
});

emailInput.addEventListener("input", () => {
    const pendingEmail = localStorage.getItem(OTP_EMAIL_KEY);
    const verifiedEmail = localStorage.getItem(VERIFIED_EMAIL_KEY);
    const currentEmail = emailInput.value.trim();

    if (verifiedEmail && verifiedEmail !== currentEmail) {
        resetVerificationState();
    }

    if (pendingEmail && pendingEmail !== currentEmail) {
        clearOtpSession();
        clearOtpValue();
        setOtpInputsEnabled(false);
        setRequestButtonEnabled(true);
        setTimerText("");
        setRequestStatus("");
        setVerifyStatus("");
    }
});

requestOtpBtn.addEventListener("click", async () => {
    const email = emailInput.value.trim();
    showStatus("");
    setRequestStatus("");
    setOtpStatus("");
    setVerifyStatus("");

    if (!email) {
        setRequestStatus("Email is required.", "error");
        emailInput.focus();
        return;
    }

    if (!emailInput.checkValidity()) {
        setRequestStatus("Enter a valid email address.", "error");
        emailInput.focus();
        return;
    }

    if (otpExpiresAt && otpExpiresAt > Date.now()) {
        setRequestStatus(`Please wait until the OTP expires before requesting again.`, "error");
        return;
    }

    setButtonLoading(requestOtpBtn, true, "Request OTP");

    try {
        const response = await fetch(`${API_URL}/otp/teacher/request`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, role: "teacher" })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(formatApiError(data));
        }

        const expiresAt = Date.now() + OTP_DURATION_MS;
        localStorage.setItem(OTP_EMAIL_KEY, email);
        localStorage.setItem(OTP_EXPIRY_KEY, String(expiresAt));
        setOtpInputsEnabled(true);
        setRequestButtonEnabled(false);
        clearOtpValue();
        startCountdown(expiresAt);
        focusOtpDigit(0);
        setRequestStatus("OTP sent. Check your email and enter the 6 digits below.", "success");
        setVerifyStatus("Enter the code before the timer ends.", "info");
    } catch (error) {
        setRequestStatus(error.message, "error");
    } finally {
        setButtonLoading(requestOtpBtn, false, "Request OTP");
    }
});

verifyOtpBtn.addEventListener("click", async () => {
    const email = emailInput.value.trim();
    const otp = getOtpFromInputs();
    showStatus("");
    setRequestStatus("");
    setOtpStatus("");
    setVerifyStatus("");

    if (!email) {
        setVerifyStatus("Email is required.", "error");
        emailInput.focus();
        return;
    }

    if (!emailInput.checkValidity()) {
        setVerifyStatus("Enter a valid email address.", "error");
        emailInput.focus();
        return;
    }

    if (!otpExpiresAt || otpExpiresAt <= Date.now()) {
        expireOtpSession();
        return;
    }

    if (!/^\d{6}$/.test(otp)) {
        setVerifyStatus("OTP must be exactly 6 digits.", "error");
        focusOtpDigit(0);
        return;
    }

    setButtonLoading(verifyOtpBtn, true, "Verify OTP");

    try {
        const response = await fetch(`${API_URL}/otp/teacher/verify`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, otp, role: "teacher" })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(formatApiError(data));
        }

        localStorage.setItem(VERIFIED_EMAIL_KEY, email);
        clearOtpSession();
        setTimerText("");
        setRequestButtonEnabled(true);
        setOtpInputsEnabled(false);
        setVerifyStatus("OTP verified. You can now create the account.", "success");
        setRegistrationEnabled(true);
        passwordInput.focus();
    } catch (error) {
        setVerifyStatus(error.message, "error");
    } finally {
        setButtonLoading(verifyOtpBtn, false, "Verify OTP");
    }
});

document.getElementById("teacher-register-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    showStatus("");

    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();
    const verifiedEmail = localStorage.getItem(VERIFIED_EMAIL_KEY);

    if (verifiedEmail !== email) {
        showStatus("Verify the same email before creating the account.", "error");
        emailInput.focus();
        return;
    }

    if (password.length < 8 || password.length > 30) {
        showStatus("Password must be between 8 and 30 characters.", "error");
        passwordInput.focus();
        return;
    }

    setButtonLoading(submitBtn, true, "Create account");

    try {
        const response = await fetch(`${API_URL}/auth/account/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email,
                password,
                role: "teacher"
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(formatApiError(data));
        }

        localStorage.removeItem(OTP_EMAIL_KEY);
        localStorage.removeItem(OTP_EXPIRY_KEY);
        localStorage.removeItem(VERIFIED_EMAIL_KEY);
        localStorage.setItem("selectedRole", "teacher");
        showStatus("Teacher account created. Redirecting to login...", "success");

        setTimeout(() => {
            window.location.href = "login.html";
        }, 800);
    } catch (error) {
        showStatus(error.message, "error");
    } finally {
        setButtonLoading(submitBtn, false, "Create account");
    }
});

setRegistrationEnabled(false);
setOtpInputsEnabled(false);
setRequestButtonEnabled(true);
restoreOtpSession();

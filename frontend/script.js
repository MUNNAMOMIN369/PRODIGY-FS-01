// =========================
// ANIMATION TOGGLE
// =========================
const container = document.querySelector(".container");
const LoginLink = document.querySelector(".SignInLink");
const RegisterLink = document.querySelector(".SignUpLink");

if (RegisterLink && container) {
  RegisterLink.addEventListener("click", () => {
    container.classList.add("active");
  });
}

if (LoginLink && container) {
  LoginLink.addEventListener("click", () => {
    container.classList.remove("active");
  });
}

// =========================
// SECURE AUTH LOGIC
// =========================
const API_BASE = "http://localhost:5000/api";
const FRONTEND_BASE = "http://127.0.0.1:5500/frontend";

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const loginError = document.getElementById("loginError");
const loginSuccess = document.getElementById("loginSuccess");
const registerError = document.getElementById("registerError");
const registerSuccess = document.getElementById("registerSuccess");

function showMessage(el, msg) {
  if (!el) return;
  el.textContent = msg || "";
}

// ===== REGISTER =====
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    showMessage(registerError, "");
    showMessage(registerSuccess, "");

    const username = document.getElementById("regUsername").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const password = document.getElementById("regPassword").value;

    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await res.json();
      console.log("REGISTER response:", res.status, data);

      if (!res.ok) {
        showMessage(registerError, data.message || "Registration failed.");
        return;
      }

      // Optionally store token, but usually we let them log in next
      if (data.token) {
        localStorage.setItem("authToken", data.token);
      }

      showMessage(
        registerSuccess,
        "Registered successfully! You can now log in."
      );

      setTimeout(() => {
        if (container) container.classList.remove("active");
      }, 1200);
    } catch (err) {
      console.error("REGISTER error:", err);
      showMessage(registerError, "Something went wrong. Try again.");
    }
  });
}

// ===== LOGIN =====
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    showMessage(loginError, "");
    showMessage(loginSuccess, "");

    const username = document.getElementById("loginUsername").value.trim();
    const password = document.getElementById("loginPassword").value;

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      console.log("LOGIN response:", res.status, data);

      if (!res.ok) {
        showMessage(loginError, data.message || "Invalid credentials.");
        return;
      }

      // Save token for dashboard
      if (data.token) {
        localStorage.setItem("authToken", data.token);
      }

      showMessage(loginSuccess, "Login successful! Redirecting...");

      setTimeout(() => {
        window.location.href = `${FRONTEND_BASE}/dashboard.html`;
      }, 800);
    } catch (err) {
      console.error("LOGIN error:", err);
      showMessage(loginError, "Something went wrong. Try again.");
    }
  });
}

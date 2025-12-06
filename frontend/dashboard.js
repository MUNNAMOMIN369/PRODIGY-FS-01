// frontend/dashboard.js
const API_BASE = "http://localhost:5000/api"; // adjust if your backend differs

// ---- UI helpers
const showModal = (html) => {
  const root = document.getElementById("modalRoot");
  root.innerHTML = `
    <div class="modal-backdrop">
      <div class="modal-window">
        <div class="modal-body">${html}</div>
        <div class="modal-footer">
          <button id="modalCloseBtn" class="pill-btn">Close</button>
        </div>
      </div>
    </div>
  `;
  document.getElementById("modalCloseBtn").addEventListener("click", () => (root.innerHTML = ""));
};

const showProfileModal = (user) => {
  showModal(`
    <h2>Profile</h2>
    <p><strong>Username:</strong> ${user.username || "-"}</p>
    <p><strong>Email:</strong> ${user.email || "-"}</p>
    <p><strong>Role:</strong> ${user.role || "-"}</p>
  `);
};

const showUpdatePasswordModal = () => {
  showModal(`
    <h2>Update Password</h2>
    <form id="updatePasswordForm">
      <div style="margin-bottom:12px;">
        <input id="currentPass" placeholder="Current password" type="password" required />
      </div>
      <div style="margin-bottom:12px;">
        <input id="newPass" placeholder="New password" type="password" required />
      </div>
      <div style="margin-bottom:12px;">
        <input id="confirmPass" placeholder="Confirm new password" type="password" required />
      </div>
      <div>
        <button type="submit" class="btn-primary">Update Password</button>
      </div>
    </form>
  `);

  const form = document.getElementById("updatePasswordForm");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const current = document.getElementById("currentPass").value.trim();
    const next = document.getElementById("newPass").value.trim();
    const confirm = document.getElementById("confirmPass").value.trim();

    if (next.length < 6) {
      alert("New password must be at least 6 characters.");
      return;
    }
    if (next !== confirm) {
      alert("Password and confirm do not match.");
      return;
    }

    // Example: call update password endpoint (you need to implement backend route)
    try {
      const token = localStorage.getItem("authToken");
      const res = await fetch(`${API_BASE}/auth/update-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Update failed");
      alert("Password updated successfully.");
      document.getElementById("modalRoot").innerHTML = "";
    } catch (err) {
      console.error("update password error", err);
      alert("Could not update password: " + (err.message || err));
    }
  });
};

const showSecurityTipsModal = () => {
  showModal(`
    <h2>Security Tips</h2>
    <ul style="line-height:1.6;">
      <li>Use a strong, unique password for your account.</li>
      <li>Never share your password with others.</li>
      <li>Enable 2-factor authentication (if available).</li>
      <li>Log out after using a public computer.</li>
    </ul>
  `);
};

// ---- View switching
const switchView = (view) => {
  document.querySelectorAll(".view-card").forEach((card) => {
    card.style.display = card.dataset.view === view ? "" : "none";
  });

  document.querySelectorAll(".dash-nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === view);
  });
};

// ---- Activity helper (append example activity)
const addActivity = (txt) => {
  const list = document.getElementById("activityList");
  if (!list) return;
  const li = document.createElement("li");
  li.textContent = `${new Date().toLocaleString()}: ${txt}`;
  if (list.children.length === 1 && list.children[0].textContent.includes("No activity")) {
    list.innerHTML = "";
  }
  list.prepend(li);
};

// ---- Load current user
async function loadCurrentUser() {
  try {
    // Use header token flow (login stores token in localStorage)
    const token = localStorage.getItem("authToken");
    if (!token) {
      // If you switched to cookie approach, you can request without header
      // but here we require token in header
      window.location.href = "index.html";
      return;
    }

    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      localStorage.removeItem("authToken");
      window.location.href = "index.html";
      return;
    }

    const data = await res.json();
    const user = data.user || {};
    document.getElementById("dashUsername").textContent = user.username || "User";
    document.getElementById("dashUsernameBig").textContent = user.username || "User";
    document.getElementById("dashRole").textContent = `Role: ${user.role || "user"}`;
    document.getElementById("dashAvatar").textContent = (user.username || "U").charAt(0).toUpperCase();

    // sample activity
    addActivity("Logged in");
  } catch (err) {
    console.error("loadCurrentUser error", err);
    localStorage.removeItem("authToken");
    window.location.href = "index.html";
  }
}

// ---- Logout
async function handleLogout() {
  localStorage.removeItem("authToken");
  try {
    await fetch(`${API_BASE}/auth/logout`, { method: "POST" }).catch(() => {});
  } catch {}
  window.location.href = "index.html";
}

document.addEventListener("DOMContentLoaded", () => {
  // nav buttons
  document.querySelectorAll(".dash-nav-item").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  // quick actions
  document.getElementById("viewProfileBtn").addEventListener("click", async () => {
    // fetch latest profile and show
    try {
      const token = localStorage.getItem("authToken");
      const res = await fetch(`${API_BASE}/auth/me`, {
        headers: { Authorization: token ? `Bearer ${token}` : "" },
      });
      if (!res.ok) {
        alert("Unable to load profile. Please login again.");
        localStorage.removeItem("authToken");
        window.location.href = "index.html";
        return;
      }
      const data = await res.json();
      showProfileModal(data.user || {});
    } catch (err) {
      console.error(err);
      alert("Error loading profile.");
    }
  });

  document.getElementById("updatePasswordBtn").addEventListener("click", showUpdatePasswordModal);
  document.getElementById("securityTipsBtn").addEventListener("click", showSecurityTipsModal);

  document.getElementById("logoutBtn").addEventListener("click", handleLogout);

  // start: load user and default view
  loadCurrentUser();
  switchView("overview");
});

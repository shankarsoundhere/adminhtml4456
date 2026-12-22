import {
  auth,
  ADMIN_UID,
  onAuthStateChanged,
  signOut
} from "./firebase.js";

function showGuardOverlay() {
  if (document.getElementById("adminGuardOverlay")) return;

  const overlay = document.createElement("div");
  overlay.id = "adminGuardOverlay";
  overlay.style.cssText = [
    "position:fixed",
    "inset:0",
    "z-index:2147483647",
    "background:#f8f9fa",
    "display:flex",
    "flex-direction:column",
    "align-items:center",
    "justify-content:center",
    "font-family:Arial,sans-serif",
    "color:#212529",
    "gap:10px"
  ].join(";");

  overlay.innerHTML = `
    <div style="font-size:36px;">🔐</div>
    <div style="font-size:16px;font-weight:bold;">Admin सुरक्षा जाँच हो रही है...</div>
  `;

  (document.body || document.documentElement).appendChild(overlay);
}

function removeGuardOverlay() {
  const overlay = document.getElementById("adminGuardOverlay");
  if (overlay) overlay.remove();
}

showGuardOverlay();

let resolved = false;
let currentAdmin = null;

const adminReady = new Promise((resolve) => {
  onAuthStateChanged(auth, async (user) => {
    if (user && user.uid === ADMIN_UID) {
      currentAdmin = user;
      removeGuardOverlay();

      if (!resolved) {
        resolved = true;
        resolve(user);
      }
      return;
    }

    showGuardOverlay();

    if (user) {
      try {
        await signOut(auth);
      } catch (e) {
        console.error("SignOut Error:", e);
      }
    }

    sessionStorage.removeItem("login");
    localStorage.removeItem("login");
    location.replace("index.html");
  });
});

await adminReady;

async function adminLogout() {
  showGuardOverlay();

  try {
    await signOut(auth);
  } catch (e) {
    console.error("Logout Error:", e);
  }

  sessionStorage.removeItem("login");
  localStorage.removeItem("login");
  location.replace("index.html");
}

window.adminLogout = adminLogout;

export { currentAdmin, adminLogout };

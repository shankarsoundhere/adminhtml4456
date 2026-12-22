import {
  auth,
  ADMIN_UID,
  onAuthStateChanged,
  signOut
} from "./firebase.js";

function hidePageSilently() {
  document.documentElement.style.visibility = "hidden";
}

function showPage() {
  document.documentElement.style.visibility = "";
}

hidePageSilently();

let inPopstate = false;
window.addEventListener(
  "popstate",
  () => {
    inPopstate = true;
    setTimeout(() => {
      inPopstate = false;
    }, 50);
  },
  true
);

let resolved = false;
let currentAdmin = null;

const adminReady = new Promise((resolve) => {
  onAuthStateChanged(auth, async (user) => {
    if (user && user.uid === ADMIN_UID) {
      currentAdmin = user;
      showPage();

      if (!resolved) {
        resolved = true;
        resolve(user);
      }
      return;
    }

    hidePageSilently();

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

async function adminLogout(forceLogout = false) {
  const isBackPress =
    !forceLogout &&
    (inPopstate || (window.event && window.event.type === "popstate"));

  if (isBackPress) {
    const path = location.pathname.toLowerCase();
    const isDashboard =
      path.endsWith("/dashboard.html") || path === "dashboard.html";

    if (!isDashboard) {
      location.replace("dashboard.html");
    }
    return;
  }

  hidePageSilently();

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

import {
  auth,
  ADMIN_UID,
  onAuthStateChanged,
  signOut
} from "./firebase.js";

const SESSION_KEY = "shankar_admin_verified";

function hidePageSilently() {
  document.documentElement.style.visibility = "hidden";
}

function showPage() {
  document.documentElement.style.visibility = "";
}

// Agar is session mein pehle verify nahi hua hai, tabhi page chhupayein
if (sessionStorage.getItem(SESSION_KEY) !== ADMIN_UID) {
  hidePageSilently();
}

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
      sessionStorage.setItem(SESSION_KEY, ADMIN_UID);
      showPage();

      if (!resolved) {
        resolved = true;
        resolve(user);
      }
      return;
    }

    hidePageSilently();
    sessionStorage.removeItem(SESSION_KEY);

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

window.addEventListener("pagehide", (e) => {
  if (!e.persisted) {
    inPopstate = false;
  }
});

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
  sessionStorage.removeItem(SESSION_KEY);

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

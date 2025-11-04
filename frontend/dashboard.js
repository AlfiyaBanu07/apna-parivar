// ===== dashboard.js =====
import { db, auth } from "./firebase.js";
import {
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  query,
  where,
} from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";
import { signOut } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";

// Elements
const familyTable = document.getElementById("familyTable");
const adminTable = document.getElementById("adminTable");
const userTable = document.getElementById("userTable");
const userInfo = document.getElementById("userInfo");
const addAdminBtn = document.getElementById("addAdminBtn");
const removeAdminBtn = document.getElementById("removeAdminBtn");
const adminEmailInput = document.getElementById("adminEmail");

// ===== Load Dashboard Data =====
async function loadDashboard() {
  userInfo.innerHTML = `<p>Loading data...</p>`;
  try {
    const familiesSnap = await getDocs(collection(db, "families"));
    const usersSnap = await getDocs(collection(db, "users"));
    const adminsSnap = await getDocs(collection(db, "admins"));

    userInfo.innerHTML = `
      <h2>Welcome SuperAdmin 🌟</h2>
      <p>Total Families: ${familiesSnap.size}</p>
      <p>Total Users: ${usersSnap.size}</p>
      <p>Total Admins: ${adminsSnap.size}</p>
    `;

    // Families Table
    familyTable.innerHTML = "";
    familiesSnap.forEach((docSnap) => {
      const data = docSnap.data();
      familyTable.innerHTML += `
        <tr>
          <td>${data.familyName || "-"}</td>
          <td>${data.adminEmail || "-"}</td>
          <td>${data.joinedDate || "-"}</td>
          <td><span class="status ${data.paymentStatus?.toLowerCase() || "pending"}">${data.paymentStatus || "Pending"}</span></td>
          <td>
            <button class="btn-small btn-danger" onclick="deleteFamily('${docSnap.id}')">Delete</button>
          </td>
        </tr>`;
    });

    // Admins Table
    adminTable.innerHTML = "";
    adminsSnap.forEach((docSnap) => {
      const data = docSnap.data();
      adminTable.innerHTML += `
        <tr>
          <td>${data.email}</td>
          <td>${new Date(data.createdAt).toLocaleDateString()}</td>
          <td><button class="btn-small btn-danger" onclick="deleteAdmin('${docSnap.id}')">Delete</button></td>
        </tr>`;
    });

    // Users Table
    userTable.innerHTML = "";
    usersSnap.forEach((docSnap) => {
      const data = docSnap.data();
      userTable.innerHTML += `
        <tr>
          <td>${data.email}</td>
          <td>${data.role}</td>
          <td>${new Date(data.joinedAt).toLocaleDateString()}</td>
          <td><button class="btn-small btn-danger" onclick="deleteUser('${docSnap.id}')">Delete</button></td>
        </tr>`;
    });
  } catch (err) {
    console.error(err);
    userInfo.innerHTML = `<p style="color:red;">Error loading dashboard</p>`;
  }
}

// ===== CRUD Functions =====
window.deleteFamily = async (id) => {
  if (confirm("Delete this family?")) {
    await deleteDoc(doc(db, "families", id));
    alert("Family deleted!");
    loadDashboard();
  }
};

window.deleteAdmin = async (id) => {
  if (confirm("Delete this admin?")) {
    await deleteDoc(doc(db, "admins", id));
    alert("Admin removed!");
    loadDashboard();
  }
};

window.deleteUser = async (id) => {
  if (confirm("Delete this user?")) {
    await deleteDoc(doc(db, "users", id));
    alert("User deleted!");
    loadDashboard();
  }
};

// ===== Add / Remove Admin =====
addAdminBtn.addEventListener("click", async () => {
  const email = adminEmailInput.value.trim();
  if (!email) return alert("Enter admin email!");
  await addDoc(collection(db, "admins"), { email, createdAt: new Date().toISOString() });
  alert(`${email} added as admin`);
  adminEmailInput.value = "";
  loadDashboard();
});

removeAdminBtn.addEventListener("click", async () => {
  const email = adminEmailInput.value.trim();
  if (!email) return alert("Enter admin email to remove!");
  const q = query(collection(db, "admins"), where("email", "==", email));
  const snap = await getDocs(q);
  if (snap.empty) return alert("No such admin!");
  snap.forEach(async (d) => await deleteDoc(doc(db, "admins", d.id)));
  alert(`${email} removed`);
  adminEmailInput.value = "";
  loadDashboard();
});

// ===== Payments =====
document.getElementById("viewPayments").addEventListener("click", () => {
  window.location.href = "view-payment.html";
});
document.getElementById("sendReminders").addEventListener("click", () => {
  window.location.href = "renewal-payment.html";
});

// ===== Logout =====
document.getElementById("logoutBtn").addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "login.html";
});

// ===== Initialize =====
loadDashboard();

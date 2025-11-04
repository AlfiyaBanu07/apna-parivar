import { auth, provider, db } from "./firebase.js";
import { signInWithPopup } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";
import { setDoc, doc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";

const googleSignup = document.getElementById("googleSignup");
const signupStatus = document.getElementById("signupStatus");
const roleSelect = document.getElementById("roleSelect");

googleSignup.addEventListener("click", async () => {
  const selectedRole = roleSelect.value;
  if (!selectedRole) {
    signupStatus.textContent = "⚠️ Please select a role first.";
    return;
  }

  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;

    const joinedDate = new Date();
    const nextYear = new Date(joinedDate);
    nextYear.setFullYear(joinedDate.getFullYear() + 1);

    // Store in users collection
    await setDoc(doc(db, "users", user.email), {
      name: user.displayName,
      email: user.email,
      role: selectedRole,
      joinedOn: joinedDate.toISOString(),
      paymentDue: nextYear.toISOString(),
      paid: false,
      createdAt: serverTimestamp()
    });

    // Separate collections for control
    if (selectedRole === "superadmin") {
      await setDoc(doc(db, "superadmins", user.email), {
        name: user.displayName,
        email: user.email,
        allAdmins: [],
        allViewers: [],
        paymentsCollected: []
      });
    } else if (selectedRole === "admin") {
      await setDoc(doc(db, "admins", user.email), {
        name: user.displayName,
        email: user.email
      });
    } else if (selectedRole === "viewer") {
      await setDoc(doc(db, "viewers", user.email), {
        name: user.displayName,
        email: user.email
      });
    }

    signupStatus.textContent = "✅ Account created successfully!";
    setTimeout(() => window.location.href = "login.html", 2000);

  } catch (error) {
    console.error(error);
    signupStatus.textContent = "❌ Signup failed: " + error.message;
  }
});

// script.js
import { auth, provider } from "./firebase.js";
import { signInWithPopup } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";

const googleLoginBtn = document.getElementById("googleLogin");
const statusText = document.getElementById("loginStatus");

if (googleLoginBtn) {
  googleLoginBtn.addEventListener("click", async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      console.log("User signed in:", user);

      statusText.textContent = `Welcome, ${user.displayName}! Redirecting...`;
      // Store user details locally
      localStorage.setItem("userEmail", user.email);
      localStorage.setItem("userName", user.displayName);

      // Redirect to dashboard
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 2000);

    } catch (error) {
      console.error("Login error:", error);
      statusText.textContent = "Login failed. Please try again.";
    }
  });
}

// ===== ApnaParivar Backend (Final Version) =====
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const admin = require("firebase-admin");
const path = require("path");

// Initialize Express
const app = express();
app.use(cors());
app.use(bodyParser.json());

// ✅ Firebase setup (service account key)
const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  // ✅ Keep this exactly as your Firebase project ID
  databaseURL: "https://apna-parivar-e36b6.firebaseio.com",
});

const db = admin.firestore();

// ✅ Test route — confirms backend working
app.get("/", (req, res) => {
  res.send("✅ ApnaParivar backend is running successfully!");
});

// ✅ ROUTE: Add family member
app.post("/addMember", async (req, res) => {
  try {
    const data = req.body;
    if (!data.name || !data.relation) {
      return res.status(400).json({ error: "Name and relation are required" });
    }

    await db.collection("members").add({
      ...data,
      createdAt: new Date().toISOString(),
    });

    console.log("✅ New member added:", data);
    res.status(200).json({ message: "Member added successfully" });
  } catch (err) {
    console.error("❌ Error adding member:", err);
    res.status(500).json({ error: err.message });
  }
});

// ✅ ROUTE: Get all family members
app.get("/members", async (req, res) => {
  try {
    const snapshot = await db.collection("members").get();
    const members = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    res.json(members);
  } catch (err) {
    console.error("❌ Error fetching members:", err);
    res.status(500).json({ error: err.message });
  }
});

// ✅ ROUTE: Get user role by email (for login authorization)
app.get("/getRole", async (req, res) => {
  try {
    const email = req.query.email;
    if (!email) return res.status(400).json({ error: "Email required" });

    const doc = await db.collection("users").doc(email).get();
    if (!doc.exists) {
      return res.status(404).json({ role: "viewer" });
    }

    res.json({ role: doc.data().role });
  } catch (err) {
    console.error("❌ Error fetching user role:", err);
    res.status(500).json({ error: err.message });
  }
});

// ✅ ROUTE: Add Admin2/Admin3 (only by admin1)
app.post("/addAdmin", async (req, res) => {
  try {
    const { email, role } = req.body;
    if (!email || !role) {
      return res.status(400).json({ error: "Email and role are required" });
    }

    await db.collection("users").doc(email).set({ role }, { merge: true });
    console.log(`✅ Admin added/updated: ${email} as ${role}`);
    res.status(200).json({ message: "Admin added successfully" });
  } catch (err) {
    console.error("❌ Error adding admin:", err);
    res.status(500).json({ error: err.message });
  }
});

// Payment Routes
const paymentRoutes = require("./routes/payment");
app.use("/api/payment", paymentRoutes);


// ✅ Start server
const PORT = process.env.PORT || 8081;
app.listen(PORT, "0.0.0.0", () =>
  console.log(`🚀 Server running at http://127.0.0.1:${PORT}`)
);

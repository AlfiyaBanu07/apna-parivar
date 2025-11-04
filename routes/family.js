// backend/routes/family.js
const express = require("express");

module.exports = (db) => {
  const router = express.Router();

  // ✅ Get role by email
  router.get("/getRole", async (req, res) => {
    try {
      const email = req.query.email;
      if (!email) return res.status(400).json({ error: "Email required" });

      const userDoc = await db.collection("users").doc(email).get();
      if (!userDoc.exists) return res.status(404).json({ role: "viewer" });

      res.json({ role: userDoc.data().role });
    } catch (err) {
      console.error("Error getting role:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // ✅ Add a new family member
  router.post("/addMember", async (req, res) => {
    try {
      const data = req.body;
      if (!data.name || !data.relation) {
        return res.status(400).send("Name and relation required");
      }
      await db.collection("members").add({
        ...data,
        createdAt: new Date().toISOString(),
      });
      console.log("✅ New member added:", data.name);
      res.status(200).send("Member added successfully");
    } catch (err) {
      console.error("❌ Error adding member:", err);
      res.status(500).send(err.message);
    }
  });

  // ✅ Get all members
  router.get("/members", async (req, res) => {
    try {
      const snapshot = await db.collection("members").get();
      const members = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      res.json(members);
    } catch (err) {
      console.error("❌ Error fetching members:", err);
      res.status(500).send(err.message);
    }
  });

  // ✅ Add Admin2/Admin3 (by Admin1)
  router.post("/addAdmin", async (req, res) => {
    try {
      const { email, role } = req.body;
      if (!email || !role) return res.status(400).send("Email and role required");

      await db.collection("users").doc(email).set({ role }, { merge: true });
      res.status(200).send("Admin added successfully");
    } catch (err) {
      console.error("❌ Error adding admin:", err);
      res.status(500).send(err.message);
    }
  });

  return router;
};

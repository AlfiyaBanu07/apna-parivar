// ===== payment.js =====

// Your backend URL
const backendURL = "http://127.0.0.1:8081"; // change to deployed URL later

document.getElementById("payBtn").addEventListener("click", async () => {
  const name = document.getElementById("payerName").value.trim();
  const email = document.getElementById("payerEmail").value.trim();

  if (!name || !email) {
    alert("Please enter name and email!");
    return;
  }

  try {
    // ✅ Step 1: Create order
    const orderRes = await fetch(`${backendURL}/api/payment/create-order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: 500, name, email }),
    });

    const { orderId, amount, currency } = await orderRes.json();

    // ✅ Step 2: Open Razorpay
    const options = {
      key: "rzp_test_xxxxxx", // Replace with your Razorpay key ID
      amount,
      currency,
      name: "ApnaParivar",
      description: "Family Support Subscription (1 Year)",
      order_id: orderId,
      handler: async function (response) {
        const verifyRes = await fetch(`${backendURL}/api/payment/verify-payment`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            order_id: response.razorpay_order_id,
            payment_id: response.razorpay_payment_id,
            signature: response.razorpay_signature,
            email,
            amount: 500,
          }),
        });

        const verifyData = await verifyRes.json();
        if (verifyRes.ok) {
          alert("✅ Payment successful! Thank you for supporting ApnaParivar 💖");
          window.location.href = "index.html"; // redirect back to dashboard
        } else {
          alert("❌ Payment verification failed: " + verifyData.error);
        }
      },
      theme: { color: "#0077ff" },
      prefill: { name, email },
    };

    const rzp = new Razorpay(options);
    rzp.open();
  } catch (err) {
    console.error("Payment error:", err);
    alert("Something went wrong. Please try again.");
  }
});

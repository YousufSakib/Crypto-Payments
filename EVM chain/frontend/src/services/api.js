const BASE = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

export async function createPayment({ chainId, amount }) {
  const res = await fetch(`${BASE}/api/payments/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chainId, amount }),
  });
  return res.json();
}

export async function verifyPayment({ chainId, txHash, amount }) {
  const res = await fetch(`${BASE}/api/payments/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chainId, txHash, amount }),
  });
  return res.json();
}

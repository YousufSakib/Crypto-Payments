import React from "react";
import WalletConnect from "./components/WalletConnect";
import PaymentForm from "./components/PaymentForm";

export default function App() {
  return (
    <div style={{ padding: 24, fontFamily: "Arial, sans-serif" }}>
      <h2>ERC-20 Payment Demo (EVM Chains)</h2>
      <WalletConnect />
      <hr />
      <PaymentForm />
    </div>
  );
}

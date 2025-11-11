import React, { useState } from "react";
import { ethers } from "ethers";
import { createPayment, verifyPayment } from "../services/api";

const chainOptions = [
  { id: 11155111, name: "Ethereum Sepolia" },
  { id: 97, name: "BSC Testnet" },
  { id: 80001, name: "Polygon Mumbai" },
];

export default function PaymentForm() {
  const [chainId, setChainId] = useState(11155111);
  const [amount, setAmount] = useState("1"); // 1 USDT
  const [status, setStatus] = useState("");
  const [txHash, setTxHash] = useState("");

  async function payToken() {
    try {
      if (!window.ethereum) return alert("Install MetaMask");
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      const network = await provider.getNetwork();
      if (network.chainId !== BigInt(chainId)) {
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: "0x" + chainId.toString(16) }],
        });
      }

      setStatus("Requesting backend for payment details...");
      const { tokenAddress, paymentAddress } = await createPayment({ chainId, amount });

      const tokenAbi = [
        "function allowance(address owner,address spender) view returns (uint256)",
        "function approve(address spender,uint256 value) returns (bool)",
        "function decimals() view returns (uint8)",
        "function transfer(address to,uint256 value) returns (bool)",
      ];

      const token = new ethers.Contract(tokenAddress, tokenAbi, signer);
      const decimals = await token.decimals();
      const value = ethers.parseUnits(amount, decimals);

      setStatus("Approving token transfer...");
      const approveTx = await token.approve(paymentAddress, value);
      await approveTx.wait();

      setStatus("Sending transfer...");
      const tx = await token.transfer(paymentAddress, value);
      setTxHash(tx.hash);

      setStatus("Waiting for confirmation...");
      await tx.wait();

      const verify = await verifyPayment({ chainId, txHash: tx.hash, amount });
      setStatus("Backend verification: " + verify.status);
    } catch (err) {
      console.error(err);
      setStatus("Error: " + (err.message || String(err)));
    }
  }

  return (
    <div>
      <h3>Pay with ERC-20 Token</h3>
      <label>Chain: </label>
      <select value={chainId} onChange={(e) => setChainId(Number(e.target.value))}>
        {chainOptions.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>

      <div>
        <label>Amount (e.g., 1 USDT): </label>
        <input value={amount} onChange={(e) => setAmount(e.target.value)} />
      </div>

      <button onClick={payToken}>Send Payment</button>

      <div style={{ marginTop: 12 }}>
        <p>
          <strong>Tx Hash:</strong> {txHash || "—"}
        </p>
        <p>
          <strong>Status:</strong> {status}
        </p>
      </div>
    </div>
  );
}

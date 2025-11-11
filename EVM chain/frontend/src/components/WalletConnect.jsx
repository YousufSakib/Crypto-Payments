import React, { useState } from "react";
import { ethers } from "ethers";

export default function WalletConnect() {
  const [account, setAccount] = useState(null);
  const [chainId, setChainId] = useState(null);

  async function connect() {
    if (!window.ethereum) return alert("Install MetaMask first");
    const provider = new ethers.BrowserProvider(window.ethereum);
    const accounts = await provider.send("eth_requestAccounts", []);
    const network = await provider.getNetwork();
    setAccount(accounts[0]);
    setChainId(network.chainId);
  }

  return (
    <div>
      {account ? (
        <div>
          <p>
            <strong>Wallet:</strong> {account}
          </p>
          <p>
            <strong>Chain ID:</strong> {chainId}
          </p>
        </div>
      ) : (
        <button onClick={connect}>Connect Wallet</button>
      )}
    </div>
  );
}

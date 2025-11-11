const express = require("express");
const { createPublicClient, http, parseAbiItem } = require("viem");
const chainsConfig = require("../utils/chains");
const router = express.Router();

const ERC20_TRANSFER_EVENT = parseAbiItem("event Transfer(address indexed from, address indexed to, uint256 value)");

/**
 * Create payment session (returns merchant address + token address)
 */
router.post("/create", async (req, res) => {
  try {
    const { chainId, amount } = req.body;
    if (!chainId || !amount) return res.status(400).json({ error: "chainId and amount required" });

    const cfg = chainsConfig[chainId];
    if (!cfg) return res.status(400).json({ error: "Unsupported chain" });

    const rpcUrl = process.env[cfg.rpcEnv];
    const token = process.env[cfg.tokenEnv];
    if (!rpcUrl || !token) return res.status(500).json({ error: "RPC or token not configured" });

    const merchant = process.env.MERCHANT_ADDRESS;
    return res.json({
      paymentAddress: merchant,
      tokenAddress: token,
      amount,
      chainId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "internal_error" });
  }
});

/**
 * Verify ERC20 token payment
 * Checks if Transfer(to=merchant, value>=amount)
 */
router.post("/verify", async (req, res) => {
  try {
    const { chainId, txHash, amount } = req.body;
    if (!chainId || !txHash || !amount) return res.status(400).json({ error: "chainId, txHash, amount required" });

    const cfg = chainsConfig[chainId];
    const rpcUrl = process.env[cfg.rpcEnv];
    const token = process.env[cfg.tokenEnv];
    const merchant = process.env.MERCHANT_ADDRESS;

    const client = createPublicClient({ transport: http(rpcUrl) });
    const receipt = await client.getTransactionReceipt({ hash: txHash });
    if (!receipt) return res.json({ status: "pending" });

    const logs = receipt.logs || [];
    const matching = logs.filter((log) => {
      return (
        log.address.toLowerCase() === token.toLowerCase() &&
        log.topics[0] === ERC20_TRANSFER_EVENT.signature &&
        log.topics[2].toLowerCase().endsWith(merchant.toLowerCase().slice(2))
      );
    });

    let found = false;
    for (const log of matching) {
      const decoded = client.decodeEventLog({ abi: [ERC20_TRANSFER_EVENT], data: log.data, topics: log.topics });
      const value = Number(decoded.args.value) / 1e6; // assuming USDT decimals=6
      if (value >= parseFloat(amount)) {
        found = true;
        break;
      }
    }

    return res.json({ status: found ? "success" : "not_found", receipt });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

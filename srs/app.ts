import express = require("express");

const app = express();
app.use(express.json());

let ETH_BALANCE = 200;
let USDC_BALANCE = 100000; // initial pool USDC, can be set as needed

const FEE_PERCENT = 0.3; // trading fee

// Buy ETH with USDC
app.post("/buy-asset", (req, res) => {
  const quantity = Number(req.body.quantity); // ETH to buy
  if (quantity <= 0 || quantity > ETH_BALANCE) {
    return res.status(400).json({ error: "Invalid ETH quantity." });
  }
  const updatedEthQuantity = ETH_BALANCE - quantity;
  const updatedUsdcBalance = (ETH_BALANCE * USDC_BALANCE) / updatedEthQuantity;
  const paidAmountRaw = updatedUsdcBalance - USDC_BALANCE;
  const paidAmount = paidAmountRaw * (1 + FEE_PERCENT / 100); // apply fee

  ETH_BALANCE = updatedEthQuantity;
  USDC_BALANCE = updatedUsdcBalance;

  res.json({
    message: `You paid ${paidAmount.toFixed(2)} USDC for ${quantity} ETH`,
    pool: { ETH_BALANCE, USDC_BALANCE }
  });
});

// Sell ETH for USDC
app.post("/sell-asset", (req, res) => {
  const quantity = Number(req.body.quantity); // ETH to sell
  if (quantity <= 0) {
    return res.status(400).json({ error: "Invalid ETH quantity." });
  }
  const updatedEthQuantity = ETH_BALANCE + quantity;
  const updatedUsdcBalance = (ETH_BALANCE * USDC_BALANCE) / updatedEthQuantity;
  const gottenUsdcRaw = USDC_BALANCE - updatedUsdcBalance;
  const gottenUsdc = gottenUsdcRaw * (1 - FEE_PERCENT / 100); // apply fee

  ETH_BALANCE = updatedEthQuantity;
  USDC_BALANCE = updatedUsdcBalance;

  res.json({
    message: `You got ${gottenUsdc.toFixed(2)} USDC for selling ${quantity} ETH`,
    pool: { ETH_BALANCE, USDC_BALANCE }
  });
});

app.listen(3000, () => {
  console.log("DEX server running on port 3000");
});
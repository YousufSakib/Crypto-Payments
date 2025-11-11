require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const paymentsRouter = require("./routes/payments");

const app = express();
app.use(bodyParser.json());

app.use("/api/payments", paymentsRouter);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));

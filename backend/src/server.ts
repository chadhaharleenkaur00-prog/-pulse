import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes";
import walletRoutes from "./routes/walletRoutes";
import callRoutes from "./routes/callRoutes";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/wallet", walletRoutes);
app.use("/auth", authRoutes);
app.use("/calls", callRoutes);

const PORT = 5000;

app.get("/", (req, res) => {
  res.json({
    message: "Pulse API is running!",
  });
});

app.listen(PORT, () => {
  console.log(`Pulse server running on port ${PORT}`);
});
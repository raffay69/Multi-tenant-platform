import express from "express";
import cors from "cors";
import "dotenv/config";
import adminRoutes from "./routes/adminRoutes.js";
import memberRoutes from "./routes/memberRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`running on ${PORT}`);
});

app.use("/admin", adminRoutes);
app.use("/member", memberRoutes);

app.get("/health", (req, res) => {
  res.status(200).send("healthy");
});

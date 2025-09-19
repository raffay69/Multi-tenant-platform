import express from "express";
import { authenticateAdmin } from "../middlewares.js";
import { userModel } from "../models/models.js";

const router = express.Router();

router.get("/waiting-for-approval", authenticateAdmin, async (req, res) => {
  try {
    const org_id = req.user.o.id;
    const members = await userModel.find({
      org_id: org_id,
      appliedForPremium: true,
    });
    res.status(200).json(members);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.post("/tenant/:slug/upgrade", authenticateAdmin, async (req, res) => {
  const { slug } = req.params;
  const { id } = req.body;
  const user = await userModel.findById(id);
  if (user.org_slug !== slug)
    return res.status(403).json({ message: "Slugs dont match" });
  user.isPremium = true;
  user.appliedForPremium = false;
  user.save();
  res.status(200).json({ message: "Upgraded member status" });
});

export default router;

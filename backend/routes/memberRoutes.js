import express from "express";
import { authenticateMember, memberStatusChecker } from "../middlewares.js";
import { noteModel, userModel } from "../models/models.js";

const router = express.Router();

router.get("/note", authenticateMember, async (req, res) => {
  const org_id = req.user.o.id;
  const notes = await noteModel.find({ org_id: org_id }).sort({ _id: -1 });
  res.status(200).json(notes);
});

router.post(
  "/note",
  authenticateMember,
  memberStatusChecker,
  async (req, res) => {
    const org_id = req.user.o.id;
    const email = req.user.user_email;
    const userID = req.user.sub;
    const { note } = req.body;

    const result = await noteModel.create({
      note: note,
      org_id: org_id,
      addedBy: {
        email: email,
        userID: userID,
      },
    });
    res.status(200).json({ message: "note added successfully" });
  }
);

router.delete("/note/:id", authenticateMember, async (req, res) => {
  try {
    const { id } = req.params;
    await noteModel.findByIdAndDelete(id);
    res.status(200).json({ message: "Note deleted successfully" });
  } catch (e) {
    res.status(500).json({ message: `Error deleting note : ${e.message}` });
  }
});

router.put("/note/:id", authenticateMember, async (req, res) => {
  try {
    const { id } = req.params;
    const { newNote } = req.body;
    const result = await noteModel.findByIdAndUpdate(id, {
      note: newNote,
    });
    res.status(200).json({ message: "Note edited successfully" });
  } catch (e) {
    res.status(500).json({ message: `Error updating Note : ${e.message}` });
  }
});

router.get("/upgrade", authenticateMember, async (req, res) => {
  try {
    const userID = req.user.sub;
    const user = await userModel.updateOne(
      { userID: userID },
      {
        appliedForPremium: true,
      }
    );
    res
      .status(200)
      .json({ message: "successfully applied for pro membership" });
  } catch (e) {
    res.status(500).json({ message: "Error applying for premium" });
  }
});

router.get("/membership-status", authenticateMember, async (req, res) => {
  const userID = req.user.sub;
  const user = await userModel.findOne(
    { userID: userID },
    { isPremium: 1, appliedForPremium: 1 }
  );
  res.status(200).json(user);
});

export default router;

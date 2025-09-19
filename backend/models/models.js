import mongoose, { Schema } from "mongoose";
import "dotenv/config";

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("connected to DB");
  } catch (e) {
    console.log(e.message);
  }
}

connectDB();

const userSchema = new Schema({
  userID: {
    type: String,
    required: true,
    unique: true,
  },
  email: {
    type: String,
    required: true,
  },
  org_id: {
    type: String,
    required: true,
  },
  org_role: {
    type: String,
    enum: ["org:member", "org:admin"],
    required: true,
  },
  org_slug: {
    type: String,
    required: true,
  },
  isPremium: {
    type: Boolean,
    default: false,
  },
  freeLimit: {
    type: Number,
    default: 0,
    min: 0,
    max: 3,
  },
  appliedForPremium: {
    type: Boolean,
    default: false,
  },
});

const noteSchema = new Schema({
  note: {
    type: String,
    required: true,
  },
  org_id: {
    type: String,
    required: true,
  },
  addedBy: {
    email: {
      type: String,
      required: true,
    },
    userID: {
      type: String,
      required: true,
    },
  },
});

export const noteModel = mongoose.model("Note", noteSchema);
export const userModel = mongoose.model("User", userSchema);

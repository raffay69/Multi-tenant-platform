import jwt from "jsonwebtoken";
import "dotenv/config";
import { userModel } from "./models/models.js";

export async function authenticateMember(req, res, next) {
  try {
    const header = req.headers.authorization;
    const token = header && header.split(" ")[1];

    if (!token) return res.status(400).json({ message: "token required" });

    const decoded = jwt.verify(token, process.env.JWT_PUBLIC_KEY);
    if (!decoded) return res.status(400).json({ message: "Token not valid" });

    if (decoded.o.rol !== "org:member")
      return res.status(403).json({ message: "You are not a member" });

    const user = await userModel.findOne({ userID: decoded.sub });
    if (!user) {
      //   console.log("first time , adding to DB");
      await userModel.create({
        userID: decoded.sub,
        email: decoded.user_email,
        org_id: decoded.o.id,
        org_role: decoded.o.rol,
        org_slug: decoded.o.slg,
      });
    } else {
      //   console.log("user exists moving forward");
    }
    req.user = decoded;
    next();
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

export async function memberStatusChecker(req, res, next) {
  const userID = req.user.sub;
  const user = await userModel.findOne({ userID: userID });
  if (user.isPremium) {
    console.log("premium user");
    return next();
  }
  if (user.freeLimit >= 3) {
    return res
      .status(403)
      .json({ message: "Limit exceeded , Please upgrade to PRO" });
  }
  user.freeLimit += 1;
  await user.save();
  next();
}

export async function authenticateAdmin(req, res, next) {
  try {
    const header = req.headers.authorization;
    const token = header && header.split(" ")[1];

    if (!token) return res.status(400).json({ message: "token required" });

    const decoded = jwt.verify(token, process.env.JWT_PUBLIC_KEY);
    if (!decoded) return res.status(400).json({ message: "Token not valid" });

    if (decoded.o.rol !== "org:admin")
      return res.status(403).json({ message: "You are not an ADMIN" });

    const user = await userModel.findOne({ userID: decoded.sub });
    if (!user) {
      //   console.log("first time , adding to DB");
      await userModel.create({
        userID: decoded.sub,
        email: decoded.user_email,
        org_id: decoded.o.id,
        org_role: decoded.o.rol,
        org_slug: decoded.o.slg,
      });
    } else {
      //   console.log("user exists moving forward");
    }
    req.user = decoded;
    next();
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

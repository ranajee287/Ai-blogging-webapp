import express from "express";
import { authUser, logoutUser, getProfile, registerAuthor } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/login", authUser);
router.post("/register", registerAuthor);
router.post("/logout", logoutUser);
router.get("/profile", protect, getProfile);

export default router;

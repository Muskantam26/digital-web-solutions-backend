import express from "express";
import {
  registerUser,
  loginUser,
  getUserProfile,
  getMyLeads,
  submitInquiry,
  getPublicProjects,
  getPublicTestimonials,
  subscribeNewsletter,
  chatWithAether,
} from "../../controllers/user/userController.js";
import { protect, optionalProtect } from "../../middleware/authMiddleware.js";

const router = express.Router();

// Authentication
router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/profile", protect, getUserProfile);

// User Inquiries Dashboard
router.get("/leads", protect, getMyLeads);

// Public Submissions (with optional authentication association)
router.post("/contact", optionalProtect, submitInquiry);

// Public listings
router.get("/projects", getPublicProjects);
router.get("/testimonials", getPublicTestimonials);

// Newsletter
router.post("/newsletter", subscribeNewsletter);

// Direct AI sales chatbot query
router.post("/ai-chat", chatWithAether);

export default router;

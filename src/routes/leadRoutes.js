import express from "express";
import {
  createContactInquiry,
  createQuoteRequest,
  getLeads,
  updateLeadStatus,
  deleteLead,
} from "../controllers/leadController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/contact", createContactInquiry);
router.post("/quote", createQuoteRequest);

// Protected Admin routes
router.get("/leads", protect, getLeads);
router.put("/leads/:id", protect, updateLeadStatus);
router.delete("/leads/:id", protect, deleteLead);

export default router;

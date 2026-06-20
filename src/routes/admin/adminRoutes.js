import express from "express";
import {
  getLeads,
  updateLeadStatus,
  deleteLead,
  createProject,
  updateProject,
  deleteProject,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
  getSubscribers,
  deleteSubscriber,
} from "../../controllers/admin/adminController.js";
import upload from "../../middleware/uploadMiddleware.js";

const router = express.Router();

// Lead Management endpoints
router.get("/leads", getLeads);
router.put("/leads/:id", updateLeadStatus);
router.delete("/leads/:id", deleteLead);

// Portfolio Showcase CRUD endpoints
router.post("/projects", upload.single("image"), createProject);
router.put("/projects/:id", upload.single("image"), updateProject);
router.delete("/projects/:id", deleteProject);

// Testimonials CRUD endpoints
router.post("/testimonials", createTestimonial);
router.put("/testimonials/:id", updateTestimonial);
router.delete("/testimonials/:id", deleteTestimonial);

// Newsletter Subscriber List endpoints
router.get("/newsletter", getSubscribers);
router.delete("/newsletter/:id", deleteSubscriber);

export default router;

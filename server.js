import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "./src/config/db.js";

// Import Routes
import adminRoutes from "./src/routes/admin/adminRoutes.js";
import userRoutes from "./src/routes/user/userRoutes.js";
import whatsappRoutes from "./src/routes/user/whatsappRoutes.js";
import authRoutes from "./src/routes/authRoutes.js";
import { protect, adminOnly, optionalProtect } from "./src/middleware/authMiddleware.js";
import { getPublicProjects, getPublicTestimonials, submitInquiry, subscribeNewsletter } from "./src/controllers/user/userController.js";

import helmet from "helmet";
import compression from "compression";
import rateLimit from "express-rate-limit";

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Secure HTTP headers with helmet (allow cross-origin for static uploads)
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Gzip compression for faster responses
app.use(compression());

// Global API rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Limit each IP to 200 requests per 15 mins
  message: {
    success: false,
    message: "Too many requests from this IP, please try again after 15 minutes."
  },
  standardHeaders: true,
  legacyHeaders: false
});
app.use("/api", limiter);

app.disable("x-powered-by");

// Set up __dirname equivalent in ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middlewares
app.use(cors({
  origin: process.env.FRONTEND_URL || "*",
  methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploaded files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Mount Routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", protect, adminOnly, adminRoutes);
app.use("/api/user", userRoutes);
app.use("/api/whatsapp", whatsappRoutes);

// Public / Legacy endpoints (Direct maps to keep existing frontend code working)
app.get("/api/projects", getPublicProjects);
app.get("/api/testimonials", getPublicTestimonials);
app.post("/api/contact", optionalProtect, submitInquiry);
app.post("/api/quote", optionalProtect, submitInquiry);
app.post("/api/newsletter", subscribeNewsletter);

// Base route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "DigitalWebSolutions Backend API is running successfully.",
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Unhandled Error:", err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.status ? err.message : "Internal Server Error. Please try again later.",
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
});

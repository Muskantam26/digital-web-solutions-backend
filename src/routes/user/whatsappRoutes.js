import express from "express";
import { verifyWebhook, receiveMessage } from "../../controllers/user/whatsappController.js";

const router = express.Router();

// Meta webhook subscription verification
router.get("/webhook", verifyWebhook);

// Meta message notifications callback
router.post("/webhook", receiveMessage);

export default router;

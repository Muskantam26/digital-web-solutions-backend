import User from "../../models/User.js";
import Lead from "../../models/Lead.js";
import Project from "../../models/Project.js";
import Testimonial from "../../models/Testimonial.js";
import Subscriber from "../../models/Subscriber.js";
import jwt from "jsonwebtoken";
import { sendNewLeadNotification } from "../../services/emailService.js";
import { generateAIReply } from "../../services/geminiService.js";

// Helper function to generate JWT Token
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

// --- USER AUTHENTICATION ---

export const registerUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Please provide email and password" });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: "User already registered" });
    }

    // Role defaults to "user"
    const user = await User.create({
      email,
      password,
      role: "user",
    });

    res.status(201).json({
      success: true,
      message: "Registration successful",
      token: generateToken(user),
      user: { id: user._id, email: user.email, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error registering user: " + error.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Please provide email and password" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    res.status(200).json({
      success: true,
      message: "Login successful",
      token: generateToken(user),
      user: { id: user._id, email: user.email, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error logging in: " + error.message });
  }
};

export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching user profile" });
  }
};

// --- USER LEADS & INQUIRIES ---

export const getMyLeads = async (req, res) => {
  try {
    // Fetch leads associated with the logged-in user's ID or email address
    const leads = await Lead.find({
      $or: [{ user: req.user.id }, { email: req.user.email }],
    }).sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: leads.length, data: leads });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching your inquiries" });
  }
};

export const submitInquiry = async (req, res) => {
  try {
    const { name, email, phone, businessName, message, type } = req.body;
    const service = req.body.service || req.body.serviceRequired;

    if (!name || !email || !service || !message) {
      return res.status(400).json({ success: false, message: "Required fields missing" });
    }

    const leadData = {
      name,
      email,
      phone: phone || "",
      businessName: businessName || "",
      service,
      message,
      type: type || "contact",
    };

    // If request has req.user (authenticated), link the lead to user ID
    if (req.user) {
      leadData.user = req.user.id;
    }

    const lead = await Lead.create(leadData);

    // Send email notification (async)
    sendNewLeadNotification(lead).catch((err) => console.error("Email notification fail:", err.message));

    res.status(201).json({
      success: true,
      message: "Your inquiry has been submitted successfully!",
      data: lead,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error submitting inquiry: " + error.message });
  }
};

// --- PUBLIC PORTFOLIO & TESTIMONIAL LISTING ---

export const getPublicProjects = async (req, res) => {
  try {
    const projects = await Project.find({}).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: projects.length, data: projects });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching portfolio" });
  }
};

export const getPublicTestimonials = async (req, res) => {
  try {
    const testimonials = await Testimonial.find({}).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: testimonials.length, data: testimonials });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching testimonials" });
  }
};

// --- NEWSLETTER SIGNUP ---

export const subscribeNewsletter = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required" });
    }

    const exists = await Subscriber.findOne({ email });
    if (exists) {
      return res.status(400).json({ success: false, message: "Email already subscribed" });
    }

    await Subscriber.create({ email });
    res.status(201).json({ success: true, message: "Subscribed successfully!" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Subscription failed: " + error.message });
  }
};

// --- DIRECT AI CHATBOT AGENT ---

export const chatWithAether = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ success: false, message: "Message query is required" });
    }

    const aiResponse = await generateAIReply(message);
    res.status(200).json({ success: true, response: aiResponse });
  } catch (error) {
    res.status(500).json({ success: false, message: "AI Agent unavailable. Please try again." });
  }
};

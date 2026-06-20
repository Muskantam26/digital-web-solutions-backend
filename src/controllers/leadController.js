import Lead from "../models/Lead.js";
import { sendNewLeadNotification } from "../services/emailService.js";

/**
 * @desc    Submit a contact inquiry form
 * @route   POST /api/contact
 * @access  Public
 */
export const createContactInquiry = async (req, res) => {
  try {
    const { name, email, phone, businessName, serviceRequired, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: "Please fill out all required fields: name, email, and message.",
      });
    }

    // Save lead to database
    const newLead = await Lead.create({
      name,
      email,
      phone,
      businessName,
      service: serviceRequired || "General Inquiry",
      message,
      type: "contact",
      status: "New Lead",
    });

    // Send email notification (failsafe, doesn't block response)
    await sendNewLeadNotification(newLead);

    res.status(201).json({
      success: true,
      message: "Contact inquiry submitted successfully.",
      data: newLead,
    });
  } catch (error) {
    console.error("CreateContactError:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error submitting contact inquiry.",
    });
  }
};

/**
 * @desc    Submit a quote request
 * @route   POST /api/quote
 * @access  Public
 */
export const createQuoteRequest = async (req, res) => {
  try {
    const { name, email, phone, businessName, service, message } = req.body;

    if (!name || !email || !service || !message) {
      return res.status(400).json({
        success: false,
        message: "Please fill out all required fields: name, email, service, and message.",
      });
    }

    // Save lead to database
    const newLead = await Lead.create({
      name,
      email,
      phone,
      businessName,
      service,
      message,
      type: "quote",
      status: "New Lead",
    });

    // Send email notification
    await sendNewLeadNotification(newLead);

    res.status(201).json({
      success: true,
      message: "Quote request submitted successfully.",
      data: newLead,
    });
  } catch (error) {
    console.error("CreateQuoteError:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error submitting quote request.",
    });
  }
};

/**
 * @desc    Get all leads (admin only)
 * @route   GET /api/leads
 * @access  Private (Admin)
 */
export const getLeads = async (req, res) => {
  try {
    const leads = await Lead.find({}).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: leads.length,
      data: leads,
    });
  } catch (error) {
    console.error("GetLeadsError:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error fetching leads.",
    });
  }
};

/**
 * @desc    Update lead status (admin only)
 * @route   PUT /api/leads/:id
 * @access  Private (Admin)
 */
export const updateLeadStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Please specify status to update.",
      });
    }

    const validStatuses = ["New Lead", "Contacted", "Proposal Sent", "Closed"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(", ")}`,
      });
    }

    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found.",
      });
    }

    lead.status = status;
    await lead.save();

    res.status(200).json({
      success: true,
      message: `Lead status updated to ${status}.`,
      data: lead,
    });
  } catch (error) {
    console.error("UpdateLeadError:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error updating lead.",
    });
  }
};

/**
 * @desc    Delete a lead (admin only)
 * @route   DELETE /api/leads/:id
 * @access  Private (Admin)
 */
export const deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found.",
      });
    }

    await lead.deleteOne();

    res.status(200).json({
      success: true,
      message: "Lead deleted successfully.",
    });
  } catch (error) {
    console.error("DeleteLeadError:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error deleting lead.",
    });
  }
};

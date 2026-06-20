import Lead from "../../models/Lead.js";
import Project from "../../models/Project.js";
import Testimonial from "../../models/Testimonial.js";
import Subscriber from "../../models/Subscriber.js";
import fs from "fs";
import path from "path";

// --- LEAD MANAGEMENT ---

export const getLeads = async (req, res) => {
  try {
    const leads = await Lead.find({}).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: leads.length, data: leads });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching leads" });
  }
};

export const updateLeadStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["New Lead", "Contacted", "Proposal Sent", "Closed"];
    
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status value" });
    }

    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, message: "Lead not found" });
    }

    lead.status = status;
    await lead.save();

    res.status(200).json({ success: true, message: `Status updated to: ${status}`, data: lead });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error updating lead status" });
  }
};

export const deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, message: "Lead not found" });
    }
    await lead.deleteOne();
    res.status(200).json({ success: true, message: "Lead deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error deleting lead" });
  }
};

// --- PORTFOLIO PROJECT MANAGEMENT ---

export const createProject = async (req, res) => {
  try {
    const { title, category, tags, demoUrl, desc, status, keyFeatures, problemSolved, results, additionalImages } = req.body;
    let image = req.body.image;

    if (req.file) {
      image = `/uploads/${req.file.filename}`;
    }

    if (!title || !category || !desc || !image) {
      return res.status(400).json({ success: false, message: "Required fields missing" });
    }

    let processedTags = [];
    if (tags) {
      processedTags = Array.isArray(tags) 
        ? tags 
        : tags.split(",").map(t => t.trim());
    }

    let processedFeatures = [];
    if (keyFeatures) {
      processedFeatures = Array.isArray(keyFeatures)
        ? keyFeatures
        : keyFeatures.split(",").map(f => f.trim()).filter(Boolean);
    }

    let processedAdditionalImages = [];
    if (additionalImages) {
      processedAdditionalImages = Array.isArray(additionalImages)
        ? additionalImages
        : additionalImages.split(",").map(img => img.trim()).filter(Boolean);
    }

    const newProject = await Project.create({
      title,
      category,
      tags: processedTags,
      image,
      demoUrl: demoUrl || "#",
      desc,
      status: status || "Completed",
      keyFeatures: processedFeatures,
      problemSolved: problemSolved || "",
      results: results || "",
      additionalImages: processedAdditionalImages
    });

    res.status(201).json({ success: true, message: "Project created", data: newProject });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error creating project" });
  }
};

export const updateProject = async (req, res) => {
  try {
    const { title, category, tags, demoUrl, desc, status, keyFeatures, problemSolved, results, additionalImages } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    const updateData = {};
    if (title) updateData.title = title;
    if (category) updateData.category = category;
    if (demoUrl) updateData.demoUrl = demoUrl;
    if (desc) updateData.desc = desc;
    if (status !== undefined) updateData.status = status;
    if (problemSolved !== undefined) updateData.problemSolved = problemSolved;
    if (results !== undefined) updateData.results = results;

    if (tags) {
      updateData.tags = Array.isArray(tags)
        ? tags
        : tags.split(",").map(t => t.trim());
    }

    if (keyFeatures !== undefined) {
      updateData.keyFeatures = Array.isArray(keyFeatures)
        ? keyFeatures
        : keyFeatures.split(",").map(f => f.trim()).filter(Boolean);
    }

    if (additionalImages !== undefined) {
      updateData.additionalImages = Array.isArray(additionalImages)
        ? additionalImages
        : additionalImages.split(",").map(img => img.trim()).filter(Boolean);
    }

    if (req.file) {
      if (project.image && project.image.startsWith("/uploads/")) {
        const oldPath = path.join(".", project.image);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      updateData.image = `/uploads/${req.file.filename}`;
    } else if (req.body.image) {
      updateData.image = req.body.image;
    }

    const updatedProject = await Project.findByIdAndUpdate(req.params.id, updateData, { new: true });
    res.status(200).json({ success: true, message: "Project updated", data: updatedProject });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error updating project" });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    if (project.image && project.image.startsWith("/uploads/")) {
      const imgPath = path.join(".", project.image);
      if (fs.existsSync(imgPath)) {
        try {
          fs.unlinkSync(imgPath);
        } catch (err) {
          console.error("Error deleting image file:", err.message);
        }
      }
    }

    await project.deleteOne();
    res.status(200).json({ success: true, message: "Project deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error deleting project" });
  }
};

// --- TESTIMONIAL MANAGEMENT ---

export const createTestimonial = async (req, res) => {
  try {
    const { name, role, company, quote, rating, initials } = req.body;

    if (!name || !role || !company || !quote) {
      return res.status(400).json({ success: false, message: "Required fields missing" });
    }

    const testimonial = await Testimonial.create({
      name,
      role,
      company,
      quote,
      rating: rating || 5,
      initials,
    });

    res.status(201).json({ success: true, message: "Testimonial created", data: testimonial });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error creating testimonial" });
  }
};

export const updateTestimonial = async (req, res) => {
  try {
    const { name, role, company, quote, rating, initials } = req.body;
    const testimonial = await Testimonial.findById(req.params.id);

    if (!testimonial) {
      return res.status(404).json({ success: false, message: "Testimonial not found" });
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (role) updateData.role = role;
    if (company) updateData.company = company;
    if (quote) updateData.quote = quote;
    if (rating !== undefined) updateData.rating = rating;
    if (initials) updateData.initials = initials;

    const updatedTestimonial = await Testimonial.findByIdAndUpdate(req.params.id, updateData, { new: true });
    res.status(200).json({ success: true, message: "Testimonial updated", data: updatedTestimonial });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error updating testimonial" });
  }
};

export const deleteTestimonial = async (req, res) => {
  try {
    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) {
      return res.status(404).json({ success: false, message: "Testimonial not found" });
    }
    await testimonial.deleteOne();
    res.status(200).json({ success: true, message: "Testimonial deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error deleting testimonial" });
  }
};

// --- NEWSLETTER SUBSCRIBERS ---

export const getSubscribers = async (req, res) => {
  try {
    const subscribers = await Subscriber.find({}).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: subscribers.length, data: subscribers });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching subscribers" });
  }
};

export const deleteSubscriber = async (req, res) => {
  try {
    const subscriber = await Subscriber.findById(req.params.id);
    if (!subscriber) {
      return res.status(404).json({ success: false, message: "Subscriber not found" });
    }
    await subscriber.deleteOne();
    res.status(200).json({ success: true, message: "Subscriber deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error deleting subscriber" });
  }
};

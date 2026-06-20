import Project from "../models/Project.js";
import fs from "fs";
import path from "path";

/**
 * @desc    Get all portfolio projects
 * @route   GET /api/projects
 * @access  Public
 */
export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({}).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    console.error("GetProjectsError:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error fetching projects.",
    });
  }
};

/**
 * @desc    Create a new portfolio project
 * @route   POST /api/projects
 * @access  Private (Admin)
 */
export const createProject = async (req, res) => {
  try {
    const { title, category, tags, demoUrl, desc } = req.body;
    let image = req.body.image;

    // Check if file was uploaded via Multer
    if (req.file) {
      // Store relative path
      image = `/uploads/${req.file.filename}`;
    }

    if (!title || !category || !desc || !image) {
      return res.status(400).json({
        success: false,
        message: "Please fill out all required fields: title, category, description, and an image.",
      });
    }

    // Process tags (convert from comma-separated string or array)
    let processedTags = [];
    if (tags) {
      if (Array.isArray(tags)) {
        processedTags = tags;
      } else if (typeof tags === "string") {
        processedTags = tags.split(",").map((tag) => tag.trim());
      }
    }

    const newProject = await Project.create({
      title,
      category,
      tags: processedTags,
      image,
      demoUrl: demoUrl || "#",
      desc,
    });

    res.status(201).json({
      success: true,
      message: "Project created successfully.",
      data: newProject,
    });
  } catch (error) {
    console.error("CreateProjectError:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error creating project.",
    });
  }
};

/**
 * @desc    Update a portfolio project
 * @route   PUT /api/projects/:id
 * @access  Private (Admin)
 */
export const updateProject = async (req, res) => {
  try {
    const { title, category, tags, demoUrl, desc } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    // Prepare update object
    const updateData = {};
    if (title) updateData.title = title;
    if (category) updateData.category = category;
    if (demoUrl) updateData.demoUrl = demoUrl;
    if (desc) updateData.desc = desc;

    // Handle tags update
    if (tags) {
      if (Array.isArray(tags)) {
        updateData.tags = tags;
      } else if (typeof tags === "string") {
        updateData.tags = tags.split(",").map((tag) => tag.trim());
      }
    }

    // Handle image file upload
    if (req.file) {
      // Delete old upload if it was a local file
      if (project.image && project.image.startsWith("/uploads/")) {
        const oldPath = path.join(".", project.image);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      updateData.image = `/uploads/${req.file.filename}`;
    } else if (req.body.image) {
      // If a text URL was passed instead
      updateData.image = req.body.image;
    }

    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Project updated successfully.",
      data: updatedProject,
    });
  } catch (error) {
    console.error("UpdateProjectError:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error updating project.",
    });
  }
};

/**
 * @desc    Delete a portfolio project
 * @route   DELETE /api/projects/:id
 * @access  Private (Admin)
 */
export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    // Delete image upload if it exists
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

    res.status(200).json({
      success: true,
      message: "Project deleted successfully.",
    });
  } catch (error) {
    console.error("DeleteProjectError:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error deleting project.",
    });
  }
};

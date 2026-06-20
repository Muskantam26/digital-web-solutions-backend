import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Project category is required"],
      trim: true,
    },
    tags: {
      type: [String],
      required: [true, "Project tags/technologies are required"],
      default: [],
    },
    image: {
      type: String,
      required: [true, "Project image is required"],
    },
    demoUrl: {
      type: String,
      default: "#",
    },
    desc: {
      type: String,
      required: [true, "Project description is required"],
      trim: true,
    },
    status: {
      type: String,
      default: "Completed",
    },
    keyFeatures: {
      type: [String],
      default: [],
    },
    problemSolved: {
      type: String,
      default: "",
    },
    results: {
      type: String,
      default: "",
    },
    additionalImages: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const Project = mongoose.model("Project", projectSchema);
export default Project;

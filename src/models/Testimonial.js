import mongoose from "mongoose";

const testimonialSchema = new mongoose.Schema(
  {
    quote: {
      type: String,
      required: [true, "Quote is required"],
      trim: true,
    },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    role: {
      type: String,
      required: [true, "Role is required"],
      trim: true,
    },
    company: {
      type: String,
      required: [true, "Company is required"],
      trim: true,
    },
    rating: {
      type: Number,
      default: 5,
      min: 1,
      max: 5,
    },
    initials: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save middleware to generate initials if not provided
testimonialSchema.pre("save", function (next) {
  if (!this.initials && this.name) {
    const parts = this.name.split(" ");
    if (parts.length > 1) {
      this.initials = (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    } else {
      this.initials = this.name.substring(0, 2).toUpperCase();
    }
  }
  next();
});

const Testimonial = mongoose.model("Testimonial", testimonialSchema);
export default Testimonial;

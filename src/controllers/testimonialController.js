import Testimonial from "../models/Testimonial.js";

/**
 * @desc    Get all client testimonials
 * @route   GET /api/testimonials
 * @access  Public
 */
export const getTestimonials = async (req, res) => {
  try {
    const testimonials = await Testimonial.find({}).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: testimonials.length,
      data: testimonials,
    });
  } catch (error) {
    console.error("GetTestimonialsError:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error fetching testimonials.",
    });
  }
};

/**
 * @desc    Create a new testimonial
 * @route   POST /api/testimonials
 * @access  Private (Admin)
 */
export const createTestimonial = async (req, res) => {
  try {
    const { name, role, company, quote, rating, initials } = req.body;

    if (!name || !role || !company || !quote) {
      return res.status(400).json({
        success: false,
        message: "Please fill out all required fields: name, role, company, and quote.",
      });
    }

    const newTestimonial = await Testimonial.create({
      name,
      role,
      company,
      quote,
      rating: rating || 5,
      initials,
    });

    res.status(201).json({
      success: true,
      message: "Testimonial created successfully.",
      data: newTestimonial,
    });
  } catch (error) {
    console.error("CreateTestimonialError:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error creating testimonial.",
    });
  }
};

/**
 * @desc    Update a testimonial
 * @route   PUT /api/testimonials/:id
 * @access  Private (Admin)
 */
export const updateTestimonial = async (req, res) => {
  try {
    const { name, role, company, quote, rating, initials } = req.body;
    const testimonial = await Testimonial.findById(req.params.id);

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found.",
      });
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (role) updateData.role = role;
    if (company) updateData.company = company;
    if (quote) updateData.quote = quote;
    if (rating !== undefined) updateData.rating = rating;
    if (initials) updateData.initials = initials;

    const updatedTestimonial = await Testimonial.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Testimonial updated successfully.",
      data: updatedTestimonial,
    });
  } catch (error) {
    console.error("UpdateTestimonialError:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error updating testimonial.",
    });
  }
};

/**
 * @desc    Delete a testimonial
 * @route   DELETE /api/testimonials/:id
 * @access  Private (Admin)
 */
export const deleteTestimonial = async (req, res) => {
  try {
    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found.",
      });
    }

    await testimonial.deleteOne();

    res.status(200).json({
      success: true,
      message: "Testimonial deleted successfully.",
    });
  } catch (error) {
    console.error("DeleteTestimonialError:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error deleting testimonial.",
    });
  }
};

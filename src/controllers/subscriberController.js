import Subscriber from "../models/Subscriber.js";

/**
 * @desc    Subscribe to the newsletter
 * @route   POST /api/newsletter
 * @access  Public
 */
export const subscribeNewsletter = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    // Check if email already exists
    const existingSubscriber = await Subscriber.findOne({ email });
    if (existingSubscriber) {
      return res.status(400).json({
        success: false,
        message: "You are already subscribed to our newsletter!",
      });
    }

    const subscriber = await Subscriber.create({ email });

    res.status(201).json({
      success: true,
      message: "Subscribed successfully! Thank you for subscribing.",
      data: subscriber,
    });
  } catch (error) {
    console.error("NewsletterSubscribeError:", error.message);
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    res.status(500).json({
      success: false,
      message: "Server error subscribing email.",
    });
  }
};

/**
 * @desc    Get all newsletter subscribers (admin only)
 * @route   GET /api/newsletter
 * @access  Private (Admin)
 */
export const getSubscribers = async (req, res) => {
  try {
    const subscribers = await Subscriber.find({}).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: subscribers.length,
      data: subscribers,
    });
  } catch (error) {
    console.error("GetSubscribersError:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error fetching subscribers.",
    });
  }
};

/**
 * @desc    Delete a newsletter subscriber (admin only)
 * @route   DELETE /api/newsletter/:id
 * @access  Private (Admin)
 */
export const deleteSubscriber = async (req, res) => {
  try {
    const subscriber = await Subscriber.findById(req.params.id);
    if (!subscriber) {
      return res.status(404).json({
        success: false,
        message: "Subscriber not found.",
      });
    }

    await subscriber.deleteOne();

    res.status(200).json({
      success: true,
      message: "Subscriber removed successfully.",
    });
  } catch (error) {
    console.error("DeleteSubscriberError:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error removing subscriber.",
    });
  }
};

import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./src/models/User.js";
import Lead from "./src/models/Lead.js";
import Project from "./src/models/Project.js";
import Testimonial from "./src/models/Testimonial.js";
import Subscriber from "./src/models/Subscriber.js";

dotenv.config();

const verify = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB for verification.");

    const usersCount = await User.countDocuments();
    const leadsCount = await Lead.countDocuments();
    const projectsCount = await Project.countDocuments();
    const testimonialsCount = await Testimonial.countDocuments();
    const subscribersCount = await Subscriber.countDocuments();

    console.log("\n--- Database Verification Summary ---");
    console.log(`Users (Admins):   ${usersCount}`);
    console.log(`Leads (Inquiries): ${leadsCount}`);
    console.log(`Projects:          ${projectsCount}`);
    console.log(`Testimonials:      ${testimonialsCount}`);
    console.log(`Subscribers:       ${subscribersCount}`);
    console.log("------------------------------------\n");

    if (usersCount > 0) {
      const admins = await User.find();
      console.log("Admin Users:");
      admins.forEach(admin => console.log(` - Email: ${admin.email}`));
    }

    if (leadsCount > 0) {
      const sampleLead = await Lead.findOne().sort({ createdAt: -1 });
      console.log(`Latest Lead: Name: "${sampleLead.name}", Service: "${sampleLead.service}", Status: "${sampleLead.status}"`);
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error("Verification script failed:", err);
    process.exit(1);
  }
};

verify();

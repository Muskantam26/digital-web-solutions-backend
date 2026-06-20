import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";

dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Auto-seed admin user
    await seedAdmin();
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

const seedAdmin = async () => {
  try {
    const email = process.env.ADMIN_EMAIL;
    const adminExists = await User.findOne({ email });
    
    if (!adminExists) {
      const password = process.env.ADMIN_PASSWORD ;

      const adminUser = new User({
        email,
        password,
        role: "admin",
      });

      await adminUser.save();
      console.log(`Admin user "${email}" auto-seeded successfully!`);
      console.log(`Password: ${password} (change this in your .env file)`);
    } else {
      console.log(`Admin user "${email}" already exists. Seeding skipped.`);
    }
  } catch (error) {
    console.error(`Error seeding admin user: ${error.message}`);
  }
};

export default connectDB;

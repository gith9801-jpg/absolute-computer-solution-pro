const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
require('dotenv').config();

const makeAdmin = async () => {
  try {
    // Connect to MongoDB
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/absolute_computer';
    console.log('Connecting to MongoDB...');
    
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB');

    // Find the user
    const user = await User.findOne({ username: "fabrice" });
    
    if (!user) {
      console.log('❌ User "fabrice" not found!');
      process.exit(1);
    }

    console.log('Found user:');
    console.log('Username:', user.username);
    console.log('Current phone:', user.phoneNumber);
    console.log('Current role:', user.role);

    // Hash the password
    const newPassword = "0794784541";
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update user to admin with correct credentials
    user.username = "fabrice";
    user.phoneNumber = "0794784541";
    user.password = hashedPassword;
    user.role = "admin";
    user.isActive = true;
    
    await user.save();

    console.log('\n✅ User updated to ADMIN successfully!');
    console.log('=====================================');
    console.log('🔐 ADMIN LOGIN CREDENTIALS:');
    console.log('-------------------------------------');
    console.log('Username: fabrice');
    console.log('Phone: 0794784541');
    console.log('Password: 0794784541');
    console.log('Role: ADMIN');
    console.log('=====================================');
    
    // Verify the update
    const verifyUser = await User.findOne({ username: "fabrice" });
    console.log('\nVerification:');
    console.log('Username:', verifyUser.username);
    console.log('Phone:', verifyUser.phoneNumber);
    console.log('Role:', verifyUser.role);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

makeAdmin();
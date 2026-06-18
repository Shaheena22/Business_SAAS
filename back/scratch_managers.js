const mongoose = require('mongoose');
const User = require('./src/models/User');
const Company = require('./src/models/Company');

const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const createManagers = async () => {
  try {
    await mongoose.connect('mongodb+srv://shaheenaprojects_db_user:shaheena@bussinessoperations.b9b1976.mongodb.net/business_ops_hub?retryWrites=true&w=majority&appName=BussinessOperations');
    
    // Find the default company/tenant
    const company = await Company.findOne();
    if (!company) {
      console.log('No company found.');
      process.exit(1);
    }

    const tenantId = company._id;
    
    // Create Manager 1
    const m1Email = 'manager1@hub.com';
    const m1Pass = 'ManagerPass1!';
    let manager1 = await User.findOne({ email: m1Email });
    if (!manager1) {
      manager1 = await User.create({
        tenantId,
        name: 'First Manager',
        email: m1Email,
        password: m1Pass,
        role: 'Manager',
        isEmailVerified: true
      });
      console.log(`Created Manager 1: ${m1Email} / ${m1Pass}`);
    } else {
      manager1.password = m1Pass;
      await manager1.save();
      console.log(`Reset Manager 1: ${m1Email} / ${m1Pass}`);
    }

    // Create Manager 2
    const m2Email = 'manager2@hub.com';
    const m2Pass = 'ManagerPass2!';
    let manager2 = await User.findOne({ email: m2Email });
    if (!manager2) {
      manager2 = await User.create({
        tenantId,
        name: 'Second Manager',
        email: m2Email,
        password: m2Pass,
        role: 'Manager',
        isEmailVerified: true
      });
      console.log(`Created Manager 2: ${m2Email} / ${m2Pass}`);
    } else {
      manager2.password = m2Pass;
      await manager2.save();
      console.log(`Reset Manager 2: ${m2Email} / ${m2Pass}`);
    }

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

createManagers();

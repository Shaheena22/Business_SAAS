const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const { createOrder } = require('./src/controllers/orderController');
const User = require('./src/models/User');
const Company = require('./src/models/Company');
const Customer = require('./src/models/Customer');
const { Product } = require('./src/models/Product');

async function testCheckout() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected');

  const tenant = await Company.findOne();
  const manager = await User.findOne({ role: 'Manager', tenantId: tenant._id });
  const product = await Product.findOne({ tenantId: tenant._id, quantity: { $gt: 0 } });
  
  if (!manager || !product) {
    console.log('No manager or product found');
    process.exit(1);
  }

  const req = {
    tenantId: tenant._id,
    user: manager,
    headers: {},
    ip: '127.0.0.1',
    body: {
      customerId: 'anonymous',
      items: [
        { productId: product._id, quantity: 1 }
      ],
      discount: 0,
      paymentMethod: 'Cash',
      managerId: undefined
    }
  };

  const res = {
    status: (code) => ({
      json: (data) => {
        console.log(`Status: ${code}`, JSON.stringify(data, null, 2));
      }
    })
  };

  try {
    await createOrder(req, res);
  } catch (err) {
    console.log('Exception in test:', err.message);
  }
  
  process.exit(0);
}

testCheckout();

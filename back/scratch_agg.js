const mongoose = require('mongoose');
const Purchase = require('./src/models/Purchase');
require('dotenv').config({ path: './.env' });

async function run() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected.');
    
    const purchases = await Purchase.aggregate([
      { $unwind: '$items' },
      { $group: { _id: null, totalCost: { $sum: { $multiply: ['$items.costPrice', '$items.quantity'] } }, totalGST: { $sum: '$items.gstAmount' } } }
    ]);
    
    console.log('Aggregation result:', purchases);
    
    const allPurchases = await Purchase.find().lean();
    console.log('All Purchases:', JSON.stringify(allPurchases, null, 2));
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
}
run();

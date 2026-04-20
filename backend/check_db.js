const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/hiredin_company').then(async () => {
  const collections = Object.keys(mongoose.connection.collections);
  for (const name of collections) {
    const count = await mongoose.connection.collections[name].countDocuments();
    console.log(`${name}: ${count}`);
  }
  process.exit(0);
}).catch(console.error);

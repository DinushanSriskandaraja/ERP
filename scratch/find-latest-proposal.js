const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

let mongodbUri = 'mongodb://localhost:27017/tribetek_erp';
try {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    const match = content.match(/^MONGODB_URI\s*=\s*(.+)$/m);
    if (match) {
      mongodbUri = match[1].trim().replace(/['"]/g, '');
    }
  }
} catch (err) {}

async function run() {
  try {
    await mongoose.connect(mongodbUri);
    // Find latest proposal
    const db = mongoose.connection.db;
    const proposals = await db.collection('proposals').find().sort({ createdAt: -1 }).limit(1).toArray();
    if (proposals.length > 0) {
      console.log('Latest Proposal Details:');
      console.log('ID:', proposals[0]._id);
      console.log('Title:', proposals[0].title);
      console.log('Status:', proposals[0].status);
      console.log('Token:', proposals[0].token);
    } else {
      console.log('No proposals found.');
    }
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

run();

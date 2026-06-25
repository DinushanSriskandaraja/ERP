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
    const db = mongoose.connection.db;
    const proposals = await db.collection('proposals').find().sort({ createdAt: -1 }).limit(1).toArray();
    if (proposals.length > 0) {
      const id = proposals[0]._id;
      console.log('Resetting proposal:', proposals[0].title);
      await db.collection('proposals').updateOne(
        { _id: id },
        { 
          $set: { 
            status: 'shared', 
            signedAt: null, 
            signatureName: null, 
            signatureEmail: null, 
            signaturePhone: null, 
            signatureData: null 
          } 
        }
      );
      console.log('Proposal reset to "shared" status.');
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

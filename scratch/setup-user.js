const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const crypto = require('crypto');

// 1. Read env.local to find MONGODB_URI
let mongodbUri = 'mongodb://localhost:27017/tribetek_erp';
try {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    const match = content.match(/^MONGODB_URI\s*=\s*(.+)$/m);
    if (match) {
      mongodbUri = match[1].trim().replace(/['"]/g, '');
      console.log('Loaded MONGODB_URI from .env.local');
    }
  }
} catch (err) {
  console.warn('Could not read .env.local file, using default URI:', err.message);
}

// 2. Hash Password function
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

// 3. Define Schema matching Employee
const EmployeeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  role: { type: String, required: true },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  password: { type: String, required: false },
  permissions: {
    type: [String],
    default: ['dashboard', 'leads', 'clients', 'proposals', 'invoices', 'accounts', 'employees', 'projects'],
  },
  createdAt: { type: Date, default: Date.now },
});

const Employee = mongoose.models.Employee || mongoose.model('Employee', EmployeeSchema);

async function run() {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(mongodbUri);
    console.log('Connected!');

    const email = 'sridinu03@gmail.com';
    let employee = await Employee.findOne({ email });

    const passwordPlain = 'SridinuAdmin123!';
    const passwordHash = hashPassword(passwordPlain);

    if (employee) {
      console.log(`Found existing user with email ${email}`);
      employee.role = 'admin';
      employee.status = 'active';
      employee.permissions = ['dashboard', 'leads', 'clients', 'proposals', 'invoices', 'accounts', 'employees', 'projects'];
      
      // If no password set, set one
      if (!employee.password) {
        employee.password = passwordHash;
        console.log(`Updating password to default: ${passwordPlain}`);
      }
      
      await employee.save();
      console.log('User upgraded to admin and activated successfully.');
    } else {
      console.log(`User ${email} does not exist. Creating new admin user...`);
      employee = await Employee.create({
        name: 'Sridinu Admin',
        email: email,
        role: 'admin',
        status: 'active',
        password: passwordHash,
        permissions: ['dashboard', 'leads', 'clients', 'proposals', 'invoices', 'accounts', 'employees', 'projects'],
      });
      console.log(`Admin user created successfully!`);
      console.log(`Credentials:`);
      console.log(`Email: ${email}`);
      console.log(`Password: ${passwordPlain}`);
    }
  } catch (err) {
    console.error('Error executing script:', err);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from database.');
  }
}

run();

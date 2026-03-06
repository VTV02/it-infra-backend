// Seed script to populate the database with sample data
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Asset = require('./models/Asset');
const Incident = require('./models/Incident');
const Maintenance = require('./models/Maintenance');

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Asset.deleteMany({}),
      Incident.deleteMany({}),
      Maintenance.deleteMany({}),
    ]);

    // Create users
    const users = await User.create([
      { name: 'Võ Văn Trung', email: 'vovantrung@thagrico.vn', password: 'password123', role: 'admin', department: 'IT' },
      { name: 'Chau Li Ui', email: 'chauliui@thagrico.vn', password: 'password123', role: 'it_staff', department: 'IT' },
      { name: 'Phally Bunna', email: 'phallybunna@thagrico.vn', password: 'password123', role: 'it_staff', department: 'IT' },
      { name: 'Sosap Panha', email: 'sosappanha@thagrico.vn', password: 'password123', role: 'it_staff', department: 'IT' },
      { name: 'La Văn Lâm', email: 'lavanlam@thagrico.vn', password: 'password123', role: 'it_staff', department: 'IT' },
      { name: 'Nguyễn Trọng Triệu', email: 'nguyentrongtrieu@thagrico.vn', password: 'password123', role: 'it_staff', department: 'IT' },
    ]);

    // Create assets
    const assets = await Asset.create([
      { assetCode: 'RTR-001', name: 'Core Router 1', type: 'Router', location: 'Server Room A', status: 'Good', installedDate: new Date('2023-01-15') },
      { assetCode: 'SW-001', name: 'Main Switch', type: 'Switch', location: 'Server Room A', status: 'Good', installedDate: new Date('2023-03-20') },
      { assetCode: 'FW-001', name: 'Perimeter Firewall', type: 'Firewall', location: 'Server Room B', status: 'Warning', installedDate: new Date('2022-06-10') },
      { assetCode: 'UPS-001', name: 'UPS Unit 1', type: 'UPS', location: 'Server Room A', status: 'Good', installedDate: new Date('2023-05-01') },
      { assetCode: 'CAM-001', name: 'Lobby Camera', type: 'Camera', location: 'Main Entrance', status: 'Good', installedDate: new Date('2023-07-12') },
      { assetCode: 'RTR-002', name: 'Branch Router', type: 'Router', location: 'Floor 2', status: 'Broken', installedDate: new Date('2021-11-05') },
      { assetCode: 'SW-002', name: 'Floor 3 Switch', type: 'Switch', location: 'Floor 3', status: 'Warning', installedDate: new Date('2022-09-18') },
      { assetCode: 'CAM-002', name: 'Parking Camera', type: 'Camera', location: 'Parking Lot', status: 'Good', installedDate: new Date('2024-01-20') },
    ]);

    // Create incidents spread across several months
    const now = new Date();
    const incidents = [];
    const priorities = ['Low', 'Medium', 'High', 'Critical'];
    const statuses = ['New', 'In Progress', 'Resolved', 'Closed'];

    for (let i = 0; i < 25; i++) {
      const monthsAgo = Math.floor(Math.random() * 12);
      const createdAt = new Date(now.getFullYear(), now.getMonth() - monthsAgo, Math.floor(Math.random() * 28) + 1);
      const status = statuses[Math.floor(Math.random() * statuses.length)];

      incidents.push({
        asset: assets[Math.floor(Math.random() * assets.length)]._id,
        description: `Incident #${i + 1}: Sample issue requiring attention`,
        priority: priorities[Math.floor(Math.random() * priorities.length)],
        status,
        reportedBy: users[Math.floor(Math.random() * 5) + 1]._id,
        assignedTo: users[Math.floor(Math.random() * 5) + 1]._id,
        createdAt,
        resolvedAt: (status === 'Resolved' || status === 'Closed') ? new Date(createdAt.getTime() + 86400000 * 2) : undefined,
      });
    }
    await Incident.insertMany(incidents);

    // Create maintenance records
    await Maintenance.create([
      { asset: assets[0]._id, content: 'Firmware upgrade to v4.2', performedBy: users[1]._id, date: new Date('2024-06-15') },
      { asset: assets[2]._id, content: 'Rule set review and update', performedBy: users[1]._id, date: new Date('2024-07-20') },
      { asset: assets[4]._id, content: 'Lens cleaning and angle adjustment', performedBy: users[1]._id, date: new Date('2024-08-10') },
      { asset: assets[3]._id, content: 'Battery health check', performedBy: users[1]._id, date: new Date('2024-09-05') },
    ]);

    console.log('Database seeded successfully!');
    console.log('\nTài khoản:');
    console.log('  vovantrung@thagrico.vn        / password123  (Admin)');
    console.log('  chauliui@thagrico.vn          / password123  (IT Staff)');
    console.log('  phallybunna@thagrico.vn       / password123  (IT Staff)');
    console.log('  sosappanha@thagrico.vn        / password123  (IT Staff)');
    console.log('  lavanlam@thagrico.vn          / password123  (IT Staff)');
    console.log('  nguyentrongtrieu@thagrico.vn  / password123  (IT Staff)');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDB();

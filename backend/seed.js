require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const doctors = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'Cardiology',
    consultationFee: 500,
    isAvailable: true
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Dermatology',
    consultationFee: 400,
    isAvailable: true
  },
  {
    name: 'Dr. Rohan Kulkarni',
    specialization: 'Orthopedics',
    consultationFee: 600,
    isAvailable: false
  },
  {
    name: 'Dr. Sneha Patel',
    specialization: 'Pediatrics',
    consultationFee: 350,
    isAvailable: true
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding');

    await Doctor.deleteMany({});
    const insertedDoctors = await Doctor.insertMany(doctors);
    console.log(`Seeded ${insertedDoctors.length} doctors (including 1 unavailable)`);

    const doctorEmail = 'doctor@medislot.com';
    const existingDoctorUser = await User.findOne({ email: doctorEmail });
    if (!existingDoctorUser) {
      const hashedPassword = await bcrypt.hash('Doctor@123', 10);
      await User.create({
        name: 'Dr. Aarav Mehta',
        email: doctorEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'doctor'
      });
      console.log('Seeded doctor account: doctor@medislot.com / Doctor@123');
    } else {
      console.log('Doctor account already exists: doctor@medislot.com');
    }

    await mongoose.disconnect();
    console.log('Seeding complete');
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
}

seed();


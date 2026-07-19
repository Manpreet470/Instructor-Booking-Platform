const bcrypt = require('bcryptjs');

const User = require('../models/User');
const InstructorProfile = require('../models/InstructorProfile');
const Availability = require('../models/Availability');
const Booking = require('../models/Booking');
const Review = require('../models/Review');

const instructorNames = [
  { name: 'Aarav Mehta', category: 'Music' },
  { name: 'John Smith', category: 'Music' },
  { name: 'Priya Kapoor', category: 'Fitness' },
  { name: 'Sarah Johnson', category: 'Fitness' },
  { name: 'Rahul Verma', category: 'Languages' },
  { name: 'Alex Brown', category: 'Languages' },
  { name: 'Ananya Gupta', category: 'Coding' },
  { name: 'Neha Sharma', category: 'Dance' },
  { name: 'Kavita Joshi', category: 'Yoga' },
  { name: 'Rohan Singh', category: 'Photography' },
  { name: 'Emily Davis', category: 'Art' },
  { name: 'Vikram Patel', category: 'Coding' }
];

const studentNames = [
  'Amit Kumar', 'Sneha Reddy', 'Raj Malhotra', 'Pooja Desai', 'Aditya Singh',
  'Riya Sen', 'Karan Johar', 'Sunita Sharma', 'Vikash Yadav', 'Simran Kaur',
  'Liam Neeson', 'Olivia Bennett', 'Noah Clarke', 'Emma Watson', 'James Anderson',
  'Ava Martinez', 'William Taylor', 'Sophia Thomas', 'Benjamin White', 'Isabella Hall',
  'Aryan Bose', 'Nidhi Patel', 'Tarun Gupta', 'Meera Iyer', 'Rishabh Chawla',
  'Deepika Nair', 'Siddharth Rao', 'Anjali Menon', 'Mohit Agarwal', 'Tanvi Jain'
];

const comments = [
  'Excellent instructor.', 'Very patient and knowledgeable.', 'Great for beginners.',
  'Helped me improve quickly.', 'Would definitely recommend.', 'Professional and friendly.',
  'Amazing teaching style.', 'Worth every rupee.', 'Clear explanations.', 'Well structured lessons.'
];

const generateSlots = (instructorId) => {
  const slots = [];
  const today = new Date();
  for (let i = 0; i < 15; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + Math.floor(Math.random() * 30));
    
    const startHour = Math.floor(Math.random() * (18 - 8) + 8); // 8 AM to 6 PM
    const endHour = startHour + 1;
    
    slots.push({
      instructorId,
      date: date.toISOString().split('T')[0],
      startTime: `${startHour.toString().padStart(2, '0')}:00`,
      endTime: `${endHour.toString().padStart(2, '0')}:00`,
      status: 'available'
    });
  }
  return slots;
};

const getServicesForCategory = (category) => {
  const map = {
    'Music': [
      { name: 'Acoustic Guitar', price: 500, duration: 60 },
      { name: 'Piano', price: 700, duration: 60 },
      { name: 'Music Theory', price: 400, duration: 45 }
    ],
    'Fitness': [
      { name: 'Pilates', price: 600, duration: 60 },
      { name: 'Weight Training', price: 800, duration: 90 }
    ],
    'Languages': [
      { name: 'Spoken English', price: 400, duration: 60 },
      { name: 'IELTS Prep', price: 800, duration: 90 },
      { name: 'French', price: 600, duration: 60 },
      { name: 'German', price: 600, duration: 60 }
    ],
    'Coding': [
      { name: 'Java Programming', price: 1000, duration: 90 },
      { name: 'Python Basics', price: 800, duration: 60 },
      { name: 'Web Development', price: 1200, duration: 90 }
    ],
    'Dance': [
      { name: 'Hip Hop', price: 500, duration: 60 },
      { name: 'Contemporary', price: 600, duration: 60 },
      { name: 'Bharatanatyam', price: 700, duration: 90 }
    ],
    'Yoga': [
      { name: 'Hatha Yoga', price: 500, duration: 60 },
      { name: 'Vinyasa Flow', price: 600, duration: 60 }
    ],
    'Photography': [
      { name: 'Portrait Photography', price: 800, duration: 90 },
      { name: 'Photo Editing (Lightroom)', price: 600, duration: 60 }
    ],
    'Art': [
      { name: 'Sketching', price: 400, duration: 60 },
      { name: 'Watercolor', price: 500, duration: 60 },
      { name: 'Digital Art', price: 800, duration: 90 }
    ]
  };
  
  const services = map[category] || [{ name: 'General Session', price: 500, duration: 60 }];
  return services.slice(0, Math.floor(Math.random() * 3) + 2);
};

const getLanguages = () => {
  const langs = ['English', 'Hindi', 'Spanish', 'French', 'German', 'Tamil', 'Telugu'];
  const shuffled = langs.sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.floor(Math.random() * 2) + 2);
};

const seedDatabase = async () => {
  console.log('Checking if seeding is necessary...');
  const userCount = await User.countDocuments();
  if (userCount > 0) {
    console.log(`Database already has ${userCount} users. Skipping seed.`);
    return;
  }

  console.log('Database is empty. Seeding data...');

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('password123', salt);

  console.log('Inserting students...');
  const studentUsers = [];
  for (const name of studentNames) {
    const email = name.toLowerCase().replace(' ', '.') + '@gmail.com';
    studentUsers.push({
      name,
      email,
      password: hashedPassword,
      role: 'student'
    });
  }
  const students = await User.insertMany(studentUsers);

  console.log('Inserting instructors...');
  const instructors = [];
  const instructorProfiles = [];
  
  for (const item of instructorNames) {
    const email = item.name.toLowerCase().replace(' ', '.') + '@gmail.com';
    const user = await User.create({
      name: item.name,
      email,
      password: hashedPassword,
      role: 'instructor'
    });
    instructors.push(user);
    
    const services = getServicesForCategory(item.category);
    instructorProfiles.push({
      userId: user._id,
      bio: `Professional ${item.category} instructor passionate about teaching.`,
      experience: Math.floor(Math.random() * (15 - 2 + 1) + 2),
      languages: getLanguages(),
      services,
      rating: (Math.random() * (5.0 - 3.8) + 3.8).toFixed(1),
      mode: ['Online', 'Offline', 'Both'][Math.floor(Math.random() * 3)]
    });
  }
  const profiles = await InstructorProfile.insertMany(instructorProfiles);

  console.log('Inserting availability slots...');
  let allSlots = [];
  for (const instructor of instructors) {
    const slots = generateSlots(instructor._id);
    allSlots = allSlots.concat(slots);
  }
  const savedSlots = await Availability.insertMany(allSlots);

  console.log('Inserting bookings...');
  const bookings = [];
  const slotsToBook = savedSlots.sort(() => 0.5 - Math.random()).slice(0, 40);
  const statuses = ['confirmed', 'completed', 'cancelled'];
  
  for (const slot of slotsToBook) {
    const student = students[Math.floor(Math.random() * students.length)];
    const profile = profiles.find(p => p.userId.toString() === slot.instructorId.toString());
    const service = profile.services[Math.floor(Math.random() * profile.services.length)].name;
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    
    bookings.push({
      studentId: student._id,
      instructorId: slot.instructorId,
      availabilityId: slot._id,
      service,
      status
    });
    
    await Availability.findByIdAndUpdate(slot._id, { status: 'booked' });
  }
  const savedBookings = await Booking.insertMany(bookings);

  console.log('Inserting reviews...');
  const bookingsForReviews = savedBookings.sort(() => 0.5 - Math.random()).slice(0, 25);
  const reviews = [];
  
  for (const booking of bookingsForReviews) {
    reviews.push({
      bookingId: booking._id,
      studentId: booking.studentId,
      instructorId: booking.instructorId,
      rating: Math.floor(Math.random() * 3) + 3,
      comment: comments[Math.floor(Math.random() * comments.length)]
    });
  }
  await Review.insertMany(reviews);

  console.log('Data generation successful!');
};

module.exports = { seedDatabase };

// Run: node backend/seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const User     = require('./models/User');
const Course   = require('./models/Course');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await User.deleteMany({});
  await Course.deleteMany({});

  // Create admin/instructor
  const instructor = await User.create({
    name: 'Admin Instructor',
    email: 'admin@learnpath.com',
    password: 'password123',
    role: 'instructor',
  });
  console.log('Created instructor:', instructor.email);

  // Seed courses
  const courses = [
    { emoji:'💻', tag:'Tech',        title:'Full-Stack Web Development',  description:'Learn HTML, CSS, JavaScript, React, and Node.js from scratch.',              price:1499, isFree:false, bgColor:'#E6F1FB', duration:'42h', rating:4.8 },
    { emoji:'🐍', tag:'Programming', title:'Python for Beginners',         description:'Master Python fundamentals with hands-on projects.',                          price:0,    isFree:true,  bgColor:'#EAF3DE', duration:'20h', rating:4.9 },
    { emoji:'🎨', tag:'Design',      title:'UI/UX Design Fundamentals',    description:'Learn Figma, user research, wireframing and prototyping.',                   price:999,  isFree:false, bgColor:'#FBEAF0', duration:'28h', rating:4.7 },
    { emoji:'📊', tag:'Data',        title:'Data Science with Python',     description:'Pandas, NumPy, Matplotlib and machine learning basics.',                     price:1999, isFree:false, bgColor:'#FAEEDA', duration:'36h', rating:4.6 },
    { emoji:'🤖', tag:'AI/ML',       title:'Machine Learning Basics',      description:'Linear regression, neural networks, and model evaluation.',                  price:2499, isFree:false, bgColor:'#EEEDFE', duration:'32h', rating:4.8 },
    { emoji:'📱', tag:'Mobile',      title:'React Native for Beginners',   description:'Build cross-platform mobile apps for iOS and Android.',                      price:0,    isFree:true,  bgColor:'#E1F5EE', duration:'24h', rating:4.5 },
  ];

  for (const c of courses) {
    const course = await Course.create({
      ...c,
      instructor: instructor._id,
      lessons: [
        { title: 'Introduction & Setup',    duration: '10m', order: 1 },
        { title: 'Core Concepts',           duration: '18m', order: 2 },
        { title: 'Hands-on Practice',       duration: '25m', order: 3 },
        { title: 'Building a Project',      duration: '30m', order: 4 },
        { title: 'Advanced Topics',         duration: '22m', order: 5 },
        { title: 'Final Assessment',        duration: '15m', order: 6 },
      ],
    });
    console.log('Created course:', course.title);
  }

  console.log('\n✅ Database seeded successfully!');
  console.log('   Admin login → admin@learnpath.com / password123');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });

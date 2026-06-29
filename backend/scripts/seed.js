require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    await Course.deleteMany({});
    await Enrollment.deleteMany({});
    console.log('Cleared existing data');

    const lecturer = new User({
      name: 'Dr. John Smith',
      email: 'smith@university.edu',
      password: 'test123',
      role: 'lecturer',
      employeeId: 'L001'
    });
    await lecturer.save();
    console.log(`Created lecturer: ${lecturer.email}`);

    const students = [];
    for (let i = 1; i <= 10; i++) {
      const student = new User({
        name: `Student ${i}`,
        email: `student${i}@university.edu`,
        password: 'test123',
        role: 'student',
        studentId: `S2024${String(i).padStart(3, '0')}`
      });
      await student.save();
      students.push(student);
      console.log(`Created student: ${student.email}`);
    }

    const course = new Course({
      code: 'CSC301',
      title: 'Database Systems',
      lecturerId: lecturer._id,
      description: 'Introduction to database design and SQL',
      schedule: {
        day: 'Monday/Wednesday',
        startTime: '10:00 AM',
        endTime: '11:30 AM'
      },
      location: {
        name: 'Room 401, Engineering Building',
        lat: 6.5244,
        lon: 3.3792,
        radius: 50
      },
      semester: 'Spring 2026',
      academicYear: '2025/2026'
    });
    await course.save();
    console.log(`Created course: ${course.code}`);

    for (const student of students) {
      const enrollment = new Enrollment({
        studentId: student._id,
        courseId: course._id,
        status: 'active'
      });
      await enrollment.save();
    }
    console.log(`Enrolled ${students.length} students`);

    console.log('\n✅ Seed data created successfully!');
    console.log('\n📋 Test Credentials:');
    console.log(`Lecturer: smith@university.edu / test123`);
    console.log(`Students: student1@university.edu to student10@university.edu / test123`);
    console.log(`Student IDs: S2024001 to S2024010 / test123`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedData();

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Room = require('../models/Room');
const Guest = require('../models/Guest');
const Booking = require('../models/Booking');
const { Expense, Maintenance, HRM } = require('../models/Operations');

const connectDB = require('../config/database');

const seed = async () => {
  await connectDB();
  console.log('🌱 Seeding database...');

  // Clear all
  await Promise.all([
    User.deleteMany(),
    Room.deleteMany(),
    Guest.deleteMany(),
    Booking.deleteMany(),
    Expense.deleteMany(),
    Maintenance.deleteMany(),
    HRM.deleteMany(),
  ]);
  console.log('🗑️  Cleared existing data');

  /* ── USERS ── */
  const hashedAdmin = await bcrypt.hash('admin123', 12);
  const hashedRec   = await bcrypt.hash('staff123', 12);

  const users = await User.insertMany([
    { name: 'Admin',  email: 'admin@nestguesthouses.com', password: hashedAdmin, role: 'admin',         shift: 'any',   phone: '0331-3999777' },
    { name: 'Taiyab', email: 'taiyab@nestguesthouses.com',password: hashedRec,   role: 'receptionist',  shift: 'day',   phone: '0300-0000001' },
    { name: 'Anas',   email: 'anas@nestguesthouses.com',  password: hashedRec,   role: 'receptionist',  shift: 'night', phone: '0300-0000002' },
  ]);
  console.log(`✅ ${users.length} users created`);

  /* ── ROOMS ── */
  const roomsData = [
    // Floor 1 (101–104)
    { roomNumber:'101', type:'Classic Single',       floor:'1', capacity:1, pricePerNight:2500, status:'occupied',   amenities:['WiFi','AC','TV'],                   isSuite:false },
    { roomNumber:'102', type:'Classic Double/Twin',  floor:'1', capacity:2, pricePerNight:3500, status:'available',  amenities:['WiFi','AC','TV','Attached Bath'],    isSuite:false },
    { roomNumber:'103', type:'Business Single',      floor:'1', capacity:1, pricePerNight:3500, status:'cleaning',   amenities:['WiFi','AC','TV','Work Desk'],        isSuite:false },
    { roomNumber:'104', type:'Business Double/Twin', floor:'1', capacity:2, pricePerNight:4500, status:'available',  amenities:['WiFi','AC','TV','Work Desk','Sofa'], isSuite:false },
    // Floor 2 (202–207)
    { roomNumber:'202', type:'Classic Single',       floor:'2', capacity:1, pricePerNight:2500, status:'available',  amenities:['WiFi','AC','TV'],                   isSuite:false },
    { roomNumber:'203', type:'Classic Double/Twin',  floor:'2', capacity:2, pricePerNight:3500, status:'occupied',   amenities:['WiFi','AC','TV','Attached Bath'],    isSuite:false },
    { roomNumber:'204', type:'Business Single',      floor:'2', capacity:1, pricePerNight:3500, status:'available',  amenities:['WiFi','AC','TV','Work Desk'],        isSuite:false },
    { roomNumber:'205', type:'Business Double/Twin', floor:'2', capacity:2, pricePerNight:4500, status:'available',  amenities:['WiFi','AC','TV','Work Desk','Sofa'], isSuite:false },
    { roomNumber:'206', type:'Business Double/Twin', floor:'2', capacity:6, pricePerNight:9000, status:'available',  amenities:['WiFi','AC','TV','Kitchen','3 Rooms'], isSuite:true },
    { roomNumber:'207', type:'Business Double/Twin', floor:'2', capacity:6, pricePerNight:9000, status:'occupied',   amenities:['WiFi','AC','TV','Kitchen','3 Rooms'], isSuite:true },
    // Floor 3 (301–308)
    { roomNumber:'301', type:'Classic Single',       floor:'3', capacity:1, pricePerNight:2500, status:'available',  amenities:['WiFi','AC','TV'],                   isSuite:false },
    { roomNumber:'302', type:'Classic Double/Twin',  floor:'3', capacity:2, pricePerNight:3500, status:'available',  amenities:['WiFi','AC','TV','Attached Bath'],    isSuite:false },
    { roomNumber:'303', type:'Business Double/Twin', floor:'3', capacity:6, pricePerNight:9000, status:'occupied',   amenities:['WiFi','AC','TV','Kitchen','3 Rooms'], isSuite:true },
    { roomNumber:'304', type:'Business Double/Twin', floor:'3', capacity:6, pricePerNight:9000, status:'available',  amenities:['WiFi','AC','TV','Kitchen','3 Rooms'], isSuite:true },
    { roomNumber:'305', type:'Classic Single',       floor:'3', capacity:1, pricePerNight:2500, status:'available',  amenities:['WiFi','AC','TV'],                   isSuite:false },
    { roomNumber:'306', type:'Business Single',      floor:'3', capacity:1, pricePerNight:3500, status:'cleaning',   amenities:['WiFi','AC','TV','Work Desk'],        isSuite:false },
    { roomNumber:'307', type:'Business Double/Twin', floor:'3', capacity:6, pricePerNight:9000, status:'available',  amenities:['WiFi','AC','TV','Kitchen','3 Rooms'], isSuite:true },
    { roomNumber:'308', type:'Business Double/Twin', floor:'3', capacity:6, pricePerNight:9000, status:'occupied',   amenities:['WiFi','AC','TV','Kitchen','3 Rooms'], isSuite:true },
  ];

  const rooms = await Room.insertMany(roomsData);
  console.log(`✅ ${rooms.length} rooms created`);

  /* ── GUESTS ── */
  const guestsData = [
    { name:'Ahmed Raza',    phone:'0300-1234567', cnic:'42201-1234567-1', address:'Gulshan-e-Iqbal, Karachi',  city:'Karachi',   totalVisits:3, totalSpent:21000 },
    { name:'Sara Qureshi',  phone:'0321-9876543', cnic:'42301-7654321-2', address:'DHA Phase 5, Karachi',      city:'Karachi',   totalVisits:1, totalSpent:9000  },
    { name:'Usman Tariq',   phone:'0333-5556666', cnic:'35202-9871234-3', address:'F-10, Islamabad',           city:'Islamabad', totalVisits:2, totalSpent:18000 },
    { name:'Fatima Malik',  phone:'0345-1112233', cnic:'42401-3334455-4', address:'Clifton Block 9, Karachi',  city:'Karachi',   totalVisits:4, totalSpent:36000 },
    { name:'Bilal Hussain', phone:'0311-7778899', cnic:'42501-6667788-5', address:'Johar Town, Lahore',        city:'Lahore',    totalVisits:1, totalSpent:4500  },
    { name:'Zainab Ali',    phone:'0333-4445566', cnic:'42601-0001112-6', address:'North Nazimabad, Karachi',  city:'Karachi',   totalVisits:2, totalSpent:13500 },
  ];
  const guests = await Guest.insertMany(guestsData);
  console.log(`✅ ${guests.length} guests created`);

  /* ── BOOKINGS ── */
  const today = new Date();
  const d = (offset) => new Date(today.getTime() + offset * 86400000);

  const bookingsData = [
    { guest:guests[0]._id, room:rooms[0]._id, checkIn:d(-2), checkOut:d(2),  roomRate:2500, status:'active',     paidAmount:5000, paymentMethod:'Cash',          nights:4, roomCharges:10000, totalAmount:10000, balance:5000,  paymentStatus:'partial' },
    { guest:guests[1]._id, room:rooms[9]._id, checkIn:d(-1), checkOut:d(3),  roomRate:9000, status:'active',     paidAmount:36000,paymentMethod:'Bank Transfer',  nights:4, roomCharges:36000, totalAmount:36000, balance:0,     paymentStatus:'paid' },
    { guest:guests[2]._id, room:rooms[5]._id, checkIn:d(-3), checkOut:d(0),  roomRate:3500, status:'active',     paidAmount:7000, paymentMethod:'JazzCash',       nights:3, roomCharges:10500, totalAmount:10500, balance:3500,  paymentStatus:'partial' },
    { guest:guests[3]._id, room:rooms[12]._id,checkIn:d(-5), checkOut:d(-1), roomRate:9000, status:'completed',  paidAmount:36000,paymentMethod:'Cash',           nights:4, roomCharges:36000, totalAmount:36000, balance:0,     paymentStatus:'paid' },
    { guest:guests[4]._id, room:rooms[3]._id, checkIn:d(-7), checkOut:d(-3), roomRate:4500, status:'completed',  paidAmount:18000,paymentMethod:'Cash',           nights:4, roomCharges:18000, totalAmount:18000, balance:0,     paymentStatus:'paid' },
    { guest:guests[5]._id, room:rooms[17]._id,checkIn:d(-1), checkOut:d(4),  roomRate:9000, status:'active',     paidAmount:27000,paymentMethod:'Cash',           nights:5, roomCharges:45000, totalAmount:45000, balance:18000, paymentStatus:'partial' },
  ];

  // Insert without triggering pre-save (direct insert for seed)
  const bookings = await Booking.collection.insertMany(bookingsData.map((b, i) => ({
    ...b,
    bookingNumber: `BK-${String(i+1).padStart(4,'0')}`,
    extraCharges: [],
    totalExtras: 0,
    discount: 0,
    createdBy: users[1]._id,
    createdAt: new Date(),
    updatedAt: new Date(),
  })));
  console.log(`✅ ${bookings.insertedCount} bookings created`);

  /* ── EXPENSES ── */
  const expData = [
    { category:'guest',   subcategory:'Drinks (Water)', amount:850,  date:d(-1), notes:'24 bottles for guests',        addedBy:users[1]._id },
    { category:'guest',   subcategory:'Food',           amount:2200, date:d(-1), notes:'Breakfast for Room 207 guests', addedBy:users[1]._id },
    { category:'guest',   subcategory:'Laundry',        amount:650,  date:d(-2), notes:'Room 101 laundry service',      addedBy:users[2]._id },
    { category:'general', subcategory:'WiFi Fees',      amount:3500, date:d(-5), notes:'Monthly internet bill',         addedBy:users[0]._id },
    { category:'general', subcategory:'Cleaning Material',amount:1200,date:d(-4),notes:'Detergents, mops, cleaning supplies', addedBy:users[0]._id },
    { category:'general', subcategory:'Customer Refreshments',amount:980,date:d(-1),notes:'Tea/Coffee for lobby',     addedBy:users[1]._id },
    { category:'general', subcategory:'Marketing Expense',amount:5000,date:d(-8),notes:'Social media promotions',     addedBy:users[0]._id },
    { category:'general', subcategory:'Soap & Tissue',  amount:720,  date:d(-6), notes:'Monthly restock all floors',   addedBy:users[0]._id },
  ];
  const expenses = await Expense.insertMany(expData);
  console.log(`✅ ${expenses.length} expenses created`);

  /* ── MAINTENANCE ── */
  const maintData = [
    { type:'AC Repair',       description:'AC not cooling in Room 207',           cost:4500, vendor:'Cool Tech Services',  status:'completed', date:d(-10), addedBy:users[0]._id },
    { type:'Electrician',     description:'Wiring issue in 2nd floor corridor',   cost:2800, vendor:'Ali Electricals',     status:'pending',   date:d(-2),  addedBy:users[0]._id },
    { type:'Plumber',         description:'Tap leaking in Room 103 bathroom',     cost:1500, vendor:'Ahmed Plumbing',      status:'completed', date:d(-8),  addedBy:users[1]._id },
    { type:'Camera Repair',   description:'CCTV camera 3 (entrance) not working', cost:3200, vendor:'Security Pro',        status:'completed', date:d(-15), addedBy:users[0]._id },
    { type:'New Purchase',    description:'LED lights for rooms 301-308',         cost:8600, vendor:'Pak Electronics',     status:'completed', date:d(-20), addedBy:users[0]._id },
    { type:'Lift Maintenance',description:'Monthly elevator servicing',           cost:6000, vendor:'Otis Elevator Co.',   status:'pending',   date:d(-3),  addedBy:users[0]._id },
  ];
  const maintenance = await Maintenance.insertMany(maintData);
  console.log(`✅ ${maintenance.length} maintenance records created`);

  /* ── HRM ── */
  const hrmData = [
    { category:'Staff Salary', name:'Taiyab (Day Receptionist)',  amount:45000, month:'April 2025', date:d(-15), addedBy:users[0]._id },
    { category:'Staff Salary', name:'Anas (Night Receptionist)',  amount:40000, month:'April 2025', date:d(-15), addedBy:users[0]._id },
    { category:'Staff Salary', name:'Housekeeping Staff (2)',     amount:50000, month:'April 2025', date:d(-15), addedBy:users[0]._id },
    { category:'Rent',         name:'Building Rent — Gulshan B-144', amount:150000, month:'April 2025', date:d(-20), notes:'Annual contract', addedBy:users[0]._id },
    { category:'Utility Bills',name:'KESC Electric Bill',         amount:28500, month:'April 2025', date:d(-10), addedBy:users[0]._id },
    { category:'Utility Bills',name:'SSGC Gas Bill',              amount:4200,  month:'April 2025', date:d(-10), addedBy:users[0]._id },
    { category:'Utility Bills',name:'Water Bill (KWSB)',          amount:2800,  month:'April 2025', date:d(-10), addedBy:users[0]._id },
    { category:'Grocery Bill', name:'Monthly Kitchen & Pantry',  amount:18000, month:'April 2025', date:d(-12), addedBy:users[0]._id },
  ];
  const hrm = await HRM.insertMany(hrmData);
  console.log(`✅ ${hrm.length} HRM records created`);

  console.log('\n🎉 Database seeded successfully!\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🔐 Login Credentials:');
  console.log('   Admin:       admin@nestguesthouses.com  / admin123');
  console.log('   Receptionist (Day):   taiyab@nestguesthouses.com / staff123');
  console.log('   Receptionist (Night): anas@nestguesthouses.com   / staff123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });

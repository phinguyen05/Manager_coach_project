const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { sequelize, Bus, Route, Schedule, User, Booking } = require('./models');
const busRoutes = require('./routes/busRoutes');
const routeRoutes = require('./routes/routeRoutes');
const scheduleRoutes = require('./routes/scheduleRoutes');
const customerRoutes = require('./routes/customerRoutes');
const bookingRoutes = require('./routes/bookingRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/buses', busRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin/bookings', bookingRoutes);

// Base route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Cine Bus API' });
});

// Serve frontend static files
app.use(express.static(path.resolve(__dirname, '../../frontend/build')));

app.get('/customer/*', (req, res) => {
  res.sendFile(
    path.resolve(__dirname, '../../frontend/build', 'index.html')
  );
});

// Seed Data helper
async function seedDatabase() {
  const busCount = await Bus.count();
  const routeCount = await Route.count();
  const userCount = await User.count();

  if (busCount === 0 && routeCount === 0) {
    console.log('Seeding initial data...');

    // Seed Buses
    const b1 = await Bus.create({
      bus_number: 'CB-101',
      capacity: 40,
      model: 'Sleeper Coach'
    });

    const b2 = await Bus.create({
      bus_number: 'CB-102',
      capacity: 45,
      model: 'Seater Coach'
    });

    const b3 = await Bus.create({
      bus_number: 'CB-103',
      capacity: 30,
      model: 'Limousine Coach'
    });

    // Seed Routes
    const r1 = await Route.create({
      origin: 'Ha Noi',
      destination: 'Hai Phong',
      distance_km: 120.0,
      duration_minutes: 120,
      price: 150000.0
    });

    const r2 = await Route.create({
      origin: 'Da Nang',
      destination: 'Hue',
      distance_km: 100.0,
      duration_minutes: 150,
      price: 120000.0
    });

    const r3 = await Route.create({
      origin: 'Ho Chi Minh City',
      destination: 'Da Lat',
      distance_km: 310.0,
      duration_minutes: 360,
      price: 300000.0
    });

    // Seed Schedules
    await Schedule.create({
      bus_id: b1.id,
      route_id: r3.id,
      departure_time: new Date(Date.now() + 24 * 60 * 60 * 1000),
      arrival_time: new Date(Date.now() + 30 * 60 * 60 * 1000),
      available_seats: b1.capacity,
      price: r3.price
    });

    await Schedule.create({
      bus_id: b2.id,
      route_id: r1.id,
      departure_time: new Date(Date.now() + 12 * 60 * 60 * 1000),
      arrival_time: new Date(Date.now() + 14 * 60 * 60 * 1000),
      available_seats: b2.capacity,
      price: r1.price
    });

    console.log('Database seeded successfully.');
  }

  // Seed default admin
  if (userCount === 0) {
    await User.create({
      username: 'admin',
      email: 'admin@cinebus.com',
      password: 'password',
      role: 'admin'
    });

    console.log('Default admin user created.');
  }
}

// Database Sync & Start Server
sequelize
  .sync({ force: false })
  .then(async () => {
    console.log('Database synchronized.');

    await seedDatabase();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to sync database:', err);
  });
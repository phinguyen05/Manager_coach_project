const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Schedule, Bus, Route, Booking } = require('../models');

// GET all schedules
router.get('/', async (req, res) => {
  try {
    const schedules = await Schedule.findAll({
      include: [
        { model: Bus, attributes: ['bus_number', 'capacity', 'model'] },
        { model: Route, attributes: ['origin', 'destination', 'price', 'duration_minutes'] }
      ],
      order: [['departure_time', 'ASC']]
    });

    // For each schedule, let's also find if any bookings exist
    const schedulesList = await Promise.all(schedules.map(async (s) => {
      const data = s.toJSON();
      const bookingCount = await Booking.count({ where: { schedule_id: s.id } });
      data.booking_count = bookingCount;
      return data;
    }));

    res.json(schedulesList);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create schedule (Trip)
router.post('/', async (req, res) => {
  try {
    const { bus_id, route_id, departure_time, price } = req.body;

    // Basic Validations
    if (!bus_id) return res.status(400).json({ error: 'Please select a Bus' });
    if (!route_id) return res.status(400).json({ error: 'Please select a Route' });
    if (!departure_time) return res.status(400).json({ error: 'Please select departure date and time' });
    if (!price || isNaN(price) || parseFloat(price) < 0) {
      return res.status(400).json({ error: 'Ticket price must be a positive number' });
    }

    const bus = await Bus.findByPk(bus_id);
    const route = await Route.findByPk(route_id);

    if (!bus) return res.status(404).json({ error: 'Selected Bus not found' });
    if (!route) return res.status(404).json({ error: 'Selected Route not found' });

    const selectedDeparture = new Date(departure_time);
    
    // CRITICAL business rule: 4-hour window validation
    const fourHoursBefore = new Date(selectedDeparture.getTime() - 4 * 60 * 60 * 1000);
    const fourHoursAfter = new Date(selectedDeparture.getTime() + 4 * 60 * 60 * 1000);

    const conflict = await Schedule.findOne({
      where: {
        bus_id,
        departure_time: {
          [Op.between]: [fourHoursBefore, fourHoursAfter]
        }
      },
      include: [{ model: Bus, attributes: ['bus_number'] }]
    });

    if (conflict) {
      const depDate = new Date(conflict.departure_time);
      const conflictTime = depDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false });
      const conflictDate = depDate.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
      return res.status(400).json({
        error: `Xe [${conflict.Bus.bus_number}] đã có chuyến lúc [${conflictTime}] ngày [${conflictDate}], vui lòng chọn xe khác.`
      });
    }

    // Auto calculate arrival time based on route duration
    const duration = route.duration_minutes || 120; // default to 2 hours if not set
    const selectedArrival = new Date(selectedDeparture.getTime() + duration * 60 * 1000);

    const newSchedule = await Schedule.create({
      bus_id: parseInt(bus_id),
      route_id: parseInt(route_id),
      departure_time: selectedDeparture,
      arrival_time: selectedArrival,
      available_seats: bus.capacity,
      price: parseFloat(price) // we use raw custom prices or route pricing, let's keep track
    });

    res.status(201).json(newSchedule);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT update schedule (Trip)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { bus_id, route_id, departure_time, price } = req.body;

    const schedule = await Schedule.findByPk(id);
    if (!schedule) return res.status(404).json({ error: 'Trip not found' });

    // Basic Validations
    if (!bus_id) return res.status(400).json({ error: 'Please select a Bus' });
    if (!route_id) return res.status(400).json({ error: 'Please select a Route' });
    if (!departure_time) return res.status(400).json({ error: 'Please select departure date and time' });
    if (!price || isNaN(price) || parseFloat(price) < 0) {
      return res.status(400).json({ error: 'Ticket price must be a positive number' });
    }

    const bus = await Bus.findByPk(bus_id);
    const route = await Route.findByPk(route_id);

    if (!bus) return res.status(404).json({ error: 'Selected Bus not found' });
    if (!route) return res.status(404).json({ error: 'Selected Route not found' });

    const selectedDeparture = new Date(departure_time);

    // CRITICAL business rule: 4-hour window validation (excluding this specific schedule)
    const fourHoursBefore = new Date(selectedDeparture.getTime() - 4 * 60 * 60 * 1000);
    const fourHoursAfter = new Date(selectedDeparture.getTime() + 4 * 60 * 60 * 1000);

    const conflict = await Schedule.findOne({
      where: {
        bus_id,
        departure_time: {
          [Op.between]: [fourHoursBefore, fourHoursAfter]
        },
        id: { [Op.ne]: id }
      },
      include: [{ model: Bus, attributes: ['bus_number'] }]
    });

    if (conflict) {
      const depDate = new Date(conflict.departure_time);
      const conflictTime = depDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false });
      const conflictDate = depDate.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
      return res.status(400).json({
        error: `Xe [${conflict.Bus.bus_number}] đã có chuyến lúc [${conflictTime}] ngày [${conflictDate}], vui lòng chọn xe khác.`
      });
    }

    const bookingCount = await Booking.count({ where: { schedule_id: id } });
    if (bookingCount > 0 && bus_id !== schedule.bus_id) {
      return res.status(400).json({ error: 'Cannot change the bus for this trip because bookings already exist.' });
    }

    const duration = route.duration_minutes || 120;
    const selectedArrival = new Date(selectedDeparture.getTime() + duration * 60 * 1000);

    // Adjust available seats if capacity changed and no bookings exist
    let availableSeats = schedule.available_seats;
    if (bookingCount === 0) {
      availableSeats = bus.capacity;
    }

    schedule.bus_id = parseInt(bus_id);
    schedule.route_id = parseInt(route_id);
    schedule.departure_time = selectedDeparture;
    schedule.arrival_time = selectedArrival;
    schedule.available_seats = availableSeats;

    await schedule.save();
    res.json(schedule);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE schedule (Trip)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const schedule = await Schedule.findByPk(id, { include: [Bus] });
    if (!schedule) return res.status(404).json({ error: 'Trip not found' });

    // CRITICAL business rule: check if bookings exist before deletion
    const bookingCount = await Booking.count({ where: { schedule_id: id } });
    const capacity = schedule.Bus ? schedule.Bus.capacity : 0;
    
    if (bookingCount > 0 || schedule.available_seats < capacity) {
      return res.status(400).json({ 
        error: 'Cannot delete trip because active bookings have been placed for this departure.' 
      });
    }

    await schedule.destroy();
    res.json({ message: 'Trip deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

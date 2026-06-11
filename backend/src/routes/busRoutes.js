const express = require('express');
const router = express.Router();
const { Bus, Schedule } = require('../models');

// GET all buses
router.get('/', async (req, res) => {
  try {
    const buses = await Bus.findAll({
      order: [['created_at', 'DESC']]
    });
    res.json(buses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create bus
router.post('/', async (req, res) => {
  try {
    const { bus_number, capacity, model } = req.body;
    
    // Server-side validation
    if (!bus_number || bus_number.trim() === '') {
      return res.status(400).json({ error: 'Bus number is required' });
    }
    if (!capacity || isNaN(capacity) || parseInt(capacity) <= 0) {
      return res.status(400).json({ error: 'Capacity must be a positive integer' });
    }

    // Check if bus number already exists
    const existingBus = await Bus.findOne({ where: { bus_number } });
    if (existingBus) {
      return res.status(400).json({ error: 'Bus number already exists' });
    }

    const newBus = await Bus.create({
      bus_number,
      capacity: parseInt(capacity),
      model: model || 'Standard'
    });
    res.status(201).json(newBus);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT update bus
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { bus_number, capacity, model } = req.body;

    const bus = await Bus.findByPk(id);
    if (!bus) {
      return res.status(404).json({ error: 'Bus not found' });
    }

    // Server-side validation
    if (!bus_number || bus_number.trim() === '') {
      return res.status(400).json({ error: 'Bus number is required' });
    }
    if (!capacity || isNaN(capacity) || parseInt(capacity) <= 0) {
      return res.status(400).json({ error: 'Capacity must be a positive integer' });
    }

    // Check if new bus number is already taken by another bus
    if (bus_number !== bus.bus_number) {
      const existingBus = await Bus.findOne({ where: { bus_number } });
      if (existingBus) {
        return res.status(400).json({ error: 'Bus number already exists' });
      }
    }

    bus.bus_number = bus_number;
    bus.capacity = parseInt(capacity);
    bus.model = model || 'Standard';

    await bus.save();
    res.json(bus);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE bus
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const bus = await Bus.findByPk(id);
    if (!bus) {
      return res.status(404).json({ error: 'Bus not found' });
    }

    await bus.destroy();
    res.json({ message: 'Bus deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

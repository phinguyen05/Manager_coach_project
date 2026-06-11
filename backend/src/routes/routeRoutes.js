const express = require('express');
const router = express.Router();
const { Route, Schedule } = require('../models');

// GET all routes with scheduled trips count
router.get('/', async (req, res) => {
  try {
    const routes = await Route.findAll({
      include: [{
        model: Schedule,
        attributes: ['id']
      }],
      order: [['created_at', 'DESC']]
    });

    const routeList = routes.map(r => {
      const data = r.toJSON();
      data.trip_count = r.Schedules ? r.Schedules.length : 0;
      delete data.Schedules;
      return data;
    });

    res.json(routeList);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create route
router.post('/', async (req, res) => {
  try {
    const { origin, destination, distance_km, duration_minutes, price } = req.body;

    // Validation
    if (!origin || origin.trim() === '') {
      return res.status(400).json({ error: 'Origin (Departure Place) is required' });
    }
    if (!destination || destination.trim() === '') {
      return res.status(400).json({ error: 'Destination (Arrival Place) is required' });
    }
    if (origin.trim().toLowerCase() === destination.trim().toLowerCase()) {
      return res.status(400).json({ error: 'Origin and Destination must be different' });
    }
    if (!price || isNaN(price) || parseFloat(price) < 0) {
      return res.status(400).json({ error: 'Price must be a positive number' });
    }

    const newRoute = await Route.create({
      origin,
      destination,
      distance_km: distance_km ? parseFloat(distance_km) : null,
      duration_minutes: duration_minutes ? parseInt(duration_minutes) : null,
      price: parseFloat(price)
    });

    const routeWithCount = newRoute.toJSON();
    routeWithCount.trip_count = 0;

    res.status(201).json(routeWithCount);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT update route
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { origin, destination, distance_km, duration_minutes, price } = req.body;

    const route = await Route.findByPk(id, {
      include: [{ model: Schedule, attributes: ['id'] }]
    });

    if (!route) {
      return res.status(404).json({ error: 'Route not found' });
    }

    // Validation
    if (!origin || origin.trim() === '') {
      return res.status(400).json({ error: 'Origin (Departure Place) is required' });
    }
    if (!destination || destination.trim() === '') {
      return res.status(400).json({ error: 'Destination (Arrival Place) is required' });
    }
    if (origin.trim().toLowerCase() === destination.trim().toLowerCase()) {
      return res.status(400).json({ error: 'Origin and Destination must be different' });
    }
    if (!price || isNaN(price) || parseFloat(price) < 0) {
      return res.status(400).json({ error: 'Price must be a positive number' });
    }

    route.origin = origin;
    route.destination = destination;
    route.distance_km = distance_km ? parseFloat(distance_km) : null;
    route.duration_minutes = duration_minutes ? parseInt(duration_minutes) : null;
    route.price = parseFloat(price);

    await route.save();

    const routeWithCount = route.toJSON();
    routeWithCount.trip_count = route.Schedules ? route.Schedules.length : 0;
    delete routeWithCount.Schedules;

    res.json(routeWithCount);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE route
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const route = await Route.findByPk(id);
    if (!route) {
      return res.status(404).json({ error: 'Route not found' });
    }

    await route.destroy();
    res.json({ message: 'Route deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

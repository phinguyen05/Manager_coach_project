import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { 
  Bus as BusIcon, 
  MapPin, 
  Plus, 
  Edit2, 
  Trash2, 
  Info, 
  AlertCircle, 
  X, 
  Clock, 
  Navigation, 
  DollarSign, 
  Calendar,
  LayoutDashboard,
  ClipboardList
} from 'lucide-react';

// Import customer booking flow pages
import SearchPage from './pages/customer/SearchPage';
import SeatSelectionPage from './pages/customer/SeatSelectionPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import ConfirmationPage from './pages/customer/ConfirmationPage';
import LookupPage from './pages/customer/LookupPage';

const API_BASE_URL = 'http://localhost:5000/api';

// Customer Side Navigation Bar Component
function CustomerHeader() {
  const location = useLocation();
  const path = location.pathname;

  return (
    <nav className="customer-navbar">
      <div className="customer-navbar-brand">
        <BusIcon size={24} />
        <span>Cine Bus</span>
      </div>
      <div className="customer-navbar-links">
        <Link to="/" className={`nav-link ${path === '/' ? 'active' : ''}`}>Trang chủ</Link>
        <Link to="/booking/lookup" className={`nav-link ${path.startsWith('/booking/lookup') ? 'active' : ''}`}>Tra cứu vé</Link>
        <Link to="/admin" className="nav-link admin-entry-btn">Admin Dashboard</Link>
      </div>
    </nav>
  );
}

// Layout to wrap customer pages with common navbar
function CustomerLayout({ children }) {
  return (
    <div className="customer-layout-wrapper">
      <CustomerHeader />
      <div className="customer-content-area">
        {children}
      </div>
    </div>
  );
}

// Main App Component with router
export default function App() {
  const [flashMessages, setFlashMessages] = useState([]);

  const addFlash = (text, type = 'success') => {
    const id = Date.now();
    setFlashMessages(prev => [...prev, { id, text, type }]);
    setTimeout(() => {
      setFlashMessages(prev => prev.filter(msg => msg.id !== id));
    }, 4000);
  };

  const removeFlash = (id) => {
    setFlashMessages(prev => prev.filter(msg => msg.id !== id));
  };

  return (
    <BrowserRouter>
      {/* Flash Notifications */}
      <div className="flash-container">
        {flashMessages.map(msg => (
          <div key={msg.id} className={`flash-message ${msg.type}`}>
            {msg.type === 'success' ? <Info size={18} /> : <AlertCircle size={18} />}
            <span>{msg.text}</span>
            <button style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', marginLeft: 'auto' }} onClick={() => removeFlash(msg.id)}>
              <X size={16} />
            </button>
          </div>
        ))}
      </div>

      <Routes>
        {/* Customer Booking Flow Routes (with Header Navbar) */}
        <Route path="/" element={<CustomerLayout><SearchPage addFlash={addFlash} /></CustomerLayout>} />
        <Route path="/booking/select-seat/:trip_id" element={<CustomerLayout><SeatSelectionPage addFlash={addFlash} /></CustomerLayout>} />
        <Route path="/booking/checkout" element={<CustomerLayout><CheckoutPage addFlash={addFlash} /></CustomerLayout>} />
        <Route path="/booking/confirmation/:booking_id" element={<CustomerLayout><ConfirmationPage addFlash={addFlash} /></CustomerLayout>} />
        <Route path="/booking/lookup" element={<CustomerLayout><LookupPage addFlash={addFlash} /></CustomerLayout>} />

        {/* Admin Dashboard Routes */}
        <Route path="/admin/*" element={<AdminLayout addFlash={addFlash} />} />
      </Routes>
    </BrowserRouter>
  );
}

// Side Navigation Component
function Sidebar() {
  const location = useLocation();
  const path = location.pathname;

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <BusIcon size={28} />
        <span>Cine Bus</span>
      </div>
      <ul className="sidebar-menu">
        <li>
          <Link to="/admin" className={`menu-item ${path === '/admin' || path === '/admin/' ? 'active' : ''}`}>
            <LayoutDashboard size={18} />
            Dashboard
          </Link>
        </li>
        <li>
          <Link to="/admin/bookings" className={`menu-item ${path.startsWith('/admin/bookings') ? 'active' : ''}`}>
            <ClipboardList size={18} />
            Ticket Bookings
          </Link>
        </li>
        <li>
          <Link to="/admin/trips" className={`menu-item ${path.startsWith('/admin/trips') ? 'active' : ''}`}>
            <Calendar size={18} />
            Manage Trips
          </Link>
        </li>
        <li>
          <Link to="/admin/buses" className={`menu-item ${path.startsWith('/admin/buses') ? 'active' : ''}`}>
            <BusIcon size={18} />
            Manage Buses
          </Link>
        </li>
        <li>
          <Link to="/admin/routes" className={`menu-item ${path.startsWith('/admin/routes') ? 'active' : ''}`}>
            <MapPin size={18} />
            Manage Routes
          </Link>
        </li>
      </ul>
    </div>
  );
}

// Automatically Managed Admin Breadcrumbs
function AdminBreadcrumbs() {
  const location = useLocation();
  const path = location.pathname;

  const getBreadcrumbs = () => {
    const parts = path.split('/').filter(p => p);
    const list = [{ label: 'Home', path: '/admin' }];

    if (parts.length <= 1) {
      return list; // Home only
    }

    if (parts[1] === 'bookings') {
      list.push({ label: 'Ticket Bookings', path: '/admin/bookings' });
    } else if (parts[1] === 'buses') {
      list.push({ label: 'Manage Buses', path: '/admin/buses' });
    } else if (parts[1] === 'routes') {
      list.push({ label: 'Manage Routes', path: '/admin/routes' });
    } else if (parts[1] === 'trips') {
      list.push({ label: 'Manage Trips', path: '/admin/trips' });
    }
    return list;
  };

  const crumbs = getBreadcrumbs();

  return (
    <div className="breadcrumbs" style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.25rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
      {crumbs.map((c, idx) => (
        <React.Fragment key={idx}>
          {idx > 0 && <span style={{ color: '#cbd5e1' }}>{' > '}</span>}
          {idx === crumbs.length - 1 ? (
            <span style={{ fontWeight: 600, color: '#0f172a' }}>{c.label}</span>
          ) : (
            <Link to={c.path} style={{ color: '#0284c7', textDecoration: 'none' }}>{c.label}</Link>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

// Admin Layout Shell
function AdminLayout({ addFlash }) {
  const [stats, setStats] = useState({ buses: 0, routes: 0, trips: 0 });

  const fetchStats = async () => {
    try {
      const resBuses = await fetch(`${API_BASE_URL}/buses`);
      const resRoutes = await fetch(`${API_BASE_URL}/routes`);
      if (resBuses.ok && resRoutes.ok) {
        const buses = await resBuses.json();
        const routes = await resRoutes.json();
        const totalTrips = routes.reduce((sum, r) => sum + r.trip_count, 0);
        setStats({
          buses: buses.length,
          routes: routes.length,
          trips: totalTrips
        });
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  useEffect(() => {
    fetchStats();
    // Refresh stats periodically
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <div className="top-bar">
          <h1>Cine Bus Administration Dashboard</h1>
          <div className="user-badge">Administrator</div>
        </div>
        <div className="content-body">
          <AdminBreadcrumbs />
          <Routes>
            <Route path="/" element={<DashboardView stats={stats} />} />
            <Route path="/bookings" element={<BookingsView addFlash={addFlash} />} />
            <Route path="/buses" element={<BusesView addFlash={addFlash} triggerStatsUpdate={fetchStats} />} />
            <Route path="/routes" element={<RoutesView addFlash={addFlash} triggerStatsUpdate={fetchStats} />} />
            <Route path="/trips" element={<SchedulesView addFlash={addFlash} triggerStatsUpdate={fetchStats} />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

// 1. DASHBOARD VIEW (STATISTICS)
function DashboardView({ stats }) {
  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Welcome, Administrator</h2>
          <p>Quick overview of the Cine Bus transit network system.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-info">
            <h4>Total Fleet (Buses)</h4>
            <p>{stats.buses}</p>
          </div>
          <div className="stat-icon" style={{ backgroundColor: '#e0f2fe', color: '#0284c7' }}>
            <BusIcon size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <h4>Total Routes</h4>
            <p>{stats.routes}</p>
          </div>
          <div className="stat-icon" style={{ backgroundColor: '#fef3c7', color: '#d97706' }}>
            <MapPin size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <h4>Scheduled Trips</h4>
            <p>{stats.trips}</p>
          </div>
          <div className="stat-icon" style={{ backgroundColor: '#d1fae5', color: '#059669' }}>
            <Calendar size={24} />
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: '2rem', marginTop: '1rem' }}>
        <h3 style={{ marginBottom: '1rem', color: '#0f172a' }}>System Instructions</h3>
        <p style={{ color: '#475569', marginBottom: '1rem' }}>
          This administrative panel allows you to configure transit infrastructure parameters including coaches, vehicles, pricing, distances, and active pathways.
        </p>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/admin/buses" className="btn btn-primary">
            <BusIcon size={16} /> Manage Buses
          </Link>
          <Link to="/admin/routes" className="btn btn-secondary">
            <MapPin size={16} /> Manage Routes
          </Link>
        </div>
      </div>
    </div>
  );
}

// 2. BUSES CRUD VIEW
function BusesView({ addFlash, triggerStatsUpdate }) {
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentBus, setCurrentBus] = useState(null); // null = add, object = edit
  const [busNumber, setBusNumber] = useState('');
  const [capacity, setCapacity] = useState('');
  const [model, setModel] = useState('Standard');
  
  // Delete confirmation state
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Errors validation state
  const [errors, setErrors] = useState({});

  const fetchBuses = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/buses`);
      if (res.ok) {
        const data = await res.json();
        setBuses(data);
      } else {
        addFlash('Failed to load buses from backend.', 'error');
      }
    } catch (err) {
      addFlash('Server connection error. Please verify the backend is running.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBuses();
  }, []);

  const openAddModal = () => {
    setCurrentBus(null);
    setBusNumber('');
    setCapacity('');
    setModel('Standard');
    setErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (bus) => {
    setCurrentBus(bus);
    setBusNumber(bus.bus_number);
    setCapacity(bus.capacity);
    setModel(bus.model || 'Standard');
    setErrors({});
    setIsModalOpen(true);
  };

  const validateForm = () => {
    const errs = {};
    if (!busNumber.trim()) {
      errs.busNumber = 'Bus Number is required';
    } else if (!/^[A-Z0-9-]+$/i.test(busNumber.trim())) {
      errs.busNumber = 'Invalid Bus Number format (Use letters, numbers, hyphens)';
    }

    if (!capacity) {
      errs.capacity = 'Capacity is required';
    } else {
      const parsed = parseInt(capacity);
      if (isNaN(parsed) || parsed <= 0) {
        errs.capacity = 'Capacity must be a positive number';
      } else if (parsed > 100) {
        errs.capacity = 'Maximum bus capacity is 100 seats';
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      bus_number: busNumber.trim().toUpperCase(),
      capacity: parseInt(capacity),
      model: model.trim()
    };

    try {
      let url = `${API_BASE_URL}/buses`;
      let method = 'POST';

      if (currentBus) {
        url = `${API_BASE_URL}/buses/${currentBus.id}`;
        method = 'PUT';
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok) {
        addFlash(
          currentBus 
            ? `Bus "${payload.bus_number}" updated successfully!` 
            : `Bus "${payload.bus_number}" added successfully!`, 
          'success'
        );
        setIsModalOpen(false);
        fetchBuses();
        triggerStatsUpdate();
      } else {
        addFlash(data.error || 'Validation error occurred.', 'error');
      }
    } catch (err) {
      addFlash('Failed to save bus. Connect error.', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/buses/${id}`, { method: 'DELETE' });
      if (res.ok) {
        addFlash('Bus deleted successfully.', 'success');
        setDeleteConfirmId(null);
        fetchBuses();
        triggerStatsUpdate();
      } else {
        const data = await res.json();
        addFlash(data.error || 'Failed to delete bus.', 'error');
      }
    } catch (err) {
      addFlash('Failed to delete bus. Connect error.', 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Fleet Management</h2>
          <p>Register, adjust, and inspect vehicles in your regional service database.</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={18} /> Add New Bus
        </button>
      </div>

      <div className="card">
        {loading ? (
          <div className="empty-state">Loading vehicles...</div>
        ) : buses.length === 0 ? (
          <div className="empty-state">
            <BusIcon className="empty-state-icon" size={48} />
            <h3>No buses registered yet</h3>
            <p style={{ marginTop: '0.5rem', color: '#64748b' }}>Get started by inserting your first regional bus coach.</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Bus Number</th>
                <th>Category / Model</th>
                <th>Total Seats</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {buses.map(bus => (
                <tr key={bus.id}>
                  <td>
                    <span style={{ fontWeight: 600, fontFamily: 'monospace', fontSize: '1rem' }}>
                      {bus.bus_number}
                    </span>
                  </td>
                  <td>{bus.model || 'Standard'}</td>
                  <td>
                    <span className="badge badge-info">{bus.capacity} seats</span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEditModal(bus)}>
                        <Edit2 size={14} /> Edit
                      </button>
                      <button 
                        className="btn btn-danger btn-sm" 
                        onClick={() => setDeleteConfirmId(bus.id)}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{currentBus ? 'Edit Bus' : 'Add New Bus'}</h3>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Bus Number</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="e.g. CB-204" 
                    value={busNumber} 
                    onChange={e => setBusNumber(e.target.value)} 
                    maxLength={30}
                  />
                  {errors.busNumber && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.busNumber}</p>}
                </div>

                <div className="form-group">
                  <label>Capacity (Total Seats)</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    placeholder="e.g. 40" 
                    value={capacity} 
                    onChange={e => setCapacity(e.target.value)} 
                    min={1} 
                    max={100}
                  />
                  {errors.capacity && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.capacity}</p>}
                </div>

                <div className="form-group">
                  <label>Model / Category</label>
                  <select 
                    className="form-control" 
                    value={model} 
                    onChange={e => setModel(e.target.value)}
                  >
                    <option value="Standard">Standard Seater</option>
                    <option value="Sleeper Coach">Sleeper Coach</option>
                    <option value="Limousine Coach">Limousine Coach</option>
                    <option value="Premium Double-Decker">Premium Double-Decker</option>
                  </select>
                </div>

                <div className="form-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Save Changes</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deleteConfirmId && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '400px' }}>
            <div className="modal-header" style={{ borderBottom: 'none' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ef4444' }}>
                <AlertCircle /> Confirm Delete
              </h3>
            </div>
            <div className="modal-body" style={{ paddingTop: 0 }}>
              <p>Are you sure you want to permanently remove this vehicle? This action cannot be undone and may cancel related upcoming scheduled trips.</p>
              <div className="form-actions" style={{ marginTop: '1.5rem' }}>
                <button className="btn btn-secondary" onClick={() => setDeleteConfirmId(null)}>Cancel</button>
                <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirmId)}>Yes, Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 3. ROUTES CRUD VIEW
function RoutesView({ addFlash, triggerStatsUpdate }) {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentRoute, setCurrentRoute] = useState(null); // null = add, object = edit
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [distanceKm, setDistanceKm] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('');
  const [price, setPrice] = useState('');

  // Delete confirmation state
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Validation errors
  const [errors, setErrors] = useState({});

  const fetchRoutes = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/routes`);
      if (res.ok) {
        const data = await res.json();
        setRoutes(data);
      } else {
        addFlash('Failed to load routes from backend.', 'error');
      }
    } catch (err) {
      addFlash('Server connection error. Please verify the backend is running.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoutes();
  }, []);

  const openAddModal = () => {
    setCurrentRoute(null);
    setOrigin('');
    setDestination('');
    setDistanceKm('');
    setDurationMinutes('');
    setPrice('');
    setErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (route) => {
    setCurrentRoute(route);
    setOrigin(route.origin);
    setDestination(route.destination);
    setDistanceKm(route.distance_km || '');
    setDurationMinutes(route.duration_minutes || '');
    setPrice(route.price);
    setErrors({});
    setIsModalOpen(true);
  };

  const validateForm = () => {
    const errs = {};
    if (!origin.trim()) {
      errs.origin = 'Departure Place (Origin) is required';
    }
    if (!destination.trim()) {
      errs.destination = 'Arrival Place (Destination) is required';
    }
    if (origin.trim() && destination.trim() && origin.trim().toLowerCase() === destination.trim().toLowerCase()) {
      errs.destination = 'Departure and arrival destinations must be distinct locations';
    }
    
    if (!price || parseFloat(price) < 0) {
      errs.price = 'Ticket price must be a valid positive number';
    }

    if (distanceKm && parseFloat(distanceKm) <= 0) {
      errs.distanceKm = 'Distance must be a positive number';
    }

    if (durationMinutes && parseInt(durationMinutes) <= 0) {
      errs.durationMinutes = 'Duration must be a positive integer';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      origin: origin.trim(),
      destination: destination.trim(),
      distance_km: distanceKm ? parseFloat(distanceKm) : null,
      duration_minutes: durationMinutes ? parseInt(durationMinutes) : null,
      price: parseFloat(price)
    };

    try {
      let url = `${API_BASE_URL}/routes`;
      let method = 'POST';

      if (currentRoute) {
        url = `${API_BASE_URL}/routes/${currentRoute.id}`;
        method = 'PUT';
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok) {
        addFlash(
          currentRoute 
            ? `Route "${payload.origin} → ${payload.destination}" updated successfully!` 
            : `Route "${payload.origin} → ${payload.destination}" created successfully!`, 
          'success'
        );
        setIsModalOpen(false);
        fetchRoutes();
        triggerStatsUpdate();
      } else {
        addFlash(data.error || 'Validation error occurred.', 'error');
      }
    } catch (err) {
      addFlash('Failed to save route. Connection error.', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/routes/${id}`, { method: 'DELETE' });
      if (res.ok) {
        addFlash('Route deleted successfully.', 'success');
        setDeleteConfirmId(null);
        fetchRoutes();
        triggerStatsUpdate();
      } else {
        const data = await res.json();
        addFlash(data.error || 'Failed to delete route.', 'error');
      }
    } catch (err) {
      addFlash('Failed to delete route. Connection error.', 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Route Infrastructure</h2>
          <p>Configure city links, baseline pricing metrics, and estimated transit durations.</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={18} /> Add New Route
        </button>
      </div>

      <div className="card">
        {loading ? (
          <div className="empty-state">Loading infrastructure routes...</div>
        ) : routes.length === 0 ? (
          <div className="empty-state">
            <Navigation className="empty-state-icon" size={48} />
            <h3>No routes registered yet</h3>
            <p style={{ marginTop: '0.5rem', color: '#64748b' }}>Establish service routes to connect cities and plan schedules.</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Departure → Arrival</th>
                <th>Distance (KM)</th>
                <th>Estimated Duration</th>
                <th>Base Fare</th>
                <th>Scheduled Trips</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {routes.map(route => (
                <tr key={route.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                      <span style={{ color: '#0f172a' }}>{route.origin}</span>
                      <span style={{ color: '#94a3b8' }}>&rarr;</span>
                      <span style={{ color: '#0369a1' }}>{route.destination}</span>
                    </div>
                  </td>
                  <td>{route.distance_km ? `${parseFloat(route.distance_km).toFixed(1)} km` : '—'}</td>
                  <td>
                    {route.duration_minutes ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Clock size={14} style={{ color: '#64748b' }} />
                        {Math.floor(route.duration_minutes / 60)}h {route.duration_minutes % 60}m
                      </span>
                    ) : '—'}
                  </td>
                  <td>
                    <span style={{ fontWeight: 600, color: '#059669' }}>
                      {parseFloat(route.price).toLocaleString('vi-VN')} VND
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${route.trip_count > 0 ? 'badge-success' : 'badge-info'}`}>
                      {route.trip_count} active {route.trip_count === 1 ? 'trip' : 'trips'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEditModal(route)}>
                        <Edit2 size={14} /> Edit
                      </button>
                      <button 
                        className="btn btn-danger btn-sm" 
                        onClick={() => setDeleteConfirmId(route.id)}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{currentRoute ? 'Edit Route' : 'Add New Route'}</h3>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label>Departure City (Origin)</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="e.g. Ha Noi" 
                      value={origin} 
                      onChange={e => setOrigin(e.target.value)} 
                    />
                    {errors.origin && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.origin}</p>}
                  </div>

                  <div className="form-group">
                    <label>Arrival City (Destination)</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="e.g. Da Nang" 
                      value={destination} 
                      onChange={e => setDestination(e.target.value)} 
                    />
                    {errors.destination && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.destination}</p>}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Distance (km)</label>
                    <input 
                      type="number" 
                      step="0.1" 
                      className="form-control" 
                      placeholder="e.g. 120" 
                      value={distanceKm} 
                      onChange={e => setDistanceKm(e.target.value)} 
                    />
                    {errors.distanceKm && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.distanceKm}</p>}
                  </div>

                  <div className="form-group">
                    <label>Duration (minutes)</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      placeholder="e.g. 150" 
                      value={durationMinutes} 
                      onChange={e => setDurationMinutes(e.target.value)} 
                    />
                    {errors.durationMinutes && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.durationMinutes}</p>}
                  </div>
                </div>

                <div className="form-group">
                  <label>Base Ticket Price (VND)</label>
                  <div style={{ position: 'relative' }}>
                    <input 
                      type="number" 
                      className="form-control" 
                      placeholder="e.g. 150000" 
                      value={price} 
                      onChange={e => setPrice(e.target.value)} 
                    />
                  </div>
                  {errors.price && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.price}</p>}
                </div>

                <div className="form-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Save Changes</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deleteConfirmId && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '400px' }}>
            <div className="modal-header" style={{ borderBottom: 'none' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ef4444' }}>
                <AlertCircle /> Confirm Delete
              </h3>
            </div>
            <div className="modal-body" style={{ paddingTop: 0 }}>
              <p>Are you sure you want to permanently delete this route? This will delete all scheduled trips and reservations currently assigned to this route pathway.</p>
              <div className="form-actions" style={{ marginTop: '1.5rem' }}>
                <button className="btn btn-secondary" onClick={() => setDeleteConfirmId(null)}>Cancel</button>
                <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirmId)}>Yes, Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 4. SCHEDULES / TRIPS CRUD VIEW
export function SchedulesView({ addFlash, triggerStatsUpdate }) {
  const [schedules, setSchedules] = useState([]);
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal and state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentTrip, setCurrentTrip] = useState(null); // null = add, object = edit
  const [routeId, setRouteId] = useState('');
  const [busId, setBusId] = useState('');
  const [tripDate, setTripDate] = useState('');
  const [tripTime, setTripTime] = useState('');
  const [price, setPrice] = useState('');

  // Delete confirmation
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [errors, setErrors] = useState({});

  const fetchData = async () => {
    try {
      const resSchedules = await fetch(`${API_BASE_URL}/schedules`);
      const resBuses = await fetch(`${API_BASE_URL}/buses`);
      const resRoutes = await fetch(`${API_BASE_URL}/routes`);

      if (resSchedules.ok && resBuses.ok && resRoutes.ok) {
        setSchedules(await resSchedules.json());
        setBuses(await resBuses.json());
        setRoutes(await resRoutes.json());
      } else {
        addFlash('Failed to synchronize data grids from backend.', 'error');
      }
    } catch (err) {
      addFlash('Server connection error. Please verify database availability.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    setCurrentTrip(null);
    setRouteId(routes.length > 0 ? routes[0].id : '');
    setBusId(buses.length > 0 ? buses[0].id : '');
    setTripDate('');
    setTripTime('');
    setPrice(routes.length > 0 ? routes[0].price : '');
    setErrors({});
    setIsModalOpen(true);
  };

  const handleRouteSelection = (id) => {
    setRouteId(id);
    const selectedRoute = routes.find(r => r.id === parseInt(id));
    if (selectedRoute) {
      setPrice(selectedRoute.price);
    }
  };

  const openEditModal = (trip) => {
    setCurrentTrip(trip);
    setRouteId(trip.route_id);
    setBusId(trip.bus_id);
    
    const depDate = new Date(trip.departure_time);
    const dateStr = depDate.toISOString().split('T')[0];
    const timeStr = depDate.toTimeString().split(' ')[0].substring(0, 5); // HH:MM
    
    setTripDate(dateStr);
    setTripTime(timeStr);
    setPrice(trip.price || (trip.Route ? trip.Route.price : ''));
    setErrors({});
    setIsModalOpen(true);
  };

  const validateForm = () => {
    const errs = {};
    if (!routeId) errs.routeId = 'Please select a transit route pathway';
    if (!busId) errs.busId = 'Please select a bus coach';
    if (!tripDate) errs.tripDate = 'Please select the departure date';
    if (!tripTime) errs.tripTime = 'Please specify departure clock timing';
    if (!price || parseFloat(price) < 0) errs.price = 'Please specify positive booking price';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    // Combine date and time
    const departure_time = new Date(`${tripDate}T${tripTime}:00`);

    const payload = {
      bus_id: parseInt(busId),
      route_id: parseInt(routeId),
      departure_time: departure_time.toISOString(),
      price: parseFloat(price)
    };

    try {
      let url = `${API_BASE_URL}/schedules`;
      let method = 'POST';

      if (currentTrip) {
        url = `${API_BASE_URL}/schedules/${currentTrip.id}`;
        method = 'PUT';
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok) {
        addFlash(
          currentTrip 
            ? 'Trip parameters adjusted successfully!' 
            : 'New trip scheduled successfully!', 
          'success'
        );
        setIsModalOpen(false);
        fetchData();
        triggerStatsUpdate();
      } else {
        addFlash(data.error || 'Conflict error occurred.', 'error');
      }
    } catch (err) {
      addFlash('Failed to save trip. Connection error.', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/schedules/${id}`, { method: 'DELETE' });
      if (res.ok) {
        addFlash('Trip deleted successfully.', 'success');
        setDeleteConfirmId(null);
        fetchData();
        triggerStatsUpdate();
      } else {
        const data = await res.json();
        addFlash(data.error || 'Failed to remove scheduled trip.', 'error');
      }
    } catch (err) {
      addFlash('Failed to save trip. Connection error.', 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Trip Scheduling Management</h2>
          <p>Deploy coaches along active pathways and configure regional timetables.</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal} disabled={buses.length === 0 || routes.length === 0}>
          <Plus size={18} /> Schedule New Trip
        </button>
      </div>

      <div className="card">
        {loading ? (
          <div className="empty-state">Loading timetables...</div>
        ) : schedules.length === 0 ? (
          <div className="empty-state">
            <Calendar className="empty-state-icon" size={48} />
            <h3>No trips scheduled yet</h3>
            <p style={{ marginTop: '0.5rem', color: '#64748b' }}>
              {buses.length === 0 || routes.length === 0 
                ? 'Please register buses and routes first before scheduling trips.' 
                : 'Get started by deploying a coach onto one of your active pathways.'}
            </p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Route Pathway</th>
                <th>Bus Coach</th>
                <th>Departure Date & Time</th>
                <th>Ticket Price</th>
                <th>Available Seats</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {schedules.map(trip => {
                const depDate = new Date(trip.departure_time);
                const formattedDate = depDate.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
                const formattedTime = depDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false });
                const capacity = trip.Bus ? trip.Bus.capacity : 0;
                const isDeletable = (trip.booking_count || 0) === 0 && trip.available_seats === capacity;

                return (
                  <tr key={trip.id}>
                    <td>
                      {trip.Route ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                          <span>{trip.Route.origin}</span>
                          <span style={{ color: '#94a3b8' }}>&rarr;</span>
                          <span style={{ color: '#0369a1' }}>{trip.Route.destination}</span>
                        </div>
                      ) : '—'}
                    </td>
                    <td>
                      {trip.Bus ? (
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 600, fontFamily: 'monospace' }}>{trip.Bus.bus_number}</span>
                          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{trip.Bus.model}</span>
                        </div>
                      ) : '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 500, color: '#0f172a' }}>{formattedDate}</span>
                        <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Clock size={12} /> {formattedTime}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontWeight: 600, color: '#059669' }}>
                        {parseFloat(trip.price || (trip.Route ? trip.Route.price : 0)).toLocaleString('vi-VN')} VND
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${trip.available_seats > 10 ? 'badge-success' : 'badge-info'}`}>
                        {trip.available_seats} / {capacity} seats
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEditModal(trip)}>
                          <Edit2 size={14} /> Edit
                        </button>
                        <button 
                          className="btn btn-danger btn-sm" 
                          onClick={() => setDeleteConfirmId(trip.id)}
                          disabled={!isDeletable}
                          title={!isDeletable ? "Cannot delete scheduled trip because active ticket bookings exist!" : "Delete trip"}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{currentTrip ? 'Modify Trip' : 'Schedule New Trip'}</h3>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Select Route Pathway</label>
                  <select 
                    className="form-control" 
                    value={routeId} 
                    onChange={e => handleRouteSelection(e.target.value)}
                  >
                    {routes.map(r => (
                      <option key={r.id} value={r.id}>
                        {r.origin} &rarr; {r.destination} ({parseFloat(r.price).toLocaleString('vi-VN')} VND)
                      </option>
                    ))}
                  </select>
                  {errors.routeId && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.routeId}</p>}
                </div>

                <div className="form-group">
                  <label>Select Bus Coach</label>
                  <select 
                    className="form-control" 
                    value={busId} 
                    onChange={e => setBusId(e.target.value)}
                  >
                    {buses.map(b => (
                      <option key={b.id} value={b.id}>
                        {b.bus_number} - {b.model} ({b.capacity} seats)
                      </option>
                    ))}
                  </select>
                  {errors.busId && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.busId}</p>}
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Departure Date</label>
                    <input 
                      type="date" 
                      className="form-control" 
                      value={tripDate} 
                      onChange={e => setTripDate(e.target.value)} 
                    />
                    {errors.tripDate && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.tripDate}</p>}
                  </div>

                  <div className="form-group">
                    <label>Departure Time</label>
                    <input 
                      type="time" 
                      className="form-control" 
                      value={tripTime} 
                      onChange={e => setTripTime(e.target.value)} 
                    />
                    {errors.tripTime && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.tripTime}</p>}
                  </div>
                </div>

                <div className="form-group">
                  <label>Ticket Price (VND)</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    placeholder="e.g. 150000" 
                    value={price} 
                    onChange={e => setPrice(e.target.value)} 
                  />
                  {errors.price && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.price}</p>}
                </div>

                <div className="form-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Save Changes</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {deleteConfirmId && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '400px' }}>
            <div className="modal-header" style={{ borderBottom: 'none' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ef4444' }}>
                <AlertCircle /> Confirm Delete
              </h3>
            </div>
            <div className="modal-body" style={{ paddingTop: 0 }}>
              <p>Are you sure you want to permanently cancel and delete this scheduled trip? Active passengers will be removed from the ledger.</p>
              <div className="form-actions" style={{ marginTop: '1.5rem' }}>
                <button className="btn btn-secondary" onClick={() => setDeleteConfirmId(null)}>Cancel</button>
                <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirmId)}>Yes, Cancel Trip</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 5. ADMIN BOOKINGS MANAGEMENT VIEW
export function BookingsView({ addFlash }) {
  const [bookings, setBookings] = useState([]);
  const [revenue, setRevenue] = useState({ month: '', total_revenue: 0, booking_count: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'pending', 'confirmed', 'cancelled'
  
  // Selected booking for Detail Modal
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const fetchBookingsAndRevenue = async () => {
    try {
      const resBookings = await fetch(`${API_BASE_URL}/bookings`);
      const resRevenue = await fetch(`${API_BASE_URL}/bookings/revenue-summary`);

      if (resBookings.ok && resRevenue.ok) {
        setBookings(await resBookings.json());
        setRevenue(await resRevenue.json());
      } else {
        addFlash('Failed to load booking orders from backend.', 'error');
      }
    } catch (err) {
      addFlash('Server connection error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookingsAndRevenue();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await fetch(`${API_BASE_URL}/bookings/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });

      if (res.ok) {
        addFlash(
          status === 'confirmed' 
            ? 'Booking payment confirmed!' 
            : 'Ticket booking cancelled successfully.', 
          'success'
        );
        setIsDetailOpen(false);
        fetchBookingsAndRevenue();
      } else {
        const data = await res.json();
        addFlash(data.error || 'Failed to update booking status.', 'error');
      }
    } catch (err) {
      addFlash('Server connection error.', 'error');
    }
  };

  // Filter Bookings logic
  const filteredBookings = bookings.filter(b => {
    if (filter === 'all') return true;
    return b.status === filter;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return <span className="badge badge-success">Đã thanh toán</span>;
      case 'cancelled':
        return <span className="badge" style={{ backgroundColor: '#f3f4f6', color: '#64748b' }}>Đã hủy</span>;
      case 'pending':
      default:
        return <span className="badge badge-info">Chờ thanh toán</span>;
    }
  };

  const getSeatLabel = (seatNumber) => {
    // Generate label based on bus layout
    // Row letter + Column number. e.g. seat index to row-col
    const rowIdx = Math.floor((seatNumber - 1) / 4);
    const colIdx = (seatNumber - 1) % 4;
    const seatLetters = ["A", "B", "C", "D", "E", "F", "G", "H", "I"];
    return `${seatLetters[rowIdx] || 'A'}${colIdx + 1}`;
  };

  return (
    <div>
      {/* Revenue Summary Section */}
      <div className="stats-grid">
        <div className="stat-card" style={{ borderLeft: '5px solid #059669', flex: 1 }}>
          <div className="stat-info">
            <h4>Total Revenue ({revenue.month || 'This Month'})</h4>
            <p style={{ color: '#059669' }}>{parseFloat(revenue.total_revenue).toLocaleString('vi-VN')} VND</p>
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>From {revenue.booking_count} paid booking orders</span>
          </div>
          <div className="stat-icon" style={{ backgroundColor: '#d1fae5', color: '#059669' }}>
            <DollarSign size={24} />
          </div>
        </div>
      </div>

      <div className="page-header" style={{ marginTop: '1.5rem', marginBottom: '1rem' }}>
        <div className="page-title">
          <h2>Ticket & Passenger ledger</h2>
          <p>Verify seat allocations, authorize payments, and cancel reservations.</p>
        </div>
      </div>

      {/* Filter Buttons */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <button 
          className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('all')}
        >
          All Orders
        </button>
        <button 
          className={`btn ${filter === 'pending' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('pending')}
        >
          Chờ thanh toán
        </button>
        <button 
          className={`btn ${filter === 'confirmed' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('confirmed')}
        >
          Đã thanh toán
        </button>
        <button 
          className={`btn ${filter === 'cancelled' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('cancelled')}
        >
          Đã hủy
        </button>
      </div>

      <div className="card">
        {loading ? (
          <div className="empty-state">Loading passenger lists...</div>
        ) : filteredBookings.length === 0 ? (
          <div className="empty-state">
            <ClipboardList className="empty-state-icon" size={48} />
            <h3>No booking orders found</h3>
            <p style={{ marginTop: '0.5rem', color: '#64748b' }}>No booking records match your selected status filter.</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer Info</th>
                <th>Route Pathway</th>
                <th>Trip Date & Time</th>
                <th>Total Price</th>
                <th>Status</th>
                <th>Order Date</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map(b => {
                const tripDate = b.Schedule ? new Date(b.Schedule.departure_time) : null;
                const formattedTrip = tripDate 
                  ? `${tripDate.toLocaleDateString('vi-VN')} ${tripDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false })}`
                  : '—';
                const bookingDate = new Date(b.created_at).toLocaleDateString('vi-VN');

                return (
                  <tr key={b.id}>
                    <td>
                      <span style={{ fontWeight: 'bold', fontFamily: 'monospace' }}>#{b.id}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 600 }}>{b.User?.username}</span>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{b.User?.email}</span>
                      </div>
                    </td>
                    <td>
                      {b.Schedule?.Route ? (
                        <span>{b.Schedule.Route.origin} &rarr; {b.Schedule.Route.destination}</span>
                      ) : '—'}
                    </td>
                    <td>{formattedTrip}</td>
                    <td>
                      <span style={{ fontWeight: 600 }}>
                        {parseFloat(b.total_price).toLocaleString('vi-VN')} VND
                      </span>
                    </td>
                    <td>{getStatusBadge(b.status)}</td>
                    <td>{bookingDate}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button 
                        className="btn btn-secondary btn-sm" 
                        onClick={() => {
                          setSelectedBooking(b);
                          setIsDetailOpen(true);
                        }}
                      >
                        Inspect Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* DETAIL AND ACTION MODAL */}
      {isDetailOpen && selectedBooking && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '550px' }}>
            <div className="modal-header">
              <h3>Order Ledger Details - #{selectedBooking.id}</h3>
              <button className="modal-close" onClick={() => setIsDetailOpen(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div style={{ marginBottom: '1.5rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1rem' }}>
                <h4 style={{ fontSize: '0.9rem', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Customer Profile</h4>
                <p><strong>Name:</strong> {selectedBooking.User?.username}</p>
                <p><strong>Email:</strong> {selectedBooking.User?.email}</p>
              </div>

              <div style={{ marginBottom: '1.5rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1rem' }}>
                <h4 style={{ fontSize: '0.9rem', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Journey Specifications</h4>
                <p>
                  <strong>Route:</strong> {selectedBooking.Schedule?.Route?.origin} &rarr; {selectedBooking.Schedule?.Route?.destination}
                </p>
                <p>
                  <strong>Departure:</strong> {new Date(selectedBooking.Schedule?.departure_time).toLocaleString('vi-VN')}
                </p>
                <p>
                  <strong>Bus Coach:</strong> {selectedBooking.Schedule?.Bus?.bus_number} ({selectedBooking.Schedule?.Bus?.model})
                </p>
              </div>

              <div style={{ marginBottom: '1.5rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1rem' }}>
                <h4 style={{ fontSize: '0.9rem', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Seat Allocation</h4>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                  {selectedBooking.selected_seats?.map(seat => (
                    <span key={seat} className="badge badge-info" style={{ fontSize: '0.8rem', padding: '0.25rem 0.5rem' }}>
                      Seat {getSeatLabel(seat)} ({seat})
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
                <div>
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Total price</span>
                  <p style={{ fontSize: '1.25rem', fontWeight: 700, color: '#059669' }}>
                    {parseFloat(selectedBooking.total_price).toLocaleString('vi-VN')} VND
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {selectedBooking.status === 'pending' && (
                    <button 
                      className="btn btn-primary"
                      onClick={() => handleUpdateStatus(selectedBooking.id, 'confirmed')}
                    >
                      Xác nhận thanh toán
                    </button>
                  )}
                  {selectedBooking.status !== 'cancelled' && (
                    <button 
                      className="btn btn-danger"
                      onClick={() => handleUpdateStatus(selectedBooking.id, 'cancelled')}
                    >
                      Hủy vé
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

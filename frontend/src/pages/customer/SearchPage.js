import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bus, MapPin, Calendar, Clock, DollarSign, Users, Search } from "lucide-react";

const API_BASE_URL = "http://localhost:5000/api";

const SearchPage = ({ addFlash }) => {
  const [routes, setRoutes] = useState([]);
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [tripDate, setTripDate] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchAttempted, setSearchAttempted] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/routes`);
        if (res.ok) {
          const data = await res.json();
          setRoutes(data);
        } else {
          addFlash("Failed to load routes.", "error");
        }
      } catch (err) {
        addFlash("Server connection error. Please verify the backend is running.", "error");
      }
    };
    fetchRoutes();

    // Set default date to today
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0"); // Months start at 0!
    const dd = String(today.getDate()).padStart(2, "0");
    setTripDate(`${yyyy}-${mm}-${dd}`);

  }, [addFlash]);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSearchAttempted(true);
    setSearchResults([]);

    if (!origin && !destination && !tripDate) {
      addFlash("Please select at least one search criterion.", "error");
      setLoading(false);
      return;
    }

    try {
      const queryParams = new URLSearchParams({
        ...(origin && { origin }),
        ...(destination && { destination }),
        ...(tripDate && { date: tripDate }),
      }).toString();

      const res = await fetch(`${API_BASE_URL}/customer/search-trips?${queryParams}`);
      if (res.ok) {
        const data = await res.json();
        setSearchResults(data);
      } else {
        addFlash("Failed to fetch trips.", "error");
      }
    } catch (err) {
      addFlash("Server connection error during trip search.", "error");
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false });
  };

  return (
    <div className="customer-page">
      <header className="customer-header">
        <h1>Find Your Next Journey</h1>
        <p>Book your bus tickets with ease and comfort.</p>
      </header>

      <div className="search-form-container">
        <form onSubmit={handleSearch} className="search-form card">
          <div className="form-group">
            <label htmlFor="origin">Departure City</label>
            <select 
              id="origin" 
              className="form-control"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
            >
              <option value="">Any</option>
              {Array.from(new Set(routes.map(r => r.origin))).map(originOption => (
                <option key={originOption} value={originOption}>{originOption}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destination">Arrival City</label>
            <select 
              id="destination" 
              className="form-control"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
            >
              <option value="">Any</option>
              {Array.from(new Set(routes.map(r => r.destination))).map(destinationOption => (
                <option key={destinationOption} value={destinationOption}>{destinationOption}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="date">Departure Date</label>
            <input 
              type="date" 
              id="date" 
              className="form-control"
              value={tripDate}
              onChange={(e) => setTripDate(e.target.value)}
              min={new Date().toISOString().split("T")[0]} // Disable past dates
            />
          </div>
          
          <button type="submit" className="btn btn-primary search-button">
            <Search size={18} /> Search Trips
          </button>
        </form>
      </div>

      <div className="trip-results-container">
        {loading ? (
          <div className="empty-state">Searching for trips...</div>
        ) : searchAttempted && searchResults.length === 0 ? (
          <div className="empty-state">
            <Bus size={48} className="empty-state-icon" />
            <h3>No trips found for your criteria.</h3>
            <p style={{ marginTop: "0.5rem", color: "#64748b" }}>Try adjusting your search filters or check back later.</p>
          </div>
        ) : searchResults.map((trip) => (
          <div key={trip.id} className="trip-card card">
            <div className="trip-header">
              <h3 className="trip-route">
                <MapPin size={20} /> {trip.Route.origin} <span style={{ color: "#94a3b8" }}>&rarr;</span> {trip.Route.destination}
              </h3>
              <span className="trip-price">
                {parseFloat(trip.price).toLocaleString("vi-VN")} VND
              </span>
            </div>
            <div className="trip-details">
              <p><Clock size={16} /> Departure: {formatTime(trip.departure_time)}</p>
              <p><Bus size={16} /> Bus: {trip.Bus.bus_number} ({trip.Bus.model})</p>
              <p><Users size={16} /> Seats Available: {trip.available_seats}</p>
            </div>
            <div className="trip-actions">
              <Link to={`/booking/select-seat/${trip.id}`} className="btn btn-primary">
                Chọn chuyến
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SearchPage;
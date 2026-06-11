import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Bus, Armchair, ArrowRight, X } from "lucide-react";

const API_BASE_URL = "http://localhost:5000/api";

const SeatSelectionPage = ({ addFlash }) => {
  const { trip_id } = useParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seatMap, setSeatMap] = useState([]);
  const [numRows, setNumRows] = useState(0);
  const [numCols, setNumCols] = useState(0);

  const seatLetters = ["A", "B", "C", "D", "E", "F"]; // Max columns for typical bus layouts

  useEffect(() => {
    const fetchTripDetails = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/customer/trips/${trip_id}`);
        if (res.ok) {
          const data = await res.json();
          setTrip(data);
          setBookedSeats(data.booked_seats);

          // Determine seat map layout based on bus capacity
          const capacity = data.Bus.capacity;
          let rows, cols;

          if (capacity <= 9) { // e.g., 9-seater: 3 rows x 3 columns
            rows = 3;
            cols = 3;
          } else if (capacity <= 36) { // e.g., 36-seater: 9 rows x 4 columns
            rows = Math.ceil(capacity / 4);
            cols = 4;
          } else { // Fallback for larger buses, e.g., 45-seater (15x3) or 50-seater (10x5)
            cols = 5; // Default to 5 columns
            rows = Math.ceil(capacity / cols);
          }
          setNumRows(rows);
          setNumCols(cols);

          const newSeatMap = [];
          let currentSeatNumber = 1;
          for (let r = 0; r < rows; r++) {
            const row = [];
            for (let c = 0; c < cols; c++) {
              if (currentSeatNumber <= capacity) {
                row.push(currentSeatNumber);
                currentSeatNumber++;
              } else {
                row.push(null); // Placeholder for empty spots if capacity doesn't fill grid
              }
            }
            newSeatMap.push(row);
          }
          setSeatMap(newSeatMap);
        } else {
          addFlash("Failed to load trip details.", "error");
          navigate("/");
        }
      } catch (err) {
        addFlash("Server connection error. Please try again later.", "error");
        navigate("/");
      } finally {
        setLoading(false);
      }
    };
    fetchTripDetails();

    const interval = setInterval(fetchTripDetails, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);

  }, [trip_id, navigate, addFlash]);

  const toggleSeat = (seatNumber) => {
    if (bookedSeats.includes(seatNumber)) {
      return; // Cannot select booked seats
    }

    setSelectedSeats(prev => {
      if (prev.includes(seatNumber)) {
        return prev.filter(s => s !== seatNumber);
      } else {
        if (prev.length < 4) { // Max 4 seats
          return [...prev, seatNumber];
        } else {
          addFlash("You can select a maximum of 4 seats.", "error");
          return prev;
        }
      }
    });
  };

  const handleContinue = () => {
    if (selectedSeats.length === 0) {
      addFlash("Please select at least one seat.", "error");
      return;
    }
    navigate("/booking/checkout", {
      state: { trip, selectedSeats: selectedSeats.sort((a, b) => a - b) }
    });
  };

  if (loading) {
    return (
      <div className="customer-page">
        <header className="customer-header">
          <h1>Selecting Seats</h1>
          <p>Loading trip and seat map...</p>
        </header>
        <div className="empty-state">Loading seat map...</div>
      </div>
    );
  }

  if (!trip) {
    return <div className="customer-page empty-state">Trip details not found.</div>;
  }

  return (
    <div className="customer-page">
      <header className="customer-header">
        <h1>Select Your Seats</h1>
        <p>Trip: {trip.Route.origin} &rarr; {trip.Route.destination} on {new Date(trip.departure_time).toLocaleDateString("vi-VN")} at {new Date(trip.departure_time).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false })}</p>
        <p>Bus: {trip.Bus.bus_number} ({trip.Bus.model}) - {trip.available_seats - selectedSeats.length} seats available</p>
      </header>

      <div className="seat-selection-container card">
        <div className="seat-map">
          {seatMap.map((row, rowIndex) => (
            <div key={rowIndex} className="seat-row">
              <div className="row-label">{seatLetters[rowIndex]}</div>
              {row.map((seatNumber, colIndex) => {
                if (seatNumber === null) {
                  return <div key={colIndex} className="seat-spacer"></div>;
                }
                const isBooked = bookedSeats.includes(seatNumber);
                const isSelected = selectedSeats.includes(seatNumber);
                const seatClass = isBooked ? "seat-booked" : (isSelected ? "seat-selected" : "seat-available");
                return (
                  <div 
                    key={colIndex} 
                    className={`seat ${seatClass}`}
                    onClick={() => toggleSeat(seatNumber)}
                    title={isBooked ? "Seat Booked" : `Seat ${seatNumber}`}
                  >
                    <Armchair size={20} />
                    <span className="seat-number-label">{seatNumber}</span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="seat-legend">
          <div className="legend-item"><span className="legend-color seat-available"></span> Available</div>
          <div className="legend-item"><span className="legend-color seat-selected"></span> Selected</div>
          <div className="legend-item"><span className="legend-color seat-booked"></span> Booked</div>
        </div>

        <div className="selected-seats-summary">
          <h3>Selected Seats: {selectedSeats.length > 0 ? selectedSeats.join(", ") : "None"}</h3>
          {selectedSeats.length > 0 && (
            <p>Total Price: {parseFloat(trip.price * selectedSeats.length).toLocaleString("vi-VN")} VND</p>
          )}
        </div>

        <div className="booking-actions">
          <button className="btn btn-primary" onClick={handleContinue} disabled={selectedSeats.length === 0}>
            Continue to Checkout <ArrowRight size={18} />
          </button>
          <button className="btn btn-secondary" onClick={() => navigate(-1)}>
            Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default SeatSelectionPage;
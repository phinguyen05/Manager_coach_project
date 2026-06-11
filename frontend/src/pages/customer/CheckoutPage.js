import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { MapPin, Calendar, Clock, Bus, Armchair, DollarSign, User, Phone, Mail, FileText, CheckCircle, ArrowLeft } from "lucide-react";

const API_BASE_URL = "http://localhost:5000/api";

const CheckoutPage = ({ addFlash }) => {
  const { state } = useLocation();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [pickupNote, setPickupNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (state && state.trip && state.selectedSeats) {
      setTrip(state.trip);
      setSelectedSeats(state.selectedSeats);
    } else {
      addFlash("Booking details missing. Please search for a trip again.", "error");
      navigate("/");
    }
  }, [state, navigate, addFlash]);

  const validateForm = () => {
    const errs = {};
    if (!customerName.trim()) {
      errs.customerName = "Customer Name is required.";
    }
    if (!customerPhone.trim()) {
      errs.customerPhone = "Phone Number is required.";
    } else if (!/^\d{10,15}$/.test(customerPhone.trim())) { // Basic phone number validation
      errs.customerPhone = "Invalid Phone Number format.";
    }
    if (!customerEmail.trim()) {
      errs.customerEmail = "Email is required.";
    } else if (!/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/g.test(customerEmail.trim())) { // Basic email validation
      errs.customerEmail = "Invalid Email format.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    if (!trip || selectedSeats.length === 0) return;

    setLoading(true);
    try {
      const payload = {
        schedule_id: trip.id,
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        customer_email: customerEmail.trim(),
        pickup_note: pickupNote.trim(),
        selected_seats: selectedSeats,
      };

      const res = await fetch(`${API_BASE_URL}/customer/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        addFlash("Booking successful! Please proceed with payment.", "success");
        navigate(`/booking/confirmation/${data.booking_id}`, { replace: true });
      } else {
        addFlash(data.error || "Failed to create booking.", "error");
      }
    } catch (err) {
      addFlash("Server connection error. Please try again later.", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!trip) {
    return (
      <div className="customer-page">
        <header className="customer-header">
          <h1>Checkout</h1>
          <p>Loading booking details...</p>
        </header>
        <div className="empty-state">Loading booking details...</div>
      </div>
    );
  }

  const total_price = trip.price * selectedSeats.length;

  return (
    <div className="customer-page">
      <header className="customer-header">
        <h1>Confirm Your Booking</h1>
        <p>Finalize your trip details and provide contact information.</p>
      </header>

      <div className="checkout-container">
        <div className="booking-summary card">
          <h2 style={{ marginBottom: "1.5rem" }}><Calendar size={24} style={{ marginRight: "0.5rem", verticalAlign: "middle" }} /> Order Summary</h2>
          <div className="summary-item">
            <p className="summary-label"><MapPin size={18} /> Route:</p>
            <p className="summary-value">{trip.Route.origin} &rarr; {trip.Route.destination}</p>
          </div>
          <div className="summary-item">
            <p className="summary-label"><Clock size={18} /> Date & Time:</p>
            <p className="summary-value">{new Date(trip.departure_time).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" })} at {new Date(trip.departure_time).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false })}</p>
          </div>
          <div className="summary-item">
            <p className="summary-label"><Bus size={18} /> Bus:</p>
            <p className="summary-value">{trip.Bus.bus_number} ({trip.Bus.model})</p>
          </div>
          <div className="summary-item">
            <p className="summary-label"><Armchair size={18} /> Selected Seats:</p>
            <p className="summary-value seats-list">{selectedSeats.join(", ")}</p>
          </div>
          <div className="summary-total">
            <p className="summary-label"><DollarSign size={20} /> Total Price:</p>
            <p className="summary-value total-price">{total_price.toLocaleString("vi-VN")} VND</p>
          </div>
        </div>

        <form onSubmit={handleConfirmBooking} className="customer-details-form card">
          <h2 style={{ marginBottom: "1.5rem" }}><User size={24} style={{ marginRight: "0.5rem", verticalAlign: "middle" }} /> Customer Details</h2>
          
          <div className="form-group">
            <label htmlFor="customerName">Full Name</label>
            <input 
              type="text" 
              id="customerName" 
              className="form-control" 
              value={customerName} 
              onChange={(e) => setCustomerName(e.target.value)} 
              placeholder="Your Full Name"
            />
            {errors.customerName && <p className="error-message">{errors.customerName}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="customerPhone">Phone Number</label>
            <input 
              type="tel" 
              id="customerPhone" 
              className="form-control" 
              value={customerPhone} 
              onChange={(e) => setCustomerPhone(e.target.value)} 
              placeholder="e.g., 0912345678"
            />
            {errors.customerPhone && <p className="error-message">{errors.customerPhone}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="customerEmail">Email Address</label>
            <input 
              type="email" 
              id="customerEmail" 
              className="form-control" 
              value={customerEmail} 
              onChange={(e) => setCustomerEmail(e.target.value)} 
              placeholder="your.email@example.com"
            />
            {errors.customerEmail && <p className="error-message">{errors.customerEmail}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="pickupNote">Special Pickup/Dropoff Note (Optional)</label>
            <textarea 
              id="pickupNote" 
              className="form-control" 
              rows="3" 
              value={pickupNote} 
              onChange={(e) => setPickupNote(e.target.value)} 
              placeholder="e.g., Pick me up at ABC Plaza, drop off at DEF station."
            ></textarea>
          </div>

          <div className="form-actions" style={{ marginTop: "2rem" }}>
            <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)} disabled={loading}>
              <ArrowLeft size={18} /> Back to Seat Selection
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Confirming..." : <>Xác nhận đặt vé <CheckCircle size={18} /></>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CheckoutPage;
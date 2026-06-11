import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { CheckCircle, MapPin, Calendar, Clock, Bus, Armchair, DollarSign, User, Phone, Mail, FileText } from "lucide-react";

const API_BASE_URL = "http://localhost:5000/api";

const ConfirmationPage = ({ addFlash }) => {
  const { booking_id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookingDetails = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/customer/bookings/${booking_id}/confirmation`);
        if (res.ok) {
          const data = await res.json();
          setBooking(data);
        } else {
          addFlash("Failed to load booking confirmation details.", "error");
        }
      } catch (err) {
        addFlash("Server connection error during confirmation lookup.", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchBookingDetails();
  }, [booking_id, addFlash]);

  if (loading) {
    return (
      <div className="customer-page">
        <header className="customer-header">
          <h1>Booking Confirmation</h1>
          <p>Retrieving your ticket details...</p>
        </header>
        <div className="empty-state">Loading booking confirmation...</div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="customer-page empty-state">
        <CheckCircle size={48} style={{ color: "#ef4444", marginBottom: "1rem" }} />
        <h3>Booking confirmation details not found.</h3>
        <p style={{ marginTop: "0.5rem", color: "#64748b" }}>Please contact customer service with your booking ID: {booking_id}.</p>
        <Link to="/" className="btn btn-primary" style={{ marginTop: "1.5rem" }}>
          Back to Search
        </Link>
      </div>
    );
  }

  return (
    <div className="customer-page">
      <div className="confirmation-card card text-center" style={{ maxWidth: "600px", margin: "0 auto", padding: "3rem" }}>
        <CheckCircle size={64} style={{ color: "#10b981", margin: "0 auto 1.5rem" }} />
        <h1 style={{ color: "#0f172a", marginBottom: "0.5rem" }}>Booking Confirmed!</h1>
        <p style={{ color: "#64748b", marginBottom: "2rem" }}>Thank you for booking with Cine Bus. Your order has been registered.</p>

        <div className="booking-id-badge" style={{ backgroundColor: "#f1f5f9", padding: "1rem", borderRadius: "0.5rem", marginBottom: "2rem", display: "inline-block" }}>
          <span style={{ fontSize: "0.875rem", color: "#475569", textTransform: "uppercase", fontWeight: 600 }}>Booking ID</span>
          <h2 style={{ fontSize: "1.5rem", color: "#0f172a", fontFamily: "monospace", margin: "0.25rem 0 0" }}>#{booking.id}</h2>
        </div>

        <div className="confirmation-details" style={{ textAlign: "left", borderTop: "1px solid #e2e8f0", paddingTop: "1.5rem" }}>
          <h3 style={{ fontSize: "1.125rem", marginBottom: "1rem", color: "#0f172a" }}>Journey Details</h3>
          
          <div className="summary-item" style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem" }}>
            <span style={{ color: "#64748b" }}><MapPin size={16} style={{ marginRight: "0.25rem", verticalAlign: "middle" }} /> Route:</span>
            <span style={{ fontWeight: 600, color: "#0f172a" }}>{booking.Schedule?.Route?.origin} &rarr; {booking.Schedule?.Route?.destination}</span>
          </div>

          <div className="summary-item" style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem" }}>
            <span style={{ color: "#64748b" }}><Calendar size={16} style={{ marginRight: "0.25rem", verticalAlign: "middle" }} /> Departure Date:</span>
            <span style={{ fontWeight: 600, color: "#0f172a" }}>{new Date(booking.Schedule?.departure_time).toLocaleDateString("vi-VN")}</span>
          </div>

          <div className="summary-item" style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem" }}>
            <span style={{ color: "#64748b" }}><Clock size={16} style={{ marginRight: "0.25rem", verticalAlign: "middle" }} /> Departure Time:</span>
            <span style={{ fontWeight: 600, color: "#0f172a" }}>{new Date(booking.Schedule?.departure_time).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false })}</span>
          </div>

          <div className="summary-item" style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem" }}>
            <span style={{ color: "#64748b" }}><Bus size={16} style={{ marginRight: "0.25rem", verticalAlign: "middle" }} /> Bus Coach:</span>
            <span style={{ fontWeight: 600, color: "#0f172a" }}>{booking.Schedule?.Bus?.bus_number} ({booking.Schedule?.Bus?.model})</span>
          </div>

          <div className="summary-item" style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem" }}>
            <span style={{ color: "#64748b" }}><Armchair size={16} style={{ marginRight: "0.25rem", verticalAlign: "middle" }} /> Booked Seat(s):</span>
            <span style={{ fontWeight: 600, color: "#0284c7" }}>{booking.selected_seats?.join(", ")}</span>
          </div>

          <div className="summary-item" style={{ display: "flex", justifyContent: "space-between", marginBottom: "1.5rem" }}>
            <span style={{ color: "#64748b" }}><FileText size={16} style={{ marginRight: "0.25rem", verticalAlign: "middle" }} /> Status:</span>
            <span className="badge badge-info" style={{ textTransform: "capitalize" }}>Chờ thanh toán</span>
          </div>

          <div className="summary-total" style={{ display: "flex", justifyContent: "space-between", borderTop: "2px dashed #e2e8f0", paddingTop: "1.5rem" }}>
            <span style={{ fontSize: "1.125rem", fontWeight: 600, color: "#0f172a" }}><DollarSign size={20} style={{ marginRight: "0.25rem", verticalAlign: "middle" }} /> Total Fare paid:</span>
            <span style={{ fontSize: "1.5rem", fontWeight: 700, color: "#059669" }}>{parseFloat(booking.total_price).toLocaleString("vi-VN")} VND</span>
          </div>
        </div>

        <div style={{ marginTop: "2.5rem", display: "flex", gap: "1rem", justifyContent: "center" }}>
          <Link to="/" className="btn btn-primary">
            Book Another Ticket
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationPage;
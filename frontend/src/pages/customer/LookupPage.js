import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ClipboardList, AlertCircle, ArrowRight } from "lucide-react";

const LookupPage = ({ addFlash }) => {
  const [bookingId, setBookingId] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!bookingId.trim()) {
      addFlash("Please enter a valid Booking ID.", "error");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/api/customer/bookings/${bookingId.trim()}/confirmation`);
      if (res.ok) {
        navigate(`/booking/confirmation/${bookingId.trim()}`);
      } else {
        addFlash("Booking ID not found. Please double-check your ID.", "error");
      }
    } catch (err) {
      addFlash("Server connection error. Please try again later.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="customer-page" style={{ maxWidth: "500px", margin: "4rem auto" }}>
      <div className="card" style={{ padding: "2.5rem", textAlign: "center" }}>
        <ClipboardList size={48} style={{ color: "#0284c7", margin: "0 auto 1rem" }} />
        <h2 style={{ fontSize: "1.75rem", color: "#0f172a", marginBottom: "0.5rem" }}>Tra cứu vé xe</h2>
        <p style={{ color: "#64748b", marginBottom: "2rem" }}>Nhập mã số vé (Booking ID) của bạn để tra cứu thông tin hành trình và trạng thái thanh toán.</p>

        <form onSubmit={handleLookup}>
          <div className="form-group" style={{ textAlign: "left" }}>
            <label htmlFor="bookingId" style={{ fontWeight: 600 }}>Mã số vé (Booking ID)</label>
            <input 
              type="text" 
              id="bookingId" 
              className="form-control" 
              placeholder="Ví dụ: 12" 
              value={bookingId} 
              onChange={(e) => setBookingId(e.target.value)} 
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "1rem", height: "2.75rem" }} disabled={loading}>
            {loading ? "Đang tra cứu..." : <>Tìm kiếm vé <ArrowRight size={18} /></>}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LookupPage;
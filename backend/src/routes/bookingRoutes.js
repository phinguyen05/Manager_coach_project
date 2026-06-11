const express = require('express');
const router = express.Router();
const db = require('../models');
const { Booking } = db;

// GET /api/admin/bookings - Lấy danh sách hóa đơn (Chỉ lấy hóa đơn tổng)
router.get('/', async (req, res) => {
    try {
        const bookings = await Booking.findAll({
            where: { seat_number: null }, // Lọc hóa đơn tổng (master_booking)
            order: [['created_at', 'DESC']]
        });
        res.status(200).json(bookings);
    } catch (error) {
        console.error("Lỗi lấy danh sách hóa đơn:", error);
        res.status(500).json({ error: "Lỗi server khi lấy dữ liệu" });
    }
});

// PUT /api/admin/bookings/:id/status - Cập nhật trạng thái đơn hàng
router.put('/:id/status', async (req, res) => {
    try {
        const bookingId = req.params.id;
        const { status } = req.body;

        if (!status) {
            return res.status(400).json({ error: "Thiếu trạng thái cập nhật" });
        }

        // Cập nhật trạng thái cho Hóa đơn tổng
        await Booking.update(
            { status: status },
            { where: { id: bookingId } }
        );

        // Cập nhật trạng thái cho tất cả các ghế con thuộc Hóa đơn này
        await Booking.update(
            { status: status },
            { where: { master_booking_id: bookingId } }
        );

        res.status(200).json({ message: "Cập nhật trạng thái thành công" });
    } catch (error) {
        console.error("Lỗi cập nhật trạng thái:", error);
        res.status(500).json({ error: "Lỗi server khi cập nhật" });
    }
});

module.exports = router;
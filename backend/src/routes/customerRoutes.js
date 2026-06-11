const express = require("express");
const router = express.Router();
const { Op } = require("sequelize");

// 1. Bổ sung import sequelize từ models/index.js
const db = require("../models");
const { sequelize, Route, Schedule, Bus, Booking } = db;

// GET /routes - Lấy danh sách tuyến đường hiển thị cho trang chủ
router.get("/routes", async (req, res) => {
    try {
        const routes = await Route.findAll();
        res.status(200).json(routes);
    } catch (error) {
        console.error("Lỗi khi lấy danh sách tuyến đường:", error);
        res.status(500).json({ error: "Lỗi server" });
    }
});

// GET /trips - Tìm chuyến xe theo Điểm đi, Điểm đến và Ngày đi
router.get("/trips", async (req, res) => {
    try {
        const { departure, arrival, date } = req.query;

        // Xây dựng điều kiện lọc linh hoạt
        let routeWhere = {};
        if (departure) routeWhere.departure_place = { [Op.like]: `%${departure}%` };
        if (arrival) routeWhere.arrival_place = { [Op.like]: `%${arrival}%` };

        let scheduleWhere = {};
        if (date) scheduleWhere.departure_date = date;

        const schedules = await Schedule.findAll({
            where: scheduleWhere,
            include: [
                { model: Route, where: routeWhere },
                { model: Bus }
            ]
        });
        
        res.status(200).json(schedules);
    } catch (error) {
        console.error("Lỗi tìm chuyến xe:", error);
        res.status(500).json({ error: "Lỗi server" });
    }
});

// GET /trips/:id - Lấy chi tiết chuyến xe và sơ đồ ghế đã đặt
router.get("/trips/:id", async (req, res) => {
    try {
        const scheduleId = req.params.id;
        const schedule = await Schedule.findByPk(scheduleId, {
            include: [{ model: Route }, { model: Bus }]
        });

        if (!schedule) {
            return res.status(404).json({ error: "Không tìm thấy chuyến xe" });
        }

        // Lấy danh sách các ghế đã được đặt của chuyến xe này
        const bookedSeatsData = await Booking.findAll({
            where: {
                schedule_id: scheduleId,
                seat_number: { [Op.ne]: null },
                status: { [Op.ne]: 'Đã hủy' } // Không khóa ghế của đơn đã hủy
            },
            attributes: ['seat_number']
        });

        const bookedSeats = bookedSeatsData.map(b => b.seat_number);

        res.status(200).json({
            schedule,
            bookedSeats
        });
    } catch (error) {
        console.error("Lỗi lấy sơ đồ ghế:", error);
        res.status(500).json({ error: "Lỗi server" });
    }
});

// POST /bookings - Đặt vé xe (Sử dụng Transaction để đảm bảo tính toàn vẹn)
router.post("/bookings", async (req, res) => {
    // Khởi tạo Transaction
    const t = await sequelize.transaction();
    
    try {
        const { trip_id, seats, customer_name, phone, email, pickup_note } = req.body;

        if (!seats || !Array.isArray(seats) || seats.length === 0) {
            return res.status(400).json({ error: "Vui lòng chọn ít nhất 1 ghế" });
        }

        // Kiểm tra xem có ghế nào đã bị đặt mất trong lúc thao tác không
        const existingBookings = await Booking.findAll({
            where: {
                schedule_id: trip_id,
                seat_number: { [Op.in]: seats },
                status: { [Op.ne]: 'Đã hủy' }
            },
            transaction: t
        });

        if (existingBookings.length > 0) {
            await t.rollback();
            return res.status(409).json({ error: "Một hoặc nhiều ghế bạn chọn đã có người đặt. Vui lòng chọn lại." });
        }

        // Lấy thông tin chuyến xe để tính tổng tiền
        const schedule = await Schedule.findByPk(trip_id, { transaction: t });
        if (!schedule) {
            await t.rollback();
            return res.status(404).json({ error: "Không tìm thấy chuyến xe" });
        }

        const ticketPrice = schedule.ticket_price || 0;
        const totalPrice = ticketPrice * seats.length;

        // 2. Tạo đơn đặt vé Master (Chỉ lưu thông tin khách, không gắn với ghế cụ thể)
        const masterBooking = await Booking.create({
            customer_name,
            phone,
            email,
            pickup_note,
            total_price: totalPrice,
            status: 'Chờ thanh toán',
            schedule_id: trip_id,
            seat_number: null 
        }, { transaction: t });

        // 3. Tạo các bản ghi ghế con trỏ về đơn Master
        const seatPromises = seats.map(seat => {
            return Booking.create({
                master_booking_id: masterBooking.id, // Dùng để nhóm các ghế vào 1 đơn hàng
                customer_name,
                phone,
                email,
                total_price: ticketPrice,
                status: 'Chờ thanh toán',
                schedule_id: trip_id,
                seat_number: seat
            }, { transaction: t });
        });

        await Promise.all(seatPromises);

        // Xác nhận lưu vào database
        await t.commit();
        res.status(201).json({ 
            message: "Đặt vé thành công", 
            booking_id: masterBooking.id 
        });

    } catch (error) {
        await t.rollback();
        console.error("Lỗi đặt vé:", error);
        res.status(500).json({ error: "Lỗi hệ thống khi xử lý đặt vé" });
    }
});

module.exports = router;
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Booking = sequelize.define('Booking', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: true // Sửa thành true: Cho phép khách vãng lai đặt vé không cần tài khoản
  },
  master_booking_id: {
    type: DataTypes.INTEGER,
    allowNull: true // Dùng để liên kết các ghế cụ thể vào cùng một Hóa đơn tổng
  },
  customer_name: {
    type: DataTypes.STRING,
    allowNull: false // Bắt buộc có tên khách hàng
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false // Bắt buộc có số điện thoại
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true
  },
  pickup_note: {
    type: DataTypes.STRING,
    allowNull: true
  },
  schedule_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  seat_number: {
    type: DataTypes.STRING, // Sửa thành STRING để lưu được các mã ghế như "A1", "A2"
    allowNull: true // Sửa thành true: Để trống đối với Hóa đơn tổng
  },
  status: {
    type: DataTypes.STRING, // Dùng STRING thay vì ENUM để dễ dàng lưu trạng thái tiếng Việt
    allowNull: false,
    defaultValue: 'Chờ thanh toán'
  },
  total_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  }
}, {
  tableName: 'bookings',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Booking;
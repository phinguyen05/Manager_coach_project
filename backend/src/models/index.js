const sequelize = require("../config/database");
const User = require("./User");
const Bus = require("./Bus");
const Route = require("./Route");
const Schedule = require("./Schedule");
const Booking = require("./Booking");

// Associations
User.hasMany(Booking, { foreignKey: "user_id", onDelete: "CASCADE" });
Booking.belongsTo(User, { foreignKey: "user_id" });

Bus.hasMany(Schedule, { foreignKey: "bus_id", onDelete: "CASCADE" });
Schedule.belongsTo(Bus, { foreignKey: "bus_id" });

Route.hasMany(Schedule, { foreignKey: "route_id", onDelete: "CASCADE" });
Schedule.belongsTo(Route, { foreignKey: "route_id" });

Schedule.hasMany(Booking, { foreignKey: "schedule_id", onDelete: "CASCADE" });
Booking.belongsTo(Schedule, { foreignKey: "schedule_id" });

module.exports = {
  sequelize,
  User,
  Bus,
  Route,
  Schedule,
  Booking
};
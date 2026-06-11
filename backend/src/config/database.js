const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('cinebus', 'root', '', {
    host: 'localhost',
    dialect: 'mysql',
    logging: false,
});

module.exports = sequelize;
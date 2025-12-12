const express = require('express');
const Route = express.Router();
const { signup ,login} = require('../Controller/authController');


Route.post('/signup', signup);
 Route.post('/login', login);

module.exports = Route;
const express = require('express');
const app = express();
require('dotenv').config();
const UserRoutes = require('./Route/UserRoute');
const dbConnect = require('./Config/db');

const PORT = process.env.PORT || 3000;

// Connect to the database

app.use(express.json());

// Sample route
app.use('/api/v1', UserRoutes);

app.get('/home', (req, res) => {
    res.send('Hello World!');
});

dbConnect();

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
})
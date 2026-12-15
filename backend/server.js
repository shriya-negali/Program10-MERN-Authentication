
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const app = express();

app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.log(err.message));

// REGISTER
app.post('/api/auth/register', async (req, res) => {
    try {
        const hash = await bcrypt.hash(req.body.password, 10);

        const user = await User.create({
            email: req.body.email,
            password: hash
        });

        res.status(201).json({
            message: 'Registered',
            id: user._id
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// LOGIN
app.post('/api/auth/login', async (req, res) => {
    const user = await User.findOne({ email: req.body.email });

    if (!user || !(await bcrypt.compare(
        req.body.password, user.password
    ))) {
        return res.status(401).json({
            error: 'Invalid credentials'
        });
    }

    const token = jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
    );

    res.json({ token });
});

// AUTHENTICATION MIDDLEWARE
const auth = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'No token' });
    }

    try {
        req.userId = jwt.verify(
            token, process.env.JWT_SECRET
        ).id;

        next();
    } catch {
        res.status(401).json({ error: 'Invalid token' });
    }
};

// PROTECTED PROFILE ROUTE
app.get('/api/profile', auth, async (req, res) => {
    const user = await User.findById(req.userId)
        .select('-password');

    res.json(user);
});

// START SERVER
app.listen(process.env.PORT, () => {
    console.log('Server running on port ' + process.env.PORT);
});

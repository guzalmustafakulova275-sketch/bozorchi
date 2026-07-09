require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

// Socket.IO for Realtime
const io = new Server(server, {
  cors: {
    origin: '*',
  }
});

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(helmet({
  contentSecurityPolicy: false,
}));
const { swaggerUi, specs } = require('./src/docs/swagger');
const path = require('path');

// Static folder for uploads
app.use('/uploads', express.static('uploads'));

// Serve Frontend Static Files
app.use(express.static(path.join(__dirname, '../frontend')));

// Swagger Docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// API Routes
app.use('/api/v1/auth', require('./src/routes/authRoutes'));
app.use('/api/v1/shops', require('./src/routes/shopRoutes'));
app.use('/api/v1/products', require('./src/routes/productRoutes'));
app.use('/api/v1/categories', require('./src/routes/categoryRoutes'));
app.use('/api/v1/customers', require('./src/routes/customerRoutes'));
app.use('/api/v1/debts', require('./src/routes/debtRoutes'));
app.use('/api/v1/payments', require('./src/routes/paymentRoutes'));
app.use('/api/v1/blacklist', require('./src/routes/blacklistRoutes'));
app.use('/api/v1/staff', require('./src/routes/staffRoutes'));

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to BOZORCHI API' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Socket connection
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

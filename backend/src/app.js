const express = require('express')
const cors = require('cors')
const authRoutes = require('./routes/auth.routes')
const carsRoutes = require('./routes/cars.routes')
const bookingsRoutes = require('./routes/bookings.routes')
const adminRoutes = require('./routes/admin.routes')

const app = express()

app.use(
	cors({
		origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : '*',
		credentials: true
	})
)
app.use(express.json())

app.get('/api/health', (_req, res) => {
	res.json({ status: 'ok' })
})

app.use('/api', authRoutes)
app.use('/api', carsRoutes)
app.use('/api', bookingsRoutes)
app.use('/api', adminRoutes)

app.use((_req, res) => {
	res.status(404).json({ message: 'Route not found' })
})

module.exports = app

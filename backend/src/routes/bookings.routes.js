const express = require('express')
const { pool } = require('../config/db')
const { requireAuth } = require('../middleware/auth')

const router = express.Router()

router.post('/bookings', requireAuth, async (req, res) => {
	const {
		car_id,
		start_date,
		end_date,
		pickup_location,
		dropoff_location,
		options = [],
		payment_method = 'card'
	} = req.body

	if (
		!car_id ||
		!start_date ||
		!end_date ||
		!pickup_location ||
		!dropoff_location
	) {
		return res.status(400).json({ message: 'Missing required booking fields' })
	}

	const start = new Date(start_date)
	const end = new Date(end_date)
	const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24))

	if (!Number.isFinite(days) || days <= 0) {
		return res.status(400).json({ message: 'Invalid booking dates' })
	}

	const client = await pool.connect()
	try {
		await client.query('BEGIN')

		const carResult = await client.query(
			'SELECT id, daily_rate FROM "Cars" WHERE id = $1',
			[car_id]
		)

		if (carResult.rowCount === 0) {
			await client.query('ROLLBACK')
			return res.status(404).json({ message: 'Car not found' })
		}

		const overlapResult = await client.query(
			`SELECT id
       FROM "Bookings"
       WHERE car_id = $1
         AND status IN ('confirmed', 'active')
         AND NOT ($3::date <= start_date OR $2::date >= end_date)
       LIMIT 1`,
			[car_id, start_date, end_date]
		)

		if (overlapResult.rowCount > 0) {
			await client.query('ROLLBACK')
			return res
				.status(409)
				.json({ message: 'Car is not available for selected dates' })
		}

		let optionsDailyTotal = 0
		const optionRows = []

		for (const option of options) {
			const optionId = Number(option.option_id)
			const quantity = Number(option.quantity || 1)

			if (!optionId || quantity <= 0) {
				await client.query('ROLLBACK')
				return res.status(400).json({ message: 'Invalid booking options' })
			}

			const optionResult = await client.query(
				'SELECT id, daily_price FROM "ExtraOptions" WHERE id = $1',
				[optionId]
			)

			if (optionResult.rowCount === 0) {
				await client.query('ROLLBACK')
				return res
					.status(404)
					.json({ message: `Option with id ${optionId} not found` })
			}

			optionRows.push({ option_id: optionId, quantity })
			optionsDailyTotal += Number(optionResult.rows[0].daily_price) * quantity
		}

		const baseDailyRate = Number(carResult.rows[0].daily_rate)
		const totalPrice = Number(
			((baseDailyRate + optionsDailyTotal) * days).toFixed(2)
		)

		const bookingResult = await client.query(
			`INSERT INTO "Bookings" (
        user_id, car_id, start_date, end_date, pickup_location, dropoff_location, total_price, status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,'pending') RETURNING *`,
			[
				req.user.id,
				car_id,
				start_date,
				end_date,
				pickup_location,
				dropoff_location,
				totalPrice
			]
		)

		const booking = bookingResult.rows[0]

		for (const row of optionRows) {
			await client.query(
				'INSERT INTO "BookingOptions" (booking_id, option_id, quantity) VALUES ($1,$2,$3)',
				[booking.id, row.option_id, row.quantity]
			)
		}

		const paymentResult = await client.query(
			`INSERT INTO "Payments" (booking_id, amount, payment_method, status)
       VALUES ($1,$2,$3,'pending')
       RETURNING *`,
			[booking.id, totalPrice, payment_method]
		)

		await client.query('COMMIT')

		return res.status(201).json({
			booking,
			payment: paymentResult.rows[0],
			days,
			total_price: totalPrice
		})
	} catch (error) {
		await client.query('ROLLBACK')
		return res
			.status(500)
			.json({ message: 'Failed to create booking', details: error.message })
	} finally {
		client.release()
	}
})

router.get('/bookings/my', requireAuth, async (req, res) => {
	try {
		const result = await pool.query(
			`SELECT
         b.*,
         c.brand,
         c.model,
         c.image_url,
         c.license_plate,
         p.status AS payment_status,
         p.amount AS payment_amount
       FROM "Bookings" b
       JOIN "Cars" c ON c.id = b.car_id
       LEFT JOIN LATERAL (
         SELECT p1.status, p1.amount
         FROM "Payments" p1
         WHERE p1.booking_id = b.id
         ORDER BY p1.payment_date DESC
         LIMIT 1
       ) p ON TRUE
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
			[req.user.id]
		)

		return res.json(result.rows)
	} catch (error) {
		return res.status(500).json({
			message: 'Failed to fetch your bookings',
			details: error.message
		})
	}
})

router.patch('/bookings/:id/cancel', requireAuth, async (req, res) => {
	try {
		const result = await pool.query(
			`UPDATE "Bookings"
			 SET status = 'cancelled'
			 WHERE id = $1
			   AND user_id = $2
			   AND status IN ('pending', 'active', 'confirmed')
			 RETURNING *`,
			[req.params.id, req.user.id]
		)

		if (result.rowCount === 0) {
			return res.status(400).json({
				message: 'Booking cannot be cancelled (not found or invalid status)'
			})
		}

		return res.json(result.rows[0])
	} catch (error) {
		return res
			.status(400)
			.json({ message: 'Failed to cancel booking', details: error.message })
	}
})

module.exports = router

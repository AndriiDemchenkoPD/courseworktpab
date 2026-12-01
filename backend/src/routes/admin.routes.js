const express = require('express')
const { pool } = require('../config/db')
const { requireAuth, requireAdmin } = require('../middleware/auth')

const router = express.Router()

router.post('/cars', requireAuth, requireAdmin, async (req, res) => {
	const {
		category_id,
		brand,
		model,
		year,
		license_plate,
		vin,
		transmission,
		fuel_type,
		seats,
		daily_rate,
		image_url,
		status = 'available',
		rental_company,
		address,
		mileage,
		fuel_consumption,
		engine_size,
		description,
		accessories = [],
		functionalities = [],
		rental_conditions
	} = req.body

	try {
		const result = await pool.query(
			`INSERT INTO "Cars" (
        category_id, brand, model, year, license_plate, vin, transmission, fuel_type, seats,
        daily_rate, image_url, status, rental_company, address, mileage, fuel_consumption,
        engine_size, description, accessories, functionalities, rental_conditions
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21
      ) RETURNING *`,
			[
				category_id,
				brand,
				model,
				year,
				license_plate,
				vin,
				transmission,
				fuel_type,
				seats,
				daily_rate,
				image_url,
				status,
				rental_company,
				address,
				mileage,
				fuel_consumption,
				engine_size,
				description,
				accessories,
				functionalities,
				rental_conditions
			]
		)

		return res.status(201).json(result.rows[0])
	} catch (error) {
		return res
			.status(400)
			.json({ message: 'Failed to create car', details: error.message })
	}
})

router.put('/cars/:id', requireAuth, requireAdmin, async (req, res) => {
	const {
		category_id,
		brand,
		model,
		year,
		license_plate,
		vin,
		transmission,
		fuel_type,
		seats,
		daily_rate,
		image_url,
		status,
		rental_company,
		address,
		mileage,
		fuel_consumption,
		engine_size,
		description,
		accessories,
		functionalities,
		rental_conditions
	} = req.body

	try {
		const result = await pool.query(
			`UPDATE "Cars"
       SET category_id = $1,
           brand = $2,
           model = $3,
           year = $4,
           license_plate = $5,
           vin = $6,
           transmission = $7,
           fuel_type = $8,
           seats = $9,
           daily_rate = $10,
           image_url = $11,
           status = $12,
           rental_company = $13,
           address = $14,
           mileage = $15,
           fuel_consumption = $16,
           engine_size = $17,
           description = $18,
           accessories = $19,
           functionalities = $20,
           rental_conditions = $21
       WHERE id = $22
       RETURNING *`,
			[
				category_id,
				brand,
				model,
				year,
				license_plate,
				vin,
				transmission,
				fuel_type,
				seats,
				daily_rate,
				image_url,
				status,
				rental_company,
				address,
				mileage,
				fuel_consumption,
				engine_size,
				description,
				accessories,
				functionalities,
				rental_conditions,
				req.params.id
			]
		)

		if (result.rowCount === 0) {
			return res.status(404).json({ message: 'Car not found' })
		}

		return res.json(result.rows[0])
	} catch (error) {
		return res
			.status(400)
			.json({ message: 'Failed to update car', details: error.message })
	}
})

router.patch('/cars/:id', requireAuth, requireAdmin, async (req, res) => {
	const { daily_rate, status } = req.body

	if (daily_rate === undefined && !status) {
		return res
			.status(400)
			.json({ message: 'Provide daily_rate and/or status to update' })
	}

	const values = []
	const updates = []

	if (daily_rate !== undefined) {
		values.push(daily_rate)
		updates.push(`daily_rate = $${values.length}`)
	}

	if (status) {
		values.push(status)
		updates.push(`status = $${values.length}`)
	}

	values.push(req.params.id)

	try {
		const result = await pool.query(
			`UPDATE "Cars"
			 SET ${updates.join(', ')}
			 WHERE id = $${values.length}
			 RETURNING *`,
			values
		)

		if (result.rowCount === 0) {
			return res.status(404).json({ message: 'Car not found' })
		}

		return res.json(result.rows[0])
	} catch (error) {
		return res
			.status(400)
			.json({ message: 'Failed to patch car', details: error.message })
	}
})

router.delete('/cars/:id', requireAuth, requireAdmin, async (req, res) => {
	try {
		const result = await pool.query(
			'DELETE FROM "Cars" WHERE id = $1 RETURNING id',
			[req.params.id]
		)
		if (result.rowCount === 0) {
			return res.status(404).json({ message: 'Car not found' })
		}

		return res.json({ message: 'Car deleted' })
	} catch (error) {
		return res
			.status(400)
			.json({ message: 'Failed to delete car', details: error.message })
	}
})

router.get('/bookings', requireAuth, requireAdmin, async (_req, res) => {
	try {
		const result = await pool.query(
			`SELECT
         b.*,
         u.first_name,
         u.last_name,
         u.email,
         c.brand,
         c.model,
         c.license_plate,
         p.status AS payment_status,
         p.amount AS payment_amount
       FROM "Bookings" b
       JOIN "Users" u ON u.id = b.user_id
       JOIN "Cars" c ON c.id = b.car_id
       LEFT JOIN LATERAL (
         SELECT p1.status, p1.amount
         FROM "Payments" p1
         WHERE p1.booking_id = b.id
         ORDER BY p1.payment_date DESC
         LIMIT 1
       ) p ON TRUE
       ORDER BY b.created_at DESC`
		)

		return res.json(result.rows)
	} catch (error) {
		return res
			.status(500)
			.json({ message: 'Failed to fetch bookings', details: error.message })
	}
})

router.patch(
	'/bookings/:id/status',
	requireAuth,
	requireAdmin,
	async (req, res) => {
		const { status } = req.body

		if (!status) {
			return res.status(400).json({ message: 'Status is required' })
		}

		try {
			const result = await pool.query(
				'UPDATE "Bookings" SET status = $1 WHERE id = $2 RETURNING *',
				[status, req.params.id]
			)

			if (result.rowCount === 0) {
				return res.status(404).json({ message: 'Booking not found' })
			}

			return res.json(result.rows[0])
		} catch (error) {
			return res.status(400).json({
				message: 'Failed to update booking status',
				details: error.message
			})
		}
	}
)

router.get(
	'/analytics/revenue',
	requireAuth,
	requireAdmin,
	async (_req, res) => {
		try {
			const result = await pool.query(
				`SELECT
         c.id AS car_id,
         c.brand,
         c.model,
         COUNT(b.id)::int AS rentals_count,
         COALESCE(SUM(CASE WHEN p.status = 'paid' THEN p.amount ELSE 0 END), 0)::numeric(12,2) AS total_revenue
       FROM "Cars" c
       LEFT JOIN "Bookings" b ON b.car_id = c.id
       LEFT JOIN "Payments" p ON p.booking_id = b.id
       GROUP BY c.id, c.brand, c.model
       ORDER BY total_revenue DESC, rentals_count DESC`
			)

			return res.json(result.rows)
		} catch (error) {
			return res
				.status(500)
				.json({ message: 'Failed to fetch analytics', details: error.message })
		}
	}
)

module.exports = router

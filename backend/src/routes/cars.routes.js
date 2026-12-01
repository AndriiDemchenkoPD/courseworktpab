const express = require('express')
const { pool } = require('../config/db')

const router = express.Router()

const toFrontendCar = row => ({
	id: String(row.id),
	make: row.brand,
	model: row.model,
	year: row.year,
	type: row.category_name,
	img: row.image_url,
	description: row.description,
	fuelConsumption: row.fuel_consumption,
	engineSize: row.engine_size,
	accessories: row.accessories || [],
	functionalities: row.functionalities || [],
	rentalPrice: `$${Number(row.daily_rate).toFixed(0)}`,
	rentalCompany: row.rental_company,
	address: row.address,
	rentalConditions: row.rental_conditions,
	mileage: row.mileage,
	transmission: row.transmission,
	fuelType: row.fuel_type,
	seats: row.seats,
	status: row.status,
	categoryId: row.category_id
})

router.get('/categories', async (_req, res) => {
	try {
		const result = await pool.query('SELECT * FROM "CarCategories" ORDER BY id')
		return res.json(result.rows)
	} catch (error) {
		return res
			.status(500)
			.json({ message: 'Failed to fetch categories', details: error.message })
	}
})

router.get('/options', async (_req, res) => {
	try {
		const result = await pool.query('SELECT * FROM "ExtraOptions" ORDER BY id')
		return res.json(result.rows)
	} catch (error) {
		return res
			.status(500)
			.json({ message: 'Failed to fetch options', details: error.message })
	}
})

router.get('/cars', async (req, res) => {
	const {
		page = '1',
		limit = '8',
		category_id,
		transmission,
		fuel_type,
		min_price,
		max_price,
		status,
		start_date,
		end_date
	} = req.query

	const pageNumber = Math.max(1, Number(page) || 1)
	const limitNumber = Math.min(100, Math.max(1, Number(limit) || 8))
	const offset = (pageNumber - 1) * limitNumber

	const conditions = []
	const values = []

	if (category_id) {
		values.push(category_id)
		conditions.push(`c.category_id = $${values.length}`)
	}

	if (transmission) {
		values.push(transmission)
		conditions.push(`c.transmission = $${values.length}`)
	}

	if (fuel_type) {
		values.push(fuel_type)
		conditions.push(`c.fuel_type = $${values.length}`)
	}

	if (status) {
		values.push(status)
		conditions.push(`c.status = $${values.length}`)
	}

	if (min_price) {
		values.push(min_price)
		conditions.push(`c.daily_rate >= $${values.length}`)
	}

	if (max_price) {
		values.push(max_price)
		conditions.push(`c.daily_rate <= $${values.length}`)
	}

	if (start_date && end_date) {
		values.push(start_date)
		const startIndex = values.length
		values.push(end_date)
		const endIndex = values.length

		conditions.push(`NOT EXISTS (
      SELECT 1
      FROM "Bookings" b
      WHERE b.car_id = c.id
        AND b.status IN ('confirmed', 'active')
        AND NOT ($${endIndex}::date <= b.start_date OR $${startIndex}::date >= b.end_date)
    )`)
	}

	const whereClause =
		conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

	try {
		const countQuery = `
      SELECT COUNT(*)::int AS total
      FROM "Cars" c
      ${whereClause}
    `

		const carsQuery = `
      SELECT c.*, cc.name AS category_name
      FROM "Cars" c
      JOIN "CarCategories" cc ON cc.id = c.category_id
      ${whereClause}
      ORDER BY c.id
      LIMIT $${values.length + 1}
      OFFSET $${values.length + 2}
    `

		const countResult = await pool.query(countQuery, values)
		const carsResult = await pool.query(carsQuery, [
			...values,
			limitNumber,
			offset
		])

		return res.json({
			items: carsResult.rows.map(toFrontendCar),
			page: pageNumber,
			limit: limitNumber,
			total: countResult.rows[0].total
		})
	} catch (error) {
		return res
			.status(500)
			.json({ message: 'Failed to fetch cars', details: error.message })
	}
})

router.get('/cars/:id', async (req, res) => {
	try {
		const result = await pool.query(
			`SELECT c.*, cc.name AS category_name
       FROM "Cars" c
       JOIN "CarCategories" cc ON cc.id = c.category_id
       WHERE c.id = $1`,
			[req.params.id]
		)

		if (result.rowCount === 0) {
			return res.status(404).json({ message: 'Car not found' })
		}

		return res.json(toFrontendCar(result.rows[0]))
	} catch (error) {
		return res
			.status(500)
			.json({ message: 'Failed to fetch car', details: error.message })
	}
})

module.exports = router

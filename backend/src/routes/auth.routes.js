const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { pool } = require('../config/db')

const router = express.Router()
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me'
const signToken = user =>
	jwt.sign(
		{ id: user.id, email: user.email, role: user.role },
		JWT_SECRET,
		{ expiresIn: '7d' }
	)

router.post('/auth/register', async (req, res) => {
	const {
		first_name,
		last_name,
		email,
		password,
		phone,
		driver_license,
		role = 'client'
	} = req.body

	if (
		!first_name ||
		!last_name ||
		!email ||
		!password ||
		!phone ||
		!driver_license
	) {
		return res.status(400).json({ message: 'Missing required fields' })
	}

	try {
		const existing = await pool.query(
			'SELECT id FROM "Users" WHERE email = $1 OR phone = $2 OR driver_license = $3',
			[email, phone, driver_license]
		)

		if (existing.rowCount > 0) {
			return res.status(409).json({ message: 'User already exists' })
		}

		const passwordHash = await bcrypt.hash(password, 10)
		const insertResult = await pool.query(
			`INSERT INTO "Users" (first_name, last_name, email, password_hash, phone, driver_license, role)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, first_name, last_name, email, role, created_at`,
			[first_name, last_name, email, passwordHash, phone, driver_license, role]
		)

		const user = insertResult.rows[0]
		const token = signToken(user)

		return res.status(201).json({ user, token })
	} catch (error) {
		return res
			.status(500)
			.json({ message: 'Registration failed', details: error.message })
	}
})

router.post('/auth/login', async (req, res) => {
	const { email, password } = req.body
	if (!email || !password) {
		return res.status(400).json({ message: 'Email and password are required' })
	}

	try {
		const result = await pool.query(
			'SELECT id, first_name, last_name, email, password_hash, role FROM "Users" WHERE email = $1',
			[email]
		)

		if (result.rowCount === 0) {
			return res.status(401).json({ message: 'Invalid credentials' })
		}

		const user = result.rows[0]
		const isValid = await bcrypt.compare(password, user.password_hash)
		if (!isValid) {
			return res.status(401).json({ message: 'Invalid credentials' })
		}

		const token = signToken(user)

		return res.json({
			user: {
				id: user.id,
				first_name: user.first_name,
				last_name: user.last_name,
				email: user.email,
				role: user.role
			},
			token
		})
	} catch (error) {
		return res
			.status(500)
			.json({ message: 'Login failed', details: error.message })
	}
})

module.exports = router

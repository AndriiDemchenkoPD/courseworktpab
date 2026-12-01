require('dotenv').config()
const app = require('./src/app')
const { pool } = require('./src/config/db')

const PORT = Number(process.env.PORT || 4000)

const start = async () => {
	try {
		await pool.query('SELECT 1')
		app.listen(PORT, () => {
			console.log(`Backend API running on port ${PORT}`)
		})
	} catch (error) {
		console.error('Failed to start backend:', error.message)
		process.exit(1)
	}
}

start()

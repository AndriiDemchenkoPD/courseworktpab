const jwt = require('jsonwebtoken')

const getToken = req => {
	const authHeader = req.headers.authorization || ''
	if (!authHeader.startsWith('Bearer ')) {
		return null
	}
	return authHeader.slice(7)
}

const requireAuth = (req, res, next) => {
	const token = getToken(req)
	if (!token) {
		return res.status(401).json({ message: 'Unauthorized' })
	}

	try {
		const payload = jwt.verify(
			token,
			process.env.JWT_SECRET || 'dev_secret_change_me'
		)
		req.user = payload
		return next()
	} catch (_error) {
		return res.status(401).json({ message: 'Invalid token' })
	}
}

const requireAdmin = (req, res, next) => {
	if (!req.user || req.user.role !== 'admin') {
		return res.status(403).json({ message: 'Admin access required' })
	}
	return next()
}

module.exports = {
	requireAuth,
	requireAdmin
}

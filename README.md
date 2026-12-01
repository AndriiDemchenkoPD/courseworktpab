# Car Rental Monorepo

This repository contains a full stack car rental coursework project with PostgreSQL, Express API, and existing React frontend.

Author: Демченко Андрій Миколайович ПД-33

## Project Structure

- `database/init.sql` - PostgreSQL schema, constraints, trigger, indexes, and seed data.
- `backend/` - Node.js + Express REST API (`pg`, `bcryptjs`, `jsonwebtoken`).
- `frontend/` - Existing React frontend connected to backend API.
- `docker-compose.yml` - Full stack orchestration (db + backend + frontend).

## Quick Start (Docker)

1. Copy env template:
   - `cp .env.example .env`
2. Run all services:
   - `docker-compose up -d --build`
3. Open apps:
   - Frontend: `http://localhost:3000/rental-car`
   - Backend health: `http://localhost:4000/api/health`

## Test Accounts

- Admin:
  - email: `admin@rental.local`
  - password: `password`
- Client:
  - email: `client@rental.local`
  - password: `password`

## Main API Endpoints

- Auth:
  - `POST /api/auth/register`
  - `POST /api/auth/login`
- Cars:
  - `GET /api/cars`
  - `GET /api/cars/:id`
  - `POST /api/cars` (admin)
  - `PUT /api/cars/:id` (admin)
  - `PATCH /api/cars/:id` (admin)
  - `DELETE /api/cars/:id` (admin)
- Dictionaries:
  - `GET /api/categories`
  - `GET /api/options`
- Bookings:
  - `POST /api/bookings`
  - `GET /api/bookings` (admin)
  - `GET /api/bookings/my`
  - `PATCH /api/bookings/:id/cancel`
  - `PATCH /api/bookings/:id/status` (admin)
- Analytics:
  - `GET /api/analytics/revenue` (admin)

## Frontend Demo Flows

- Catalog + filters: `/catalog`
- Favorites: `/favorites`
- Auth: `/auth`
- Booking form + my bookings: `/bookings`
- Admin CRUD + booking status + revenue: `/admin`

## Notes

- Trigger `trg_sync_car_status` updates `Cars.status` based on booking status transitions.
- Existing frontend card schema is preserved by API mapping (`make`, `model`, `rentalPrice`, etc.).

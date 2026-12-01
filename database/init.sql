BEGIN;

DROP TABLE IF EXISTS "Payments" CASCADE;
DROP TABLE IF EXISTS "BookingOptions" CASCADE;
DROP TABLE IF EXISTS "Bookings" CASCADE;
DROP TABLE IF EXISTS "ExtraOptions" CASCADE;
DROP TABLE IF EXISTS "Cars" CASCADE;
DROP TABLE IF EXISTS "CarCategories" CASCADE;
DROP TABLE IF EXISTS "Users" CASCADE;

DROP TYPE IF EXISTS user_role CASCADE;
DROP TYPE IF EXISTS transmission_type CASCADE;
DROP TYPE IF EXISTS fuel_kind CASCADE;
DROP TYPE IF EXISTS car_state CASCADE;
DROP TYPE IF EXISTS booking_state CASCADE;
DROP TYPE IF EXISTS pay_method CASCADE;
DROP TYPE IF EXISTS pay_state CASCADE;

CREATE TYPE user_role AS ENUM ('client', 'admin');
CREATE TYPE transmission_type AS ENUM ('automatic', 'manual');
CREATE TYPE fuel_kind AS ENUM ('petrol', 'diesel', 'hybrid', 'electric');
CREATE TYPE car_state AS ENUM ('available', 'rented', 'maintenance');
CREATE TYPE booking_state AS ENUM ('pending', 'confirmed', 'active', 'completed', 'cancelled');
CREATE TYPE pay_method AS ENUM ('card', 'cash', 'transfer');
CREATE TYPE pay_state AS ENUM ('pending', 'paid', 'refunded');

CREATE TABLE "Users" (
  id BIGSERIAL PRIMARY KEY,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(30) NOT NULL UNIQUE,
  driver_license VARCHAR(50) NOT NULL UNIQUE,
  role user_role NOT NULL DEFAULT 'client',
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE "CarCategories" (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  min_experience INTEGER NOT NULL DEFAULT 0 CHECK (min_experience >= 0)
);

CREATE TABLE "Cars" (
  id BIGSERIAL PRIMARY KEY,
  category_id BIGINT NOT NULL REFERENCES "CarCategories"(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  brand VARCHAR(100) NOT NULL,
  model VARCHAR(100) NOT NULL,
  year INTEGER NOT NULL CHECK (year >= 2000),
  license_plate VARCHAR(20) NOT NULL UNIQUE,
  vin VARCHAR(17) NOT NULL UNIQUE,
  transmission transmission_type NOT NULL,
  fuel_type fuel_kind NOT NULL,
  seats INTEGER NOT NULL CHECK (seats > 0),
  daily_rate NUMERIC(10, 2) NOT NULL CHECK (daily_rate > 0),
  image_url TEXT,
  status car_state NOT NULL DEFAULT 'available',
  rental_company VARCHAR(150) NOT NULL,
  address TEXT NOT NULL,
  mileage INTEGER NOT NULL CHECK (mileage >= 0),
  fuel_consumption VARCHAR(50),
  engine_size VARCHAR(50),
  description TEXT,
  accessories TEXT[] NOT NULL DEFAULT '{}',
  functionalities TEXT[] NOT NULL DEFAULT '{}',
  rental_conditions TEXT NOT NULL
);

CREATE TABLE "Bookings" (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES "Users"(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  car_id BIGINT NOT NULL REFERENCES "Cars"(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  pickup_location VARCHAR(255) NOT NULL,
  dropoff_location VARCHAR(255) NOT NULL,
  total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
  status booking_state NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CHECK (end_date > start_date)
);

CREATE TABLE "ExtraOptions" (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL UNIQUE,
  description TEXT,
  daily_price NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (daily_price >= 0)
);

CREATE TABLE "BookingOptions" (
  booking_id BIGINT NOT NULL REFERENCES "Bookings"(id) ON UPDATE CASCADE ON DELETE CASCADE,
  option_id BIGINT NOT NULL REFERENCES "ExtraOptions"(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  PRIMARY KEY (booking_id, option_id)
);

CREATE TABLE "Payments" (
  id BIGSERIAL PRIMARY KEY,
  booking_id BIGINT NOT NULL REFERENCES "Bookings"(id) ON UPDATE CASCADE ON DELETE CASCADE,
  amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  payment_date TIMESTAMP NOT NULL DEFAULT NOW(),
  payment_method pay_method NOT NULL,
  status pay_state NOT NULL DEFAULT 'pending'
);

CREATE INDEX idx_cars_status_rate ON "Cars"(status, daily_rate);
CREATE INDEX idx_cars_category ON "Cars"(category_id);
CREATE INDEX idx_bookings_car_dates ON "Bookings"(car_id, start_date, end_date);
CREATE INDEX idx_bookings_user ON "Bookings"(user_id);

CREATE OR REPLACE FUNCTION sync_car_status_on_booking()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.status = 'active' THEN
    UPDATE "Cars"
    SET status = 'rented'
    WHERE id = NEW.car_id;
  ELSIF TG_OP = 'UPDATE' AND OLD.status = 'active' AND NEW.status IN ('completed', 'cancelled') THEN
    UPDATE "Cars"
    SET status = 'available'
    WHERE id = NEW.car_id;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_sync_car_status
AFTER INSERT OR UPDATE OF status ON "Bookings"
FOR EACH ROW
EXECUTE FUNCTION sync_car_status_on_booking();

INSERT INTO "CarCategories" (name, description, min_experience)
VALUES
  ('Економ', 'Бюджетні авто для міста', 0),
  ('Комфорт', 'Зручні авто для щоденних та міжміських поїздок', 1),
  ('Бізнес', 'Преміальні седани для ділових поїздок', 2),
  ('Позашляховик', 'SUV для подорожей та складніших дорожніх умов', 2);

INSERT INTO "Users" (
  first_name,
  last_name,
  email,
  password_hash,
  phone,
  driver_license,
  role
)
VALUES
  ('Admin', 'User', 'admin@rental.local', '$2a$10$z5w0gJmSlQGQfYs7DzEscuXNaEEApSKgXauuQ7Xe8u21.AAb7vGye', '+380990000001', 'AD-111111', 'admin'),
  ('Client', 'User', 'client@rental.local', '$2a$10$z5w0gJmSlQGQfYs7DzEscuXNaEEApSKgXauuQ7Xe8u21.AAb7vGye', '+380990000002', 'CL-222222', 'client');

INSERT INTO "Cars" (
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
)
VALUES
  (4, 'BMW', 'X5', 2019, 'AA1001BM', 'WBAKS410X0L123001', 'automatic', 'diesel', 5, 95.00, '/cars/bmw-x5.jpg', 'available', 'AutoRent Premium', 'Ukraine, Kyiv, Velyka Vasylkivska 12', 42000, '9.3 L/100km', '3.0L', 'Comfortable premium SUV with all-wheel drive and modern safety systems.', ARRAY['Bluetooth', 'Panoramic Roof', 'Parking Sensors'], ARRAY['Cruise control', 'Navigation', 'Rear camera'], 'Minimum age: 21\nValid driving license\nSecurity deposit required'),
  (3, 'Audi', 'A6', 2018, 'AA1002AU', 'WAUZZZ4G0JN123002', 'automatic', 'petrol', 5, 80.00, '/cars/audi-a6.jpg', 'available', 'DriveUA', 'Ukraine, Lviv, Shevchenka 44', 51000, '7.8 L/100km', '2.0L', 'Executive sedan with smooth ride and high-quality interior for city and highway.', ARRAY['Heated seats', 'Apple CarPlay', 'LED headlights'], ARRAY['Lane assist', 'Navigation', 'Dual-zone climate'], 'Minimum age: 21\nValid driving license\nNo smoking in car'),
  (2, 'Toyota', 'Camry', 2020, 'AA1003TC', 'JTNB11HK0L3123003', 'automatic', 'hybrid', 5, 65.00, '/cars/toyota-camry.jpg', 'available', 'City Wheels', 'Ukraine, Odesa, Deribasivska 8', 36000, '6.9 L/100km', '2.5L', 'Reliable business sedan with low fuel consumption and spacious cabin.', ARRAY['Bluetooth', 'USB', 'Keyless entry'], ARRAY['Adaptive cruise', 'Rear camera', 'Emergency braking'], 'Minimum age: 20\nValid driving license\nSecurity deposit required'),
  (3, 'Mercedes-Benz', 'C-Class', 2021, 'AA1004MC', 'WDD2050481R123004', 'automatic', 'petrol', 5, 90.00, '/cars/mercedes-c-class.jpg', 'available', 'Prime Cars', 'Ukraine, Dnipro, Yavornytskoho 17', 28000, '7.2 L/100km', '2.0L', 'Stylish premium sedan with advanced comfort and infotainment features.', ARRAY['Ambient lights', 'Leather seats', 'Wireless charging'], ARRAY['Blind spot assist', 'Navigation', 'Parking assist'], 'Minimum age: 23\nValid driving license\nNo pets allowed'),
  (2, 'Volkswagen', 'Passat', 2017, 'AA1005VP', 'WVWZZZ3CZHE123005', 'manual', 'diesel', 5, 55.00, '/cars/volkswagen-passat.jpg', 'available', 'Rent & Go', 'Ukraine, Kharkiv, Sumska 90', 67000, '6.7 L/100km', '1.8L', 'Practical and spacious sedan suitable for family and business trips.', ARRAY['ABS', 'Bluetooth', 'Isofix'], ARRAY['Rear camera', 'Cruise control', 'Start-stop system'], 'Minimum age: 21\nValid driving license\nFuel policy full-to-full'),
  (3, 'Tesla', 'Model 3', 2022, 'AA1006TM', '5YJ3E1EA8NF123006', 'automatic', 'electric', 5, 110.00, '/cars/tesla-model-3.jpg', 'available', 'EcoDrive', 'Ukraine, Kyiv, Saksahanskoho 55', 19000, '16 kWh/100km', 'Electric', 'Fully electric sedan with instant acceleration and modern autopilot features.', ARRAY['Glass roof', 'Premium audio', 'Phone key'], ARRAY['Autopilot', 'Navigation', 'Fast charging support'], 'Minimum age: 25\nValid driving license\nSecurity deposit required'),
  (1, 'Ford', 'Focus', 2019, 'AA1007FF', 'WF0NXXGCHNKG12307', 'manual', 'petrol', 5, 45.00, '/cars/ford-focus.jpg', 'available', 'Urban Drive', 'Ukraine, Zaporizhzhia, Sobornyi 111', 54000, '6.1 L/100km', '1.5L', 'Compact hatchback ideal for daily city driving and short road trips.', ARRAY['Bluetooth', 'USB', 'Android Auto'], ARRAY['Cruise control', 'Parking sensors', 'Hill start assist'], 'Minimum age: 20\nValid driving license\nNo smoking in car'),
  (4, 'Nissan', 'Qashqai', 2020, 'AA1008NQ', 'SJNFBAJ11U1230008', 'automatic', 'petrol', 5, 70.00, '/cars/nissan-qashqai.jpg', 'available', 'Family Car Rent', 'Ukraine, Vinnytsia, Soborna 23', 33000, '7.0 L/100km', '2.0L', 'Family crossover with comfortable suspension and practical trunk space.', ARRAY['Panoramic roof', 'Heated seats', 'Keyless entry'], ARRAY['360 camera', 'Lane assist', 'Cruise control'], 'Minimum age: 21\nValid driving license\nFuel policy full-to-full'),
  (2, 'Hyundai', 'Elantra', 2021, 'AA1009HE', 'KMHD84LF5MU123009', 'automatic', 'petrol', 5, 58.00, '/cars/hyundai-elantra.jpg', 'available', 'City Move', 'Ukraine, Poltava, Yevropeiska 19', 29000, '6.4 L/100km', '1.6L', 'Modern compact sedan with efficient engine and comfortable suspension.', ARRAY['Android Auto', 'Rear camera', 'Bluetooth'], ARRAY['Cruise control', 'Lane keep assist', 'Parking sensors'], 'Minimum age: 20\nValid driving license\nFuel policy full-to-full'),
  (4, 'Kia', 'Sportage', 2021, 'AA1010KS', 'U5YPG81BDML123010', 'automatic', 'diesel', 5, 72.00, '/cars/kia-sportage.jpg', 'available', 'Family Car Rent', 'Ukraine, Rivne, Soborna 41', 31000, '6.8 L/100km', '2.0L', 'Practical crossover with spacious interior and smooth handling.', ARRAY['Heated steering wheel', 'Keyless entry', 'Bluetooth'], ARRAY['Rear camera', 'Cruise control', 'Blind spot warning'], 'Minimum age: 21\nValid driving license\nSecurity deposit required'),
  (4, 'Mazda', 'CX-5', 2022, 'AA1011MC', 'JMZKF4WLA00123011', 'automatic', 'petrol', 5, 85.00, '/cars/mazda-cx-5.jpg', 'available', 'AutoRent Premium', 'Ukraine, Ivano-Frankivsk, Halytska 6', 18000, '7.4 L/100km', '2.5L', 'Dynamic SUV with premium interior materials and responsive steering.', ARRAY['Leather seats', 'Bose audio', 'Apple CarPlay'], ARRAY['Adaptive cruise', 'Lane assist', '360 camera'], 'Minimum age: 23\nValid driving license\nNo smoking in car'),
  (2, 'Skoda', 'Octavia', 2020, 'AA1012SO', 'TMBJG7NE3L0123012', 'manual', 'diesel', 5, 60.00, '/cars/skoda-octavia.jpg', 'available', 'DriveUA', 'Ukraine, Cherkasy, Khreshchatyk 72', 41000, '5.9 L/100km', '2.0L', 'Spacious liftback with excellent trunk capacity and low fuel usage.', ARRAY['ABS', 'Bluetooth', 'Isofix'], ARRAY['Cruise control', 'Rear camera', 'Start-stop system'], 'Minimum age: 21\nValid driving license\nFuel policy full-to-full'),
  (3, 'Audi', 'A6 S line', 2022, 'AA1013AS', 'WAUZZZF20NN123013', 'automatic', 'petrol', 5, 125.00, '/cars/audi-a6.jpg', 'available', 'Prime Cars', 'Ukraine, Kyiv, Antonovycha 18', 14000, '7.6 L/100km', '2.0L', 'Premium sedan with sporty trim, upscale cabin and advanced driver assistance.', ARRAY['Matrix LED', 'Leather seats', 'Wireless Apple CarPlay'], ARRAY['Adaptive cruise', 'Lane assist', '360 camera'], 'Minimum age: 25\nValid driving license\nSecurity deposit required'),
  (3, 'Mercedes-Benz', 'E-Class', 2023, 'AA1014ME', 'W1K2130451A123014', 'automatic', 'petrol', 5, 135.00, '/cars/mercedes-c-class.jpg', 'available', 'AutoRent Premium', 'Ukraine, Lviv, Chornovola 27', 9000, '7.1 L/100km', '2.0L', 'Executive class sedan focused on comfort, safety and premium ride quality.', ARRAY['Burmester audio', 'Ambient lights', 'Heated seats'], ARRAY['Parking assist', 'Blind spot assist', 'Navigation'], 'Minimum age: 25\nValid driving license\nSecurity deposit required'),
  (3, 'Tesla', 'Model 3 Long Range', 2023, 'AA1015TL', '5YJ3E7EA2PF123015', 'automatic', 'electric', 5, 140.00, '/cars/tesla-model-3.jpg', 'available', 'EcoDrive Premium', 'Ukraine, Dnipro, Sicheslavska Naberezhna 11', 7000, '15 kWh/100km', 'Electric', 'Long-range electric premium sedan with advanced autopilot features.', ARRAY['Premium audio', 'Glass roof', 'Heated seats'], ARRAY['Autopilot', 'Fast charging', 'Navigation'], 'Minimum age: 25\nValid driving license\nSecurity deposit required'),
  (3, 'BMW', '5 Series', 2022, 'AA1016B5', 'WBA53BJ0XNC123016', 'automatic', 'diesel', 5, 130.00, '/cars/bmw-x5.jpg', 'available', 'AutoRent Premium', 'Ukraine, Odesa, Hretska 14', 12000, '6.8 L/100km', '3.0L', 'Business-class sedan with dynamic handling and premium interior materials.', ARRAY['Head-up display', 'Leather seats', 'Adaptive headlights'], ARRAY['Adaptive cruise', 'Lane keep assist', 'Rear camera'], 'Minimum age: 25\nValid driving license\nSecurity deposit required');

INSERT INTO "ExtraOptions" (name, description, daily_price)
VALUES
  ('Child seat', 'Дитяче крісло для безпечного перевезення дитини', 8.00),
  ('Full insurance', 'Повне страхування без франшизи', 25.00),
  ('GPS navigator', 'Портативний GPS-навігатор', 6.00);

INSERT INTO "Bookings" (
  user_id,
  car_id,
  start_date,
  end_date,
  pickup_location,
  dropoff_location,
  total_price,
  status
)
VALUES
  (2, 1, '2026-12-02', '2026-12-06', 'Kyiv Downtown Office', 'Kyiv Downtown Office', 428.00, 'confirmed'),
  (2, 3, '2026-11-20', '2026-11-24', 'Odesa Airport', 'Odesa Airport', 308.00, 'completed'),
  (2, 8, '2026-12-10', '2026-12-15', 'Vinnytsia Station', 'Vinnytsia Station', 380.00, 'pending');

INSERT INTO "BookingOptions" (booking_id, option_id, quantity)
VALUES
  (1, 1, 1),
  (1, 2, 1),
  (2, 3, 1),
  (3, 1, 1);

INSERT INTO "Payments" (booking_id, amount, payment_method, status)
VALUES
  (1, 428.00, 'card', 'paid'),
  (2, 308.00, 'transfer', 'paid'),
  (3, 380.00, 'cash', 'pending');

COMMIT;

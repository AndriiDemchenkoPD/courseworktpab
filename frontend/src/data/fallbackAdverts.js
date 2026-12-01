import bmwX5 from '../images/cars/bmw-x5.jpg';
import audiA6 from '../images/cars/audi-a6.jpg';
import toyotaCamry from '../images/cars/toyota-camry.jpg';
import mercedesCClass from '../images/cars/mercedes-c-class.jpg';
import volkswagenPassat from '../images/cars/volkswagen-passat.jpg';
import teslaModel3 from '../images/cars/tesla-model-3.jpg';
import fordFocus from '../images/cars/ford-focus.jpg';
import nissanQashqai from '../images/cars/nissan-qashqai.jpg';
import hyundaiElantra from '../images/cars/hyundai-elantra.jpg';
import kiaSportage from '../images/cars/kia-sportage.jpg';
import skodaOctavia from '../images/cars/skoda-octavia.jpg';
import mazdaCx5 from '../images/cars/mazda-cx-5.jpg';

const modelImageMap = {
  BMW_X5: bmwX5,
  Audi_A6: audiA6,
  Toyota_Camry: toyotaCamry,
  'Mercedes-Benz_C-Class': mercedesCClass,
  Volkswagen_Passat: volkswagenPassat,
  'Tesla_Model 3': teslaModel3,
  Ford_Focus: fordFocus,
  Nissan_Qashqai: nissanQashqai,
  Hyundai_Elantra: hyundaiElantra,
  Kia_Sportage: kiaSportage,
  Skoda_Octavia: skodaOctavia,
  'Mazda_CX-5': mazdaCx5,
};

const getCarImage = (make, model) => modelImageMap[`${make}_${model}`] || bmwX5;

const fallbackAdvertsBase = [
  {
    id: '1',
    year: 2019,
    make: 'BMW',
    model: 'X5',
    type: 'SUV',
    img: getCarImage('BMW', 'X5', 1),
    description:
      'Comfortable premium SUV with all-wheel drive and modern safety systems.',
    fuelConsumption: '9.3 L/100km',
    engineSize: '3.0L',
    accessories: ['Bluetooth', 'Panoramic Roof', 'Parking Sensors'],
    functionalities: ['Cruise control', 'Navigation', 'Rear camera'],
    rentalPrice: '$95',
    rentalCompany: 'AutoRent Premium',
    address: 'Ukraine, Kyiv, Velyka Vasylkivska 12',
    rentalConditions:
      'Minimum age: 21\nValid driving license\nSecurity deposit required',
    mileage: 42000,
  },
  {
    id: '2',
    year: 2018,
    make: 'Audi',
    model: 'A6',
    type: 'Sedan',
    img: getCarImage('Audi', 'A6', 2),
    description:
      'Executive sedan with smooth ride and high-quality interior for city and highway.',
    fuelConsumption: '7.8 L/100km',
    engineSize: '2.0L',
    accessories: ['Heated seats', 'Apple CarPlay', 'LED headlights'],
    functionalities: ['Lane assist', 'Navigation', 'Dual-zone climate'],
    rentalPrice: '$80',
    rentalCompany: 'DriveUA',
    address: 'Ukraine, Lviv, Shevchenka 44',
    rentalConditions:
      'Minimum age: 21\nValid driving license\nNo smoking in car',
    mileage: 51000,
  },
  {
    id: '3',
    year: 2020,
    make: 'Toyota',
    model: 'Camry',
    type: 'Sedan',
    img: getCarImage('Toyota', 'Camry', 3),
    description:
      'Reliable business sedan with low fuel consumption and spacious cabin.',
    fuelConsumption: '6.9 L/100km',
    engineSize: '2.5L',
    accessories: ['Bluetooth', 'USB', 'Keyless entry'],
    functionalities: ['Adaptive cruise', 'Rear camera', 'Emergency braking'],
    rentalPrice: '$65',
    rentalCompany: 'City Wheels',
    address: 'Ukraine, Odesa, Deribasivska 8',
    rentalConditions:
      'Minimum age: 20\nValid driving license\nSecurity deposit required',
    mileage: 36000,
  },
  {
    id: '4',
    year: 2021,
    make: 'Mercedes-Benz',
    model: 'C-Class',
    type: 'Sedan',
    img: getCarImage('Mercedes-Benz', 'C-Class', 4),
    description:
      'Stylish premium sedan with advanced comfort and infotainment features.',
    fuelConsumption: '7.2 L/100km',
    engineSize: '2.0L',
    accessories: ['Ambient lights', 'Leather seats', 'Wireless charging'],
    functionalities: ['Blind spot assist', 'Navigation', 'Parking assist'],
    rentalPrice: '$90',
    rentalCompany: 'Prime Cars',
    address: 'Ukraine, Dnipro, Yavornytskoho 17',
    rentalConditions: 'Minimum age: 23\nValid driving license\nNo pets allowed',
    mileage: 28000,
  },
  {
    id: '5',
    year: 2017,
    make: 'Volkswagen',
    model: 'Passat',
    type: 'Sedan',
    img: getCarImage('Volkswagen', 'Passat', 5),
    description:
      'Practical and spacious sedan suitable for family and business trips.',
    fuelConsumption: '6.7 L/100km',
    engineSize: '1.8L',
    accessories: ['ABS', 'Bluetooth', 'Isofix'],
    functionalities: ['Rear camera', 'Cruise control', 'Start-stop system'],
    rentalPrice: '$55',
    rentalCompany: 'Rent & Go',
    address: 'Ukraine, Kharkiv, Sumska 90',
    rentalConditions:
      'Minimum age: 21\nValid driving license\nFuel policy full-to-full',
    mileage: 67000,
  },
  {
    id: '6',
    year: 2022,
    make: 'Tesla',
    model: 'Model 3',
    type: 'Sedan',
    img: getCarImage('Tesla', 'Model 3', 6),
    description:
      'Fully electric sedan with instant acceleration and modern autopilot features.',
    fuelConsumption: '16 kWh/100km',
    engineSize: 'Electric',
    accessories: ['Glass roof', 'Premium audio', 'Phone key'],
    functionalities: ['Autopilot', 'Navigation', 'Fast charging support'],
    rentalPrice: '$110',
    rentalCompany: 'EcoDrive',
    address: 'Ukraine, Kyiv, Saksahanskoho 55',
    rentalConditions:
      'Minimum age: 25\nValid driving license\nSecurity deposit required',
    mileage: 19000,
  },
  {
    id: '7',
    year: 2019,
    make: 'Ford',
    model: 'Focus',
    type: 'Hatchback',
    img: getCarImage('Ford', 'Focus', 7),
    description:
      'Compact hatchback ideal for daily city driving and short road trips.',
    fuelConsumption: '6.1 L/100km',
    engineSize: '1.5L',
    accessories: ['Bluetooth', 'USB', 'Android Auto'],
    functionalities: ['Cruise control', 'Parking sensors', 'Hill start assist'],
    rentalPrice: '$45',
    rentalCompany: 'Urban Drive',
    address: 'Ukraine, Zaporizhzhia, Sobornyi 111',
    rentalConditions:
      'Minimum age: 20\nValid driving license\nNo smoking in car',
    mileage: 54000,
  },
  {
    id: '8',
    year: 2020,
    make: 'Nissan',
    model: 'Qashqai',
    type: 'SUV',
    img: getCarImage('Nissan', 'Qashqai', 8),
    description:
      'Family crossover with comfortable suspension and practical trunk space.',
    fuelConsumption: '7.0 L/100km',
    engineSize: '2.0L',
    accessories: ['Panoramic roof', 'Heated seats', 'Keyless entry'],
    functionalities: ['360 camera', 'Lane assist', 'Cruise control'],
    rentalPrice: '$70',
    rentalCompany: 'Family Car Rent',
    address: 'Ukraine, Vinnytsia, Soborna 23',
    rentalConditions:
      'Minimum age: 21\nValid driving license\nFuel policy full-to-full',
    mileage: 33000,
  },
  {
    id: '9',
    year: 2018,
    make: 'Hyundai',
    model: 'Elantra',
    type: 'Sedan',
    img: getCarImage('Hyundai', 'Elantra', 9),
    description:
      'Efficient sedan with balanced handling and practical interior layout.',
    fuelConsumption: '6.5 L/100km',
    engineSize: '1.6L',
    accessories: ['Bluetooth', 'Air conditioning', 'USB'],
    functionalities: ['Rear camera', 'Cruise control', 'Parking sensors'],
    rentalPrice: '$50',
    rentalCompany: 'EasyRide',
    address: 'Ukraine, Poltava, Yevropeiska 15',
    rentalConditions:
      'Minimum age: 20\nValid driving license\nSecurity deposit required',
    mileage: 61000,
  },
  {
    id: '10',
    year: 2021,
    make: 'Kia',
    model: 'Sportage',
    type: 'SUV',
    img: getCarImage('Kia', 'Sportage', 10),
    description:
      'Modern crossover with strong safety package and smooth automatic gearbox.',
    fuelConsumption: '7.4 L/100km',
    engineSize: '2.0L',
    accessories: ['Heated steering wheel', 'Apple CarPlay', 'LED lights'],
    functionalities: ['Lane keeping assist', 'Rear camera', 'Navigation'],
    rentalPrice: '$72',
    rentalCompany: 'RoadHub',
    address: 'Ukraine, Ivano-Frankivsk, Nezalezhnosti 64',
    rentalConditions: 'Minimum age: 21\nValid driving license\nNo pets allowed',
    mileage: 29000,
  },
  {
    id: '11',
    year: 2019,
    make: 'Skoda',
    model: 'Octavia',
    type: 'Sedan',
    img: getCarImage('Skoda', 'Octavia', 11),
    description:
      'Large trunk and comfortable interior, perfect for long-distance trips.',
    fuelConsumption: '6.3 L/100km',
    engineSize: '1.6L',
    accessories: ['Bluetooth', 'Dual-zone climate', 'Isofix'],
    functionalities: ['Cruise control', 'Parking assist', 'Start-stop system'],
    rentalPrice: '$58',
    rentalCompany: 'Travel Rent',
    address: 'Ukraine, Ternopil, Ruska 40',
    rentalConditions:
      'Minimum age: 20\nValid driving license\nFuel policy full-to-full',
    mileage: 48000,
  },
  {
    id: '12',
    year: 2022,
    make: 'Mazda',
    model: 'CX-5',
    type: 'SUV',
    img: getCarImage('Mazda', 'CX-5', 12),
    description:
      'Sporty crossover with responsive steering and premium cabin materials.',
    fuelConsumption: '7.6 L/100km',
    engineSize: '2.5L',
    accessories: ['Bose audio', 'Leather seats', 'Sunroof'],
    functionalities: ['Adaptive cruise', 'Blind spot monitoring', '360 camera'],
    rentalPrice: '$88',
    rentalCompany: 'Select Cars',
    address: 'Ukraine, Uzhhorod, Korzo 7',
    rentalConditions:
      'Minimum age: 23\nValid driving license\nSecurity deposit required',
    mileage: 22000,
  },
];

export const fallbackAdverts = fallbackAdvertsBase.map(advert => ({
  ...advert,
  img: getCarImage(advert.make, advert.model),
}));

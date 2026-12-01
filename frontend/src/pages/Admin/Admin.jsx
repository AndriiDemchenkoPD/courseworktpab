import { useCallback, useEffect, useState } from 'react';
import NavBar from 'components/NavBar/NavBar';
import { apiRequest, getAuthUser } from 'api/client';
import { useGetCategoriesQuery } from 'redux/operations';
import {
  Actions,
  AnalyticsGrid,
  Card,
  FormGrid,
  Grid,
  HeaderRow,
  Hint,
  Input,
  Label,
  LightButton,
  Message,
  NumberInput,
  Page,
  SectionTitle,
  Select,
  SmallButton,
  StatCard,
  StatusSelect,
  Table,
  TableWrap,
  Title,
} from './Admin.styled';

const emptyCar = {
  category_id: 1,
  brand: '',
  model: '',
  year: 2020,
  license_plate: '',
  vin: '',
  transmission: 'automatic',
  fuel_type: 'petrol',
  seats: 5,
  daily_rate: 60,
  image_url: '/cars/bmw-x5.jpg',
  status: 'available',
  rental_company: 'Demo Company',
  address: 'Ukraine, Kyiv, Demo 1',
  mileage: 10000,
  fuel_consumption: '7.0 L/100km',
  engine_size: '2.0L',
  description: 'Demo description',
  accessories: ['Bluetooth'],
  functionalities: ['Navigation'],
  rental_conditions: 'Minimum age: 21\nValid driving license',
};

export default function Admin() {
  const authUser = getAuthUser();
  const { data: categories = [] } = useGetCategoriesQuery();
  const [cars, setCars] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [revenue, setRevenue] = useState([]);
  const [carForm, setCarForm] = useState(emptyCar);
  const [message, setMessage] = useState('');
  const [carEdits, setCarEdits] = useState({});

  const loadData = useCallback(async () => {
    try {
      const [carsPayload, bookingsPayload, revenuePayload] = await Promise.all([
        apiRequest('/cars?page=1&limit=100'),
        apiRequest('/bookings'),
        apiRequest('/analytics/revenue'),
      ]);

      setCars(carsPayload.items || []);
      setBookings(bookingsPayload);
      setRevenue(revenuePayload);

      setCarEdits(
        (carsPayload.items || []).reduce((acc, car) => {
          acc[car.id] = {
            daily_rate: Number(String(car.rentalPrice).replace('$', '')),
            status: car.status,
          };
          return acc;
        }, {})
      );
    } catch (error) {
      setMessage(error.message);
    }
  }, []);

  useEffect(() => {
    if (authUser?.role === 'admin') {
      loadData();
    }
  }, [authUser?.role, loadData]);

  const createCar = async event => {
    event.preventDefault();
    setMessage('');

    try {
      await apiRequest('/cars', {
        method: 'POST',
        body: JSON.stringify(carForm),
      });
      setCarForm(emptyCar);
      setMessage('Car created');
      loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const deleteCar = async id => {
    try {
      await apiRequest(`/cars/${id}`, { method: 'DELETE' });
      loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const updateCar = async id => {
    const edit = carEdits[id];
    if (!edit) {
      return;
    }

    try {
      await apiRequest(`/cars/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          daily_rate: Number(edit.daily_rate),
          status: edit.status,
        }),
      });
      setMessage(`Car #${id} updated`);
      loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const setBookingStatus = async (id, status) => {
    try {
      await apiRequest(`/bookings/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  if (!authUser || authUser.role !== 'admin') {
    return (
      <>
        <NavBar />
        <Page>
          <h2>Admin</h2>
          <p>Admin role required. Login as admin@rental.local / password.</p>
        </Page>
      </>
    );
  }

  const totalRevenue = revenue.reduce(
    (sum, item) => sum + Number(item.total_revenue || 0),
    0
  );
  const activeRentals = bookings.filter(
    item => item.status === 'active'
  ).length;
  const topCars = [...revenue]
    .sort((a, b) => Number(b.total_revenue) - Number(a.total_revenue))
    .slice(0, 3);

  return (
    <>
      <NavBar />
      <Page>
        <HeaderRow>
          <Title>Admin Panel</Title>
          <LightButton type="button" onClick={loadData}>
            Refresh data
          </LightButton>
        </HeaderRow>
        {message && <Message>{message}</Message>}

        <Grid>
          <Card>
            <SectionTitle>Create car</SectionTitle>
            <FormGrid onSubmit={createCar}>
              <Label>
                Brand
                <Input
                  placeholder="BMW"
                  value={carForm.brand}
                  onChange={e =>
                    setCarForm(prev => ({ ...prev, brand: e.target.value }))
                  }
                  required
                />
              </Label>
              <Label>
                Model
                <Input
                  placeholder="X5"
                  value={carForm.model}
                  onChange={e =>
                    setCarForm(prev => ({ ...prev, model: e.target.value }))
                  }
                  required
                />
              </Label>
              <Label>
                Category
                <Select
                  value={carForm.category_id}
                  onChange={e =>
                    setCarForm(prev => ({
                      ...prev,
                      category_id: Number(e.target.value),
                    }))
                  }
                >
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </Select>
              </Label>
              <Label>
                License plate
                <Input
                  placeholder="AA1234BB"
                  value={carForm.license_plate}
                  onChange={e =>
                    setCarForm(prev => ({
                      ...prev,
                      license_plate: e.target.value,
                    }))
                  }
                  required
                />
              </Label>
              <Label>
                VIN
                <Input
                  placeholder="17 chars"
                  value={carForm.vin}
                  onChange={e =>
                    setCarForm(prev => ({ ...prev, vin: e.target.value }))
                  }
                  required
                />
              </Label>
              <Label>
                Daily rate
                <Input
                  type="number"
                  value={carForm.daily_rate}
                  onChange={e =>
                    setCarForm(prev => ({
                      ...prev,
                      daily_rate: Number(e.target.value),
                    }))
                  }
                  required
                />
              </Label>
              <Label>
                Image URL
                <Input
                  placeholder="/cars/bmw-x5.jpg"
                  value={carForm.image_url}
                  onChange={e =>
                    setCarForm(prev => ({ ...prev, image_url: e.target.value }))
                  }
                />
              </Label>
              <SmallButton type="submit">Create</SmallButton>
            </FormGrid>
          </Card>

          <Card>
            <SectionTitle>Cars (edit price/status + delete)</SectionTitle>
            <TableWrap>
              <Table>
                <thead>
                  <tr>
                    <th>Car</th>
                    <th>Price / day</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cars.map(car => (
                    <tr key={car.id}>
                      <td>
                        {car.make} {car.model}
                      </td>
                      <td>
                        <NumberInput
                          type="number"
                          value={carEdits[car.id]?.daily_rate ?? ''}
                          onChange={e =>
                            setCarEdits(prev => ({
                              ...prev,
                              [car.id]: {
                                ...prev[car.id],
                                daily_rate: Number(e.target.value),
                              },
                            }))
                          }
                        />
                      </td>
                      <td>
                        <StatusSelect
                          value={carEdits[car.id]?.status || 'available'}
                          onChange={e =>
                            setCarEdits(prev => ({
                              ...prev,
                              [car.id]: {
                                ...prev[car.id],
                                status: e.target.value,
                              },
                            }))
                          }
                        >
                          <option value="available">available</option>
                          <option value="rented">rented</option>
                          <option value="maintenance">maintenance</option>
                        </StatusSelect>
                      </td>
                      <td>
                        <Actions>
                          <SmallButton
                            type="button"
                            onClick={() => updateCar(car.id)}
                          >
                            Save
                          </SmallButton>
                          <SmallButton
                            danger
                            type="button"
                            onClick={() => deleteCar(car.id)}
                          >
                            Delete
                          </SmallButton>
                        </Actions>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </TableWrap>
          </Card>

          <Card>
            <SectionTitle>
              Bookings status control (DB trigger demo)
            </SectionTitle>
            <Hint>
              Змінюйте статус на active/completed/cancelled, щоб
              продемонструвати роботу тригера синхронізації статусу авто в БД.
            </Hint>
            <TableWrap>
              <Table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Car</th>
                    <th>Client</th>
                    <th>Period</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(item => (
                    <tr key={item.id}>
                      <td>#{item.id}</td>
                      <td>
                        {item.brand} {item.model}
                      </td>
                      <td>
                        {item.first_name} {item.last_name}
                      </td>
                      <td>
                        {item.start_date} - {item.end_date}
                      </td>
                      <td>
                        <StatusSelect
                          value={item.status}
                          onChange={e =>
                            setBookingStatus(item.id, e.target.value)
                          }
                        >
                          <option value="pending">pending</option>
                          <option value="confirmed">confirmed</option>
                          <option value="active">active</option>
                          <option value="completed">completed</option>
                          <option value="cancelled">cancelled</option>
                        </StatusSelect>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </TableWrap>
          </Card>

          <Card>
            <SectionTitle>Revenue analytics</SectionTitle>
            <AnalyticsGrid>
              <StatCard>
                <h4>Total revenue</h4>
                <p>${totalRevenue.toFixed(2)}</p>
              </StatCard>
              <StatCard>
                <h4>Active rentals</h4>
                <p>{activeRentals}</p>
              </StatCard>
              <StatCard>
                <h4>Total bookings</h4>
                <p>{bookings.length}</p>
              </StatCard>
            </AnalyticsGrid>

            <SectionTitle style={{ marginTop: '16px' }}>
              Top cars by revenue
            </SectionTitle>
            <TableWrap>
              <Table>
                <thead>
                  <tr>
                    <th>Car</th>
                    <th>Rentals</th>
                    <th>Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {topCars.map(item => (
                    <tr key={item.car_id}>
                      <td>
                        {item.brand} {item.model}
                      </td>
                      <td>{item.rentals_count}</td>
                      <td>${item.total_revenue}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </TableWrap>
          </Card>
        </Grid>
      </Page>
    </>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import NavBar from 'components/NavBar/NavBar';
import { useGetAdvertsQuery, useGetOptionsQuery } from 'redux/operations';
import { apiRequest, getAuthUser } from 'api/client';
import {
  AuthPrompt,
  BookingCard,
  BookingHeader,
  BookingList,
  CancelButton,
  Card,
  CarPreview,
  CarPreviewBody,
  CarPreviewImage,
  Form,
  Grid,
  Input,
  Label,
  Message,
  OptionCard,
  OptionsGrid,
  Page,
  SectionTitle,
  Select,
  StatusBadge,
  SubmitButton,
  SummaryItem,
  SummaryTotal,
  Title,
} from './Bookings.styled';

const statusTheme = {
  pending: { color: '#9c6b00', bg: 'rgba(245, 158, 11, 0.18)' },
  confirmed: { color: '#0b44cd', bg: 'rgba(52, 112, 255, 0.18)' },
  active: { color: '#0b7d2f', bg: 'rgba(16, 185, 129, 0.18)' },
  completed: { color: '#4b5563', bg: 'rgba(107, 114, 128, 0.18)' },
  cancelled: { color: '#b91c1c', bg: 'rgba(239, 68, 68, 0.18)' },
};

const formatDate = isoDate => {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return date.toLocaleDateString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

const getDaysBetween = (startDate, endDate) => {
  if (!startDate || !endDate) {
    return 0;
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
};

export default function Bookings() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const authUser = getAuthUser();
  const { data: cars = [] } = useGetAdvertsQuery();
  const { data: options = [] } = useGetOptionsQuery();

  const [myBookings, setMyBookings] = useState([]);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    car_id: '',
    start_date: '',
    end_date: '',
    pickup_location: 'Kyiv Downtown Office',
    dropoff_location: 'Kyiv Downtown Office',
    payment_method: 'card',
    options: [],
  });

  const selectedCar = cars.find(car => String(car.id) === String(form.car_id));
  const dailyRate = selectedCar
    ? Number(String(selectedCar.rentalPrice).replace('$', ''))
    : 0;
  const selectedOptionsDailyTotal = form.options.reduce((total, selected) => {
    const option = options.find(item => item.id === selected.option_id);
    if (!option) {
      return total;
    }

    return total + Number(option.daily_price) * Number(selected.quantity || 1);
  }, 0);

  const rentalDays = getDaysBetween(form.start_date, form.end_date);
  const totalPrice = rentalDays * (dailyRate + selectedOptionsDailyTotal);

  useEffect(() => {
    const preselectedId =
      location.state?.carId ||
      location.state?.selectedCarId ||
      searchParams.get('carId');

    if (preselectedId) {
      setForm(prev => ({ ...prev, car_id: String(preselectedId) }));
    }

    if (location.state?.message) {
      setMessage(location.state.message);
    }
  }, [location.state, searchParams]);

  const loadBookings = useCallback(async () => {
    try {
      const payload = await apiRequest('/bookings/my');
      setMyBookings(payload);
    } catch (error) {
      setMessage(error.message);
    }
  }, []);

  useEffect(() => {
    if (authUser) {
      loadBookings();
    }
  }, [authUser, loadBookings]);

  const toggleOption = optionId => {
    setForm(prev => {
      const exists = prev.options.find(item => item.option_id === optionId);
      if (exists) {
        return {
          ...prev,
          options: prev.options.filter(item => item.option_id !== optionId),
        };
      }

      return {
        ...prev,
        options: [...prev.options, { option_id: optionId, quantity: 1 }],
      };
    });
  };

  const submitBooking = async event => {
    event.preventDefault();
    setMessage('');

    try {
      await apiRequest('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          car_id: Number(form.car_id),
        }),
      });
      setMessage('Booking created');
      setForm(prev => ({
        ...prev,
        start_date: '',
        end_date: '',
        options: [],
      }));
      loadBookings();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const cancelBooking = async bookingId => {
    try {
      await apiRequest(`/bookings/${bookingId}/cancel`, {
        method: 'PATCH',
      });
      setMessage(`Booking #${bookingId} cancelled`);
      loadBookings();
    } catch (error) {
      setMessage(error.message);
    }
  };

  if (!authUser) {
    return (
      <>
        <NavBar />
        <AuthPrompt>
          <h2>Bookings</h2>
          <p>Увійдіть у профіль, щоб створювати та керувати бронюваннями.</p>
          <SubmitButton
            type="button"
            onClick={() =>
              navigate('/auth', {
                state: {
                  message: 'Увійдіть або зареєструйтесь, щоб забронювати авто',
                },
              })
            }
          >
            Перейти до входу
          </SubmitButton>
        </AuthPrompt>
      </>
    );
  }

  return (
    <>
      <NavBar />
      <Page>
        <Title>My Bookings</Title>
        <Grid>
          <Card>
            <SectionTitle>Create booking</SectionTitle>
            <Form onSubmit={submitBooking}>
              <Label>
                Автомобіль
                <Select
                  value={form.car_id}
                  onChange={e =>
                    setForm(prev => ({ ...prev, car_id: e.target.value }))
                  }
                  required
                >
                  <option value="">Select car</option>
                  {cars.map(car => (
                    <option key={car.id} value={car.id}>
                      {car.make} {car.model} - {car.rentalPrice}/day
                    </option>
                  ))}
                </Select>
              </Label>
              <Label>
                Дата початку
                <Input
                  type="date"
                  value={form.start_date}
                  onChange={e =>
                    setForm(prev => ({ ...prev, start_date: e.target.value }))
                  }
                  required
                />
              </Label>
              <Label>
                Дата завершення
                <Input
                  type="date"
                  value={form.end_date}
                  onChange={e =>
                    setForm(prev => ({ ...prev, end_date: e.target.value }))
                  }
                  required
                />
              </Label>
              <Label>
                Місце отримання
                <Input
                  placeholder="Kyiv Downtown Office"
                  value={form.pickup_location}
                  onChange={e =>
                    setForm(prev => ({
                      ...prev,
                      pickup_location: e.target.value,
                    }))
                  }
                  required
                />
              </Label>
              <Label>
                Місце повернення
                <Input
                  placeholder="Kyiv Downtown Office"
                  value={form.dropoff_location}
                  onChange={e =>
                    setForm(prev => ({
                      ...prev,
                      dropoff_location: e.target.value,
                    }))
                  }
                  required
                />
              </Label>
              <Label>
                Спосіб оплати
                <Select
                  value={form.payment_method}
                  onChange={e =>
                    setForm(prev => ({
                      ...prev,
                      payment_method: e.target.value,
                    }))
                  }
                >
                  <option value="card">Card</option>
                  <option value="cash">Cash</option>
                  <option value="transfer">Transfer</option>
                </Select>
              </Label>

              <SectionTitle style={{ margin: '4px 0 0' }}>
                Додаткові опції
              </SectionTitle>
              <OptionsGrid>
                {options.map(option => {
                  const selected = form.options.some(
                    item => item.option_id === option.id
                  );
                  return (
                    <OptionCard key={option.id} selected={selected}>
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleOption(option.id)}
                      />
                      {option.name} (+${Number(option.daily_price).toFixed(0)}
                      /day)
                    </OptionCard>
                  );
                })}
              </OptionsGrid>

              <SubmitButton type="submit">Create booking</SubmitButton>
            </Form>
          </Card>

          <Card>
            <SectionTitle>Live Summary</SectionTitle>
            <SummaryItem>
              <span>Days</span>
              <span>{rentalDays}</span>
            </SummaryItem>
            <SummaryItem>
              <span>Car / day</span>
              <span>${dailyRate.toFixed(2)}</span>
            </SummaryItem>
            <SummaryItem>
              <span>Options / day</span>
              <span>${selectedOptionsDailyTotal.toFixed(2)}</span>
            </SummaryItem>
            <SummaryTotal>
              <span>Total</span>
              <span>${totalPrice.toFixed(2)}</span>
            </SummaryTotal>

            {selectedCar ? (
              <CarPreview>
                <CarPreviewImage
                  src={selectedCar.img}
                  alt={`${selectedCar.make} ${selectedCar.model}`}
                />
                <CarPreviewBody>
                  <strong>
                    {selectedCar.make} {selectedCar.model}
                  </strong>
                  <p>{selectedCar.rentalPrice} / day</p>
                </CarPreviewBody>
              </CarPreview>
            ) : null}
          </Card>
        </Grid>

        {message && <Message>{message}</Message>}

        <SectionTitle style={{ marginTop: '20px' }}>
          Booking history
        </SectionTitle>
        <BookingList>
          {myBookings.map(booking => {
            const badge = statusTheme[booking.status] || statusTheme.pending;
            const canCancel = ['pending', 'active', 'confirmed'].includes(
              booking.status
            );
            const days = getDaysBetween(booking.start_date, booking.end_date);

            return (
              <BookingCard key={booking.id}>
                <BookingHeader>
                  <strong>
                    #{booking.id} - {booking.brand} {booking.model}
                  </strong>
                  <StatusBadge color={badge.color} bg={badge.bg}>
                    {booking.status}
                  </StatusBadge>
                </BookingHeader>
                <p>
                  {formatDate(booking.start_date)} -{' '}
                  {formatDate(booking.end_date)} ({days} days)
                </p>
                <p>Total: ${Number(booking.total_price).toFixed(2)}</p>
                <p>Payment: {booking.payment_status || 'pending'}</p>
                {canCancel ? (
                  <CancelButton
                    type="button"
                    onClick={() => cancelBooking(booking.id)}
                  >
                    Cancel booking
                  </CancelButton>
                ) : null}
              </BookingCard>
            );
          })}
        </BookingList>
      </Page>
    </>
  );
}

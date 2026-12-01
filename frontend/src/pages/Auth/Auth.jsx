import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import NavBar from 'components/NavBar/NavBar';
import { apiRequest, setAuth } from 'api/client';
import {
  Card,
  DemoRow,
  Form,
  Hint,
  Input,
  Label,
  Message,
  Page,
  PrimaryButton,
  SecondaryButton,
  SubTitle,
  Title,
} from './Auth.styled';

const initialRegisterState = {
  first_name: '',
  last_name: '',
  email: '',
  password: '',
  phone: '',
  driver_license: '',
};

export default function Auth() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState(initialRegisterState);
  const [message, setMessage] = useState(location.state?.message || '');

  useEffect(() => {
    if (location.state?.message) {
      setMessage(location.state.message);
    }
  }, [location.state]);

  const onChange = event => {
    const { name, value } = event.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const onSubmit = async event => {
    event.preventDefault();
    setMessage('');

    try {
      const payload = isLogin
        ? await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({
              email: form.email,
              password: form.password,
            }),
          })
        : await apiRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify(form),
          });

      setAuth(payload);

      const redirectTo = location.state?.redirectTo;
      const selectedCarId = location.state?.selectedCarId;

      if (redirectTo === '/bookings') {
        navigate('/bookings', {
          state: { carId: selectedCarId || null },
        });
        return;
      }

      setMessage(`Success: ${payload.user.email} (${payload.user.role})`);
      navigate('/bookings');
    } catch (error) {
      setMessage(error.message);
    }
  };

  const demoLogin = async email => {
    setMessage('');
    try {
      const payload = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password: 'password' }),
      });
      setAuth(payload);
      navigate('/bookings', {
        state: { carId: location.state?.selectedCarId || null },
      });
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <>
      <NavBar />
      <Page>
        <Card>
          <Title>{isLogin ? 'Login' : 'Register'}</Title>
          <SubTitle>
            {isLogin
              ? 'Увійдіть у профіль для бронювання та керування замовленнями.'
              : 'Створіть обліковий запис клієнта для оренди авто.'}
          </SubTitle>
          <Form onSubmit={onSubmit}>
            {!isLogin && (
              <>
                <Label>
                  First name
                  <Input
                    name="first_name"
                    placeholder="Andrii"
                    value={form.first_name}
                    onChange={onChange}
                    required
                  />
                </Label>
                <Label>
                  Last name
                  <Input
                    name="last_name"
                    placeholder="Demchenko"
                    value={form.last_name}
                    onChange={onChange}
                    required
                  />
                </Label>
                <Label>
                  Phone
                  <Input
                    name="phone"
                    placeholder="+380XXXXXXXXX"
                    value={form.phone}
                    onChange={onChange}
                    required
                  />
                </Label>
                <Label>
                  Driver license
                  <Input
                    name="driver_license"
                    placeholder="AA-123456"
                    value={form.driver_license}
                    onChange={onChange}
                    required
                  />
                </Label>
              </>
            )}
            <Label>
              Email
              <Input
                name="email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={onChange}
                required
              />
            </Label>
            <Label>
              Password
              <Input
                name="password"
                type="password"
                placeholder="********"
                value={form.password}
                onChange={onChange}
                required
              />
            </Label>
            <PrimaryButton type="submit">
              {isLogin ? 'Login' : 'Register'}
            </PrimaryButton>
            <SecondaryButton
              type="button"
              onClick={() => {
                setIsLogin(prev => !prev);
                setMessage('');
              }}
            >
              {isLogin ? 'Need an account?' : 'Already have an account?'}
            </SecondaryButton>
          </Form>

          <DemoRow>
            <SecondaryButton
              type="button"
              onClick={() => demoLogin('client@rental.local')}
            >
              Увійти як Клієнт
            </SecondaryButton>
            <SecondaryButton
              type="button"
              onClick={() => demoLogin('admin@rental.local')}
            >
              Увійти як Адмін
            </SecondaryButton>
          </DemoRow>

          {message && <Message>{message}</Message>}
          <Hint>Demo password for seeded users: password</Hint>
        </Card>
      </Page>
    </>
  );
}

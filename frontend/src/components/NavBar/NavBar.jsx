import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { clearAuth, getAuthUser } from 'api/client';
import {
  Header,
  Link,
  Nav,
  UserBar,
  UserRole,
  LogoutButton,
} from './NavBar.styled';

export default function NavBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [authUser, setAuthUser] = useState(getAuthUser());

  useEffect(() => {
    setAuthUser(getAuthUser());
  }, [location.pathname]);

  const roleLabel = authUser?.role === 'admin' ? 'Admin' : 'Client';

  return (
    <>
      <Header>
        <Nav>
          <Link to="/">Home</Link>
          <Link to="/catalog">Catalog</Link>
          <Link to="/favorites">Favorites</Link>
          <Link to="/bookings">Bookings</Link>
          <Link to="/auth">Auth</Link>
          <Link to="/admin">Admin</Link>
        </Nav>
        {authUser ? (
          <UserBar>
            <span>{authUser.email}</span>
            <UserRole>{roleLabel}</UserRole>
            <LogoutButton
              type="button"
              onClick={() => {
                clearAuth();
                setAuthUser(null);
                navigate('/auth');
              }}
            >
              Logout
            </LogoutButton>
          </UserBar>
        ) : null}
      </Header>
    </>
  );
}

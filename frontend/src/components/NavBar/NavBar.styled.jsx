import styled from '@emotion/styled';
import { NavLink } from 'react-router-dom';

export const Header = styled.header`
  border-bottom: 1px solid black;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 0 24px;

  width: 100%;
  background-color: #f3f3f2;

  @media screen and (max-width: 1024px) {
    justify-content: center;
    padding: 0 12px;
    flex-direction: column;
  }
`;

export const Nav = styled.nav`
  display: flex;
  gap: 32px;
  flex-wrap: wrap;
  justify-content: center;
`;

export const Link = styled(NavLink)`
  padding-top: 15px;
  padding-bottom: 15px;
  font-family: 'Manrope';
  font-size: 20px;
  font-style: normal;
  font-weight: 600;
  color: #000000;
  text-decoration: none;

  &.active {
    color: #3470ff;
  }
`;

export const UserBar = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: 'Manrope';
  font-size: 14px;
  color: #121417;
  padding-bottom: 6px;
`;

export const UserRole = styled.span`
  background-color: rgba(52, 112, 255, 0.12);
  color: #3470ff;
  font-weight: 700;
  border-radius: 999px;
  padding: 4px 10px;
`;

export const LogoutButton = styled.button`
  border: none;
  border-radius: 10px;
  background-color: #3470ff;
  color: #fff;
  cursor: pointer;
  font-family: 'Manrope';
  font-size: 13px;
  font-weight: 600;
  padding: 6px 12px;

  &:hover {
    background-color: #0b44cd;
  }
`;

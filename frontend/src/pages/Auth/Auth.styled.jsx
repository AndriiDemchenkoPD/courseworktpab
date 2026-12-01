import styled from '@emotion/styled';

export const Page = styled.section`
  padding: 36px 16px 60px;
`;

export const Card = styled.div`
  max-width: 440px;
  margin: 0 auto;
  background-color: #fff;
  border-radius: 14px;
  box-shadow: 0 8px 28px rgba(18, 20, 23, 0.08);
  padding: 24px;
  font-family: 'Manrope';
`;

export const Title = styled.h2`
  margin-bottom: 6px;
  font-size: 28px;
  line-height: 1.2;
  color: #121417;
`;

export const SubTitle = styled.p`
  margin-bottom: 16px;
  color: rgba(18, 20, 23, 0.65);
  font-size: 14px;
`;

export const Form = styled.form`
  display: grid;
  gap: 12px;
`;

export const Label = styled.label`
  display: grid;
  gap: 6px;
  font-size: 13px;
  color: rgba(18, 20, 23, 0.8);
`;

export const Input = styled.input`
  height: 46px;
  border: 1px solid rgba(18, 20, 23, 0.2);
  border-radius: 10px;
  padding: 0 12px;
  font-size: 16px;
  outline: none;

  &:focus {
    border-color: #3470ff;
    box-shadow: 0 0 0 3px rgba(52, 112, 255, 0.18);
  }
`;

export const PrimaryButton = styled.button`
  margin-top: 4px;
  border: none;
  border-radius: 12px;
  height: 46px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  background-color: #3470ff;

  &:hover {
    background-color: #0b44cd;
  }
`;

export const SecondaryButton = styled.button`
  border: 1px solid rgba(18, 20, 23, 0.2);
  border-radius: 10px;
  height: 42px;
  cursor: pointer;
  background-color: #fff;
  font-size: 15px;
  font-weight: 600;
  color: #121417;

  &:hover {
    border-color: #3470ff;
    color: #3470ff;
  }
`;

export const DemoRow = styled.div`
  margin-top: 10px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
`;

export const Message = styled.p`
  margin-top: 12px;
  border-radius: 10px;
  padding: 10px 12px;
  background-color: rgba(52, 112, 255, 0.1);
  color: #0b44cd;
  font-size: 14px;
`;

export const Hint = styled.p`
  margin-top: 10px;
  color: rgba(18, 20, 23, 0.65);
  font-size: 13px;
`;

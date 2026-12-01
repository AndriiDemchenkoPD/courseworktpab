import styled from '@emotion/styled';

export const Page = styled.section`
  max-width: 1184px;
  margin: 30px auto 60px;
  padding: 0 12px;
  font-family: 'Manrope';
`;

export const Grid = styled.div`
  display: grid;
  grid-template-columns: 1.6fr 1fr;
  gap: 24px;

  @media screen and (max-width: 960px) {
    grid-template-columns: 1fr;
  }
`;

export const Card = styled.div`
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 8px 28px rgba(18, 20, 23, 0.08);
  padding: 20px;
`;

export const Title = styled.h2`
  font-size: 28px;
  margin-bottom: 16px;
`;

export const SectionTitle = styled.h3`
  font-size: 20px;
  margin-bottom: 14px;
`;

export const Form = styled.form`
  display: grid;
  gap: 12px;
`;

export const Label = styled.label`
  display: grid;
  gap: 6px;
  font-size: 13px;
  color: rgba(18, 20, 23, 0.75);
`;

const baseInput = `
  border: 1px solid rgba(18, 20, 23, 0.2);
  border-radius: 10px;
  height: 44px;
  padding: 0 12px;
  outline: none;
  font-size: 15px;
  background: #fff;

  &:focus {
    border-color: #3470ff;
    box-shadow: 0 0 0 3px rgba(52, 112, 255, 0.16);
  }
`;

export const Input = styled.input`
  ${baseInput}
`;

export const Select = styled.select`
  ${baseInput}
`;

export const SubmitButton = styled.button`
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

export const OptionsGrid = styled.div`
  display: grid;
  gap: 10px;
`;

export const OptionCard = styled.label`
  border: 1px solid
    ${({ selected }) => (selected ? '#3470ff' : 'rgba(18, 20, 23, 0.2)')};
  border-radius: 12px;
  padding: 10px 12px;
  cursor: pointer;
  background-color: ${({ selected }) =>
    selected ? 'rgba(52, 112, 255, 0.08)' : '#fff'};
  display: flex;
  align-items: center;
  gap: 10px;
`;

export const SummaryItem = styled.p`
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 15px;
`;

export const SummaryTotal = styled.p`
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid rgba(18, 20, 23, 0.15);
  font-size: 18px;
  font-weight: 700;
  display: flex;
  justify-content: space-between;
`;

export const CarPreview = styled.div`
  margin-top: 14px;
  border: 1px solid rgba(18, 20, 23, 0.12);
  border-radius: 12px;
  overflow: hidden;
`;

export const CarPreviewImage = styled.img`
  width: 100%;
  height: 180px;
  object-fit: cover;
`;

export const CarPreviewBody = styled.div`
  padding: 10px 12px;
`;

export const Message = styled.p`
  margin: 14px 0;
  border-radius: 10px;
  padding: 10px 12px;
  background-color: rgba(52, 112, 255, 0.1);
  color: #0b44cd;
`;

export const BookingList = styled.div`
  margin-top: 22px;
  display: grid;
  gap: 12px;
`;

export const BookingCard = styled.div`
  border: 1px solid rgba(18, 20, 23, 0.12);
  border-radius: 12px;
  padding: 14px;
  background-color: #fff;
`;

export const BookingHeader = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: center;
  margin-bottom: 8px;
  flex-wrap: wrap;
`;

export const StatusBadge = styled.span`
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  color: ${({ color }) => color || '#121417'};
  background-color: ${({ bg }) => bg || 'rgba(18, 20, 23, 0.1)'};
`;

export const CancelButton = styled.button`
  margin-top: 10px;
  border: 1px solid rgba(214, 61, 57, 0.35);
  border-radius: 10px;
  background-color: #fff;
  color: #d63d39;
  padding: 7px 12px;
  cursor: pointer;

  &:hover {
    background-color: rgba(214, 61, 57, 0.08);
  }
`;

export const AuthPrompt = styled.div`
  max-width: 740px;
  margin: 40px auto;
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 8px 28px rgba(18, 20, 23, 0.08);
  padding: 22px;
  font-family: 'Manrope';
`;

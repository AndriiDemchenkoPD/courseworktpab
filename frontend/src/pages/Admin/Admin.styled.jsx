import styled from '@emotion/styled';

export const Page = styled.section`
  max-width: 1240px;
  margin: 30px auto 60px;
  padding: 0 12px;
  font-family: 'Manrope';
`;

export const HeaderRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
  flex-wrap: wrap;
`;

export const Title = styled.h2`
  font-size: 30px;
`;

export const Message = styled.p`
  margin-bottom: 14px;
  border-radius: 10px;
  padding: 10px 12px;
  background-color: rgba(52, 112, 255, 0.1);
  color: #0b44cd;
`;

export const Grid = styled.div`
  display: grid;
  gap: 18px;
  grid-template-columns: 1fr;
`;

export const Card = styled.div`
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 8px 28px rgba(18, 20, 23, 0.08);
  padding: 20px;
`;

export const SectionTitle = styled.h3`
  font-size: 20px;
  margin-bottom: 14px;
`;

const baseInput = `
  border: 1px solid rgba(18, 20, 23, 0.2);
  border-radius: 10px;
  height: 42px;
  padding: 0 10px;
  font-size: 15px;
  outline: none;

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

export const SmallButton = styled.button`
  border: none;
  border-radius: 10px;
  padding: 8px 12px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  background-color: ${({ danger }) => (danger ? '#ef4444' : '#3470ff')};
  color: #fff;

  &:hover {
    background-color: ${({ danger }) => (danger ? '#b91c1c' : '#0b44cd')};
  }
`;

export const LightButton = styled.button`
  border: 1px solid rgba(18, 20, 23, 0.18);
  border-radius: 10px;
  padding: 8px 12px;
  cursor: pointer;
  font-size: 14px;
  background: #fff;

  &:hover {
    border-color: #3470ff;
    color: #3470ff;
  }
`;

export const FormGrid = styled.form`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  align-items: end;

  @media screen and (max-width: 980px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media screen and (max-width: 620px) {
    grid-template-columns: 1fr;
  }
`;

export const Label = styled.label`
  display: grid;
  gap: 6px;
  font-size: 13px;
  color: rgba(18, 20, 23, 0.75);
`;

export const TableWrap = styled.div`
  overflow: auto;
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  min-width: 720px;

  th,
  td {
    text-align: left;
    padding: 10px 8px;
    border-bottom: 1px solid rgba(18, 20, 23, 0.1);
    vertical-align: middle;
  }

  th {
    font-size: 13px;
    color: rgba(18, 20, 23, 0.7);
    font-weight: 700;
  }
`;

export const StatusSelect = styled.select`
  ${baseInput}
  height: 36px;
`;

export const NumberInput = styled.input`
  ${baseInput}
  height: 36px;
  width: 120px;
`;

export const Actions = styled.div`
  display: flex;
  gap: 8px;
`;

export const AnalyticsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;

  @media screen and (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

export const StatCard = styled.div`
  border: 1px solid rgba(18, 20, 23, 0.12);
  border-radius: 12px;
  padding: 14px;
`;

export const Hint = styled.p`
  color: rgba(18, 20, 23, 0.62);
  margin-bottom: 10px;
`;

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CarSearchBar } from '../components/CarSearchBar/CarSearchBar';

// Mock useNavigate from react-router-dom as required
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('CarSearchBar', () => {
  it('renders correctly with default values or empty state', () => {
    render(<CarSearchBar />);
    
    // Check main elements are rendered
    expect(screen.getByText('Devolver em outro local / data diferente')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Qual filial deseja retirar?')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /buscar veículo/i })).toBeInTheDocument();

    // Check that return location is not present by default
    expect(screen.queryByPlaceholderText('Qual filial deseja devolver?')).not.toBeInTheDocument();
  });

  it('renders defaultValues when provided', () => {
    const { container } = render(
      <CarSearchBar
        defaultValues={{
          localRetirada: 'Filial Centro',
          dataRetirada: '2026-06-10',
          horaRetirada: '14:00',
        }}
      />
    );

    expect(screen.getByPlaceholderText('Qual filial deseja retirar?')).toHaveValue('Filial Centro');
    const dateInput = container.querySelector('input[type="date"]');
    expect(dateInput).toHaveValue('2026-06-10');
    const select = container.querySelector('select');
    expect(select).toHaveValue('14:00');
  });

  it('shows and hides return location and return date/time fields when the checkbox is toggled', async () => {
    const { container } = render(<CarSearchBar />);
    
    const checkbox = screen.getByRole('checkbox', { name: /devolver em outro local/i });
    expect(checkbox).not.toBeChecked();

    // Check elements do not exist
    expect(screen.queryByPlaceholderText('Qual filial deseja devolver?')).not.toBeInTheDocument();
    expect(container.querySelectorAll('input[type="date"]').length).toBe(1);

    // Toggle checkbox
    await userEvent.click(checkbox);
    expect(checkbox).toBeChecked();

    // Check elements exist now
    expect(screen.getByPlaceholderText('Qual filial deseja devolver?')).toBeInTheDocument();
    expect(container.querySelectorAll('input[type="date"]').length).toBe(2);
    expect(container.querySelectorAll('select').length).toBe(2);

    // Untoggle
    await userEvent.click(checkbox);
    expect(checkbox).not.toBeChecked();
    expect(screen.queryByPlaceholderText('Qual filial deseja devolver?')).not.toBeInTheDocument();
    expect(container.querySelectorAll('input[type="date"]').length).toBe(1);
  });

  it('calls onSearch with correct calculated devolução date when checkbox is FALSE', async () => {
    const handleSearch = vi.fn();
    render(
      <CarSearchBar
        onSearch={handleSearch}
        defaultValues={{
          localRetirada: 'Filial Centro',
          dataRetirada: '2026-06-10',
          horaRetirada: '14:00',
        }}
      />
    );

    const submitBtn = screen.getByRole('button', { name: /buscar veículo/i });
    await userEvent.click(submitBtn);

    // Calculate expected target date using the same logic to prevent timezone offsets issues
    const pickup = new Date('2026-06-10T00:00:00');
    pickup.setDate(pickup.getDate() + 1);
    const expectedReturnDate = pickup.toISOString().split('T')[0];

    expect(handleSearch).toHaveBeenCalledWith({
      localRetirada: 'Filial Centro',
      dataRetirada: '2026-06-10',
      horaRetirada: '14:00',
      localDevolucao: 'Filial Centro',
      dataDevolucao: expectedReturnDate,
      horaDevolucao: '14:00',
      devolucaoDiferente: false,
    });
  });

  it('calls onSearch with explicit return values when checkbox is TRUE', async () => {
    const handleSearch = vi.fn();
    const { container } = render(
      <CarSearchBar
        onSearch={handleSearch}
        defaultValues={{
          localRetirada: 'Filial Centro',
          dataRetirada: '2026-06-10',
          horaRetirada: '14:00',
          devolucaoDiferente: true,
          localDevolucao: 'Filial Aeroporto',
          dataDevolucao: '2026-06-15',
          horaDevolucao: '10:00',
        }}
      />
    );

    // Update fields using fireEvent / userEvent
    const localRetiradaInput = screen.getByPlaceholderText('Qual filial deseja retirar?');
    await userEvent.clear(localRetiradaInput);
    await userEvent.type(localRetiradaInput, 'Filial Sul');

    const dateInputs = container.querySelectorAll('input[type="date"]');
    const selectElements = container.querySelectorAll('select');

    fireEvent.change(dateInputs[0], { target: { value: '2026-06-11' } });
    await userEvent.selectOptions(selectElements[0], '15:00');

    const localDevolucaoInput = screen.getByPlaceholderText('Qual filial deseja devolver?');
    await userEvent.clear(localDevolucaoInput);
    await userEvent.type(localDevolucaoInput, 'Filial Norte');

    fireEvent.change(dateInputs[1], { target: { value: '2026-06-16' } });
    await userEvent.selectOptions(selectElements[1], '09:00');

    const submitBtn = screen.getByRole('button', { name: /buscar veículo/i });
    await userEvent.click(submitBtn);

    expect(handleSearch).toHaveBeenCalledWith({
      localRetirada: 'Filial Sul',
      dataRetirada: '2026-06-11',
      horaRetirada: '15:00',
      localDevolucao: 'Filial Norte',
      dataDevolucao: '2026-06-16',
      horaDevolucao: '09:00',
      devolucaoDiferente: true,
    });
  });

  it('updates state values on manual input interaction', async () => {
    const handleSearch = vi.fn();
    const { container } = render(<CarSearchBar onSearch={handleSearch} />);

    const localRetiradaInput = screen.getByPlaceholderText('Qual filial deseja retirar?');
    await userEvent.type(localRetiradaInput, 'Filial Barra');

    const dateInput = container.querySelector('input[type="date"]');
    expect(dateInput).not.toBeNull();
    fireEvent.change(dateInput!, { target: { value: '2026-07-01' } });

    const select = container.querySelector('select');
    expect(select).not.toBeNull();
    await userEvent.selectOptions(select!, '11:00');

    // Submit and assert
    const submitBtn = screen.getByRole('button', { name: /buscar veículo/i });
    await userEvent.click(submitBtn);

    const pickup = new Date('2026-07-01T00:00:00');
    pickup.setDate(pickup.getDate() + 1);
    const expectedReturnDate = pickup.toISOString().split('T')[0];

    expect(handleSearch).toHaveBeenCalledWith({
      localRetirada: 'Filial Barra',
      dataRetirada: '2026-07-01',
      horaRetirada: '11:00',
      localDevolucao: 'Filial Barra',
      dataDevolucao: expectedReturnDate,
      horaDevolucao: '11:00',
      devolucaoDiferente: false,
    });
  });
});

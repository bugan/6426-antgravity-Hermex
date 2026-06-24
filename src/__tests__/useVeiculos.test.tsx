import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useVeiculos } from '../hooks/useVeiculos';
import { fetchVeiculos } from '../services/veiculos';

// Mock the services/veiculos file
vi.mock('../services/veiculos', () => ({
  fetchVeiculos: vi.fn(),
}));

const mockVeiculosData = [
  { id: '1', modelo: 'Uno', ano: 2020 },
  { id: '2', modelo: 'Gol', ano: 2021 },
];

describe('useVeiculos', () => {
  it('should return loaded vehicles on success', async () => {
    vi.mocked(fetchVeiculos).mockResolvedValue(mockVeiculosData as any);

    const { result } = renderHook(() => useVeiculos());

    expect(result.current.loading).toBe(true);
    expect(result.current.veiculos).toEqual([]);
    expect(result.current.error).toBeNull();

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.veiculos).toEqual(mockVeiculosData);
    expect(result.current.error).toBeNull();
  });

  it('should return error when fetch fails', async () => {
    vi.mocked(fetchVeiculos).mockRejectedValue(new Error('Failed to fetch'));

    const { result } = renderHook(() => useVeiculos());

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.veiculos).toEqual([]);
    expect(result.current.error).toBe('Failed to fetch');
  });
});

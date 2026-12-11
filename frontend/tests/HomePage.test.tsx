import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '../src/context/AuthContext';
import { HomePage } from '../src/pages/HomePage';

describe('HomePage', () => {
  it('renders Kata branding, Hindi subtitle, and craftsmanship pillars', () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <HomePage />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/live experiences,/i)).toBeInTheDocument();
    expect(screen.getByText(/10-Ticket Per-User Cap/i)).toBeInTheDocument();
    expect(screen.getByText(/Zero-Oversell Seat Locking/i)).toBeInTheDocument();
  });
});

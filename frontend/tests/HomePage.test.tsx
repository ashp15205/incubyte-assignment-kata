import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '../src/context/AuthContext';
import { HomePage } from '../src/pages/HomePage';

describe('HomePage', () => {
  it('renders Kata branding, English tagline, and 4-ticket platform highlights', () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <HomePage />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/book live shows,/i)).toBeInTheDocument();
    expect(screen.getByText(/Digital M-Tickets in Seconds/i)).toBeInTheDocument();
    expect(screen.getByText(/Up to 4 Tickets Per Guest/i)).toBeInTheDocument();
  });
});

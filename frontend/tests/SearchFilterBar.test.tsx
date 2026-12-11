import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchFilterBar } from '../src/components/SearchFilterBar';

describe('SearchFilterBar', () => {
  it('submits search filters and resets them cleanly', async () => {
    const onSearch = vi.fn();
    const onReset = vi.fn();
    const user = userEvent.setup();

    render(<SearchFilterBar onSearch={onSearch} onReset={onReset} />);

    await user.type(screen.getByPlaceholderText(/search event name/i), 'Jazz');
    await user.selectOptions(screen.getByLabelText(/category/i), 'concert');
    await user.click(screen.getByRole('button', { name: /search/i }));

    expect(onSearch).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Jazz', category: 'concert' })
    );

    await user.click(screen.getByRole('button', { name: /reset/i }));
    expect(onReset).toHaveBeenCalledTimes(1);
    expect(screen.getByPlaceholderText(/search event name/i)).toHaveValue('');
  });
});

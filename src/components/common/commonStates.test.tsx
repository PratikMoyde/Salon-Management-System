import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { TableSkeleton } from '@/components/common/Skeletons';
import { ThemeProvider } from '@mui/material';
import { theme } from '@/theme/theme';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ReactNode } from 'react';

function renderWithTheme(ui: ReactNode) {
  return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
}

describe('common UI states', () => {
  it('renders LoadingState', () => {
    renderWithTheme(<LoadingState message="Fetching data" />);
    expect(screen.getByRole('status')).toHaveTextContent('Fetching data');
  });

  it('renders EmptyState', () => {
    renderWithTheme(
      <EmptyState title="No clients" description="Add your first client." />,
    );
    expect(screen.getByRole('heading', { name: /no clients/i })).toBeInTheDocument();
    expect(screen.getByText(/add your first client/i)).toBeInTheDocument();
  });

  it('renders ErrorState', () => {
    renderWithTheme(<ErrorState message="Request failed" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Request failed');
  });

  it('renders a table skeleton with an accessible loading label', () => {
    renderWithTheme(<TableSkeleton columns={4} label="Loading clients…" />);
    expect(screen.getByRole('status', { name: /loading clients/i })).toBeInTheDocument();
  });
});

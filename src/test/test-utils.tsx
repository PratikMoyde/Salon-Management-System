import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { theme } from '@/theme/theme';
import { ThemeProvider } from '@mui/material';
import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';

interface RenderAppOptions extends Omit<RenderOptions, 'wrapper'> {
  route?: string;
}

function AllProviders({
  children,
  route,
}: {
  children: ReactNode;
  route: string;
}) {
  return (
    <ThemeProvider theme={theme}>
      <ToastProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export function renderWithProviders(
  ui: ReactElement,
  { route = '/', ...options }: RenderAppOptions = {},
) {
  return render(ui, {
    wrapper: ({ children }) => (
      <AllProviders route={route}>{children}</AllProviders>
    ),
    ...options,
  });
}

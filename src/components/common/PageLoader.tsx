import { Box, CircularProgress } from '@mui/material';

interface PageLoaderProps {
  label?: string;
}

/** Full-page centered loader for route-level auth/bootstrap waits. */
export function PageLoader({ label = 'Loading application…' }: PageLoaderProps) {
  return (
    <Box
      role="status"
      aria-live="polite"
      aria-label={label}
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
      }}
    >
      <CircularProgress />
    </Box>
  );
}

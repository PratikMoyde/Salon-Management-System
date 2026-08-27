import { Box, CircularProgress, Typography } from '@mui/material';

interface LoadingStateProps {
  message?: string;
  minHeight?: number | string;
}

export function LoadingState({
  message = 'Loading…',
  minHeight = 240,
}: LoadingStateProps) {
  return (
    <Box
      role="status"
      aria-live="polite"
      aria-busy="true"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        minHeight,
        width: '100%',
        py: 4,
      }}
    >
      <CircularProgress size={36} aria-hidden />
      <Typography color="text.secondary">{message}</Typography>
    </Box>
  );
}

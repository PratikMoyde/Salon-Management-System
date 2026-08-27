import ErrorOutlinedIcon from '@mui/icons-material/ErrorOutlined';
import { Alert, Box, Button, Typography } from '@mui/material';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  retryLabel = 'Try again',
}: ErrorStateProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        minHeight: 240,
        py: 4,
        px: 2,
        width: '100%',
      }}
    >
      <ErrorOutlinedIcon color="error" sx={{ fontSize: 48 }} aria-hidden />
      <Typography variant="h6" component="h3">
        {title}
      </Typography>
      <Alert severity="error" sx={{ maxWidth: 520, width: '100%' }} role="alert">
        {message}
      </Alert>
      {onRetry ? (
        <Button variant="outlined" onClick={onRetry}>
          {retryLabel}
        </Button>
      ) : null}
    </Box>
  );
}

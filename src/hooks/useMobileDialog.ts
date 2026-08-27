import { useMediaQuery, useTheme } from '@mui/material';

/** True below the `sm` breakpoint — used to present dialogs full-screen on phones. */
export function useMobileDialog(): boolean {
  const theme = useTheme();
  return useMediaQuery(theme.breakpoints.down('sm'));
}

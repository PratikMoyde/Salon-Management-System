import { Box, Card, CardContent, Typography } from '@mui/material';
import type { ReactNode } from 'react';

interface PlaceholderPageProps {
  title: string;
  description: string;
  children?: ReactNode;
}

/** Shared shell for Task 1 placeholder pages. */
export function PlaceholderPage({
  title,
  description,
  children,
}: PlaceholderPageProps) {
  return (
    <Box>
      <Typography variant="h4" component="h2" gutterBottom>
        {title}
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3, maxWidth: 640 }}>
        {description}
      </Typography>
      <Card>
        <CardContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            This page is a foundation placeholder. Business features will be
            implemented in later tasks.
          </Typography>
          {children}
        </CardContent>
      </Card>
    </Box>
  );
}

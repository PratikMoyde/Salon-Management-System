import {
  Box,
  Card,
  CardContent,
  Grid,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Paper,
  TableContainer,
} from '@mui/material';

interface TableSkeletonProps {
  columns: number;
  rows?: number;
  label: string;
}

export function TableSkeleton({ columns, rows = 6, label }: TableSkeletonProps) {
  return (
    <TableContainer
      component={Paper}
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
    >
      <Table size="small" aria-hidden>
        <TableHead>
          <TableRow>
            {Array.from({ length: columns }).map((_, index) => (
              <TableCell key={`h-${index}`}>
                <Skeleton variant="text" width="70%" />
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <TableRow key={`r-${rowIndex}`}>
              {Array.from({ length: columns }).map((__, colIndex) => (
                <TableCell key={`c-${rowIndex}-${colIndex}`}>
                  <Skeleton variant="text" />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export function DashboardSkeleton() {
  return (
    <Box role="status" aria-live="polite" aria-busy="true" aria-label="Loading dashboard…">
      <Grid container spacing={2}>
        {Array.from({ length: 4 }).map((_, index) => (
          <Grid key={index} size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Skeleton width="50%" />
                <Skeleton height={40} sx={{ mt: 1.5 }} />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export function DetailSkeleton({ label }: { label: string }) {
  return (
    <Stack
      spacing={2}
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
    >
      <Card>
        <CardContent>
          <Skeleton width="30%" height={28} />
          <Skeleton sx={{ mt: 2 }} />
          <Skeleton />
          <Skeleton width="80%" />
        </CardContent>
      </Card>
    </Stack>
  );
}

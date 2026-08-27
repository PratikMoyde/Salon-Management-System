import { Paper, Table, TableContainer } from '@mui/material';
import type { ReactNode } from 'react';

interface DataTableProps {
  ariaLabel: string;
  minWidth?: number;
  children: ReactNode;
}

/**
 * Scrollable, sticky-header table wrapper for list pages.
 * Horizontal overflow is intentional: columns stay readable on tablet/mobile.
 */
export function DataTable({ ariaLabel, minWidth = 720, children }: DataTableProps) {
  return (
    <TableContainer component={Paper} sx={{ overflowX: 'auto', maxWidth: '100%' }}>
      <Table aria-label={ariaLabel} size="small" stickyHeader sx={{ minWidth }}>
        {children}
      </Table>
    </TableContainer>
  );
}

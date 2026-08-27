import { listClientsApi } from '@/api/client.api';
import { ClientFormDialog } from '@/components/clients/ClientFormDialog';
import { DataTable } from '@/components/common/DataTable';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { PageHeader } from '@/components/common/PageHeader';
import { TableSkeleton } from '@/components/common/Skeletons';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import {
  Button,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@mui/material';
import { useState } from 'react';

export function ClientsPage() {
  const { data, loading, error, reload } = useAsyncResource(listClientsApi);
  const [dialogOpen, setDialogOpen] = useState(false);

  const createButton = (
    <Button variant="contained" onClick={() => setDialogOpen(true)}>
      Create client
    </Button>
  );

  return (
    <>
      <PageHeader
        title="Clients"
        action={
          !loading && !error && data && data.length > 0 ? createButton : undefined
        }
      />

      {loading ? <TableSkeleton columns={4} label="Loading clients…" /> : null}

      {!loading && error ? <ErrorState message={error} onRetry={reload} /> : null}

      {!loading && !error && data && data.length === 0 ? (
        <EmptyState
          title="No clients yet"
          description="Add a client so they can be booked for appointments."
          actionLabel="Create client"
          onAction={() => setDialogOpen(true)}
        />
      ) : null}

      {!loading && !error && data && data.length > 0 ? (
        <DataTable ariaLabel="Clients">
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                Email
              </TableCell>
              <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                Notes
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.map((client) => (
              <TableRow hover key={client.id}>
                <TableCell>{client.name}</TableCell>
                <TableCell>{client.phone ?? '—'}</TableCell>
                <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                  {client.email ?? '—'}
                </TableCell>
                <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                  {client.notes ?? '—'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </DataTable>
      ) : null}

      {dialogOpen ? (
        <ClientFormDialog
          open
          onClose={() => setDialogOpen(false)}
          onCreated={reload}
        />
      ) : null}
    </>
  );
}

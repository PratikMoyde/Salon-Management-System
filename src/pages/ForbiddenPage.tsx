import { EmptyState } from '@/components/common/EmptyState';
import { useNavigate } from 'react-router-dom';

export function ForbiddenPage() {
  const navigate = useNavigate();

  return (
    <EmptyState
      title="Access denied"
      description="You do not have permission to view this page. Role checks in the browser are for navigation only; the API still authorizes every request."
      actionLabel="Back to dashboard"
      titleComponent="h2"
      onAction={() => {
        void navigate('/dashboard');
      }}
    />
  );
}

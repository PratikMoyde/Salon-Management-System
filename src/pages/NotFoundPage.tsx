import { EmptyState } from '@/components/common/EmptyState';
import { useNavigate } from 'react-router-dom';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <EmptyState
      title="Page not found"
      description="The page you requested does not exist."
      actionLabel="Go to dashboard"
      titleComponent="h2"
      onAction={() => {
        void navigate('/dashboard');
      }}
    />
  );
}

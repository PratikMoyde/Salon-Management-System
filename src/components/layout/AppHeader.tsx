import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { ROLE_LABELS } from '@/constants/roles';
import { useAuth } from '@/hooks/useAuth';
import MenuIcon from '@mui/icons-material/Menu';
import {
  AppBar,
  Box,
  Button,
  IconButton,
  Toolbar,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { DRAWER_WIDTH } from './AppSidebar';

interface AppHeaderProps {
  onMenuClick: () => void;
  title?: string;
}

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/appointments': 'Appointments',
  '/clients': 'Clients',
  '/subscription': 'Subscription',
  '/admin/plans': 'Plans',
  '/admin/salons': 'Salons',
  '/admin/subscription-history': 'Subscription History',
  '/login': 'Login',
};

export function AppHeader({ onMenuClick, title }: AppHeaderProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const pageTitle = title ?? PAGE_TITLES[location.pathname] ?? 'Salon CRM';

  const handleLogout = () => {
    logout();
    setConfirmLogout(false);
    void navigate('/login', { replace: true });
  };

  return (
    <>
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="Open navigation menu"
            edge="start"
            onClick={onMenuClick}
            sx={{ mr: 2, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>

          <Typography variant="h6" component="h1" sx={{ flexGrow: 1, minWidth: 0 }} noWrap>
            {pageTitle}
          </Typography>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: { xs: 1, sm: 2 },
              flexShrink: 0,
            }}
          >
            {isAuthenticated && user ? (
              <>
                <Box sx={{ textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {user.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {ROLE_LABELS[user.role]}
                  </Typography>
                </Box>
                <Button
                  variant="outlined"
                  size="small"
                  aria-haspopup="dialog"
                  onClick={() => setConfirmLogout(true)}
                >
                  Log out
                </Button>
              </>
            ) : null}
          </Box>
        </Toolbar>
      </AppBar>

      <ConfirmDialog
        open={confirmLogout}
        title="Log out"
        description="You will need to sign in again to continue."
        confirmLabel="Yes, log out"
        cancelLabel="Cancel"
        confirmColor="error"
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </>
  );
}

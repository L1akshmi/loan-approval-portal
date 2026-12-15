import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import {
  AppBar, Toolbar, Typography, Button, Container, Box, CssBaseline,
  ThemeProvider, createTheme, Chip
} from '@mui/material';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import AssignmentIcon from '@mui/icons-material/Assignment';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import HistoryEduIcon from '@mui/icons-material/HistoryEdu';
import LoanApplication from './pages/LoanApplication';
import PendingReviews from './pages/PendingReviews';
import ReviewDetails from './pages/ReviewDetails';
import ApplicationHistory from './pages/ApplicationHistory';

const enterpriseTheme = createTheme({
  palette: {
    primary: { main: '#0B1F3A' },
    secondary: { main: '#0284C7' },
    background: { default: '#F1F5F9' }
  },
  typography: {
    fontFamily: '"Inter", "Segoe UI", "Roboto", sans-serif',
    h5: { fontWeight: 700, letterSpacing: '-0.01em' },
    h6: { fontWeight: 700 }
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          border: '1px solid #E2E8F0',
          boxShadow: '0 4px 20px rgba(15, 23, 42, 0.05)'
        }
      }
    }
  }
});

function NavHeader() {
  const location = useLocation();
  const navBtnStyle = (active) => ({
    color: '#F8FAFC',
    px: 2,
    py: 1,
    ml: 1,
    fontWeight: active ? 700 : 500,
    bgcolor: active ? 'rgba(56, 189, 248, 0.16)' : 'transparent',
    borderBottom: active ? '2px solid #38BDF8' : '2px solid transparent',
    borderRadius: '6px 6px 0 0',
    '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' }
  });

  return (
    <AppBar position="sticky" elevation={0} sx={{ bgcolor: '#0B1F3A', borderBottom: '1px solid #1E293B' }}>
      <Toolbar sx={{ maxWidth: 1240, width: '100%', mx: 'auto', py: 0.75 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
          <Box sx={{ bgcolor: 'rgba(56, 189, 248, 0.15)', p: 1, borderRadius: 2, mr: 1.5, display: 'flex' }}>
            <AccountBalanceIcon sx={{ color: '#38BDF8', fontSize: 26 }} />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography variant="h6" sx={{ letterSpacing: 0.6, color: '#fff' }}>
              HORIZON FINANCIAL
            </Typography>
            <Chip
              label="CREDIT BUREAU PORTAL"
              size="small"
              sx={{ bgcolor: '#1E3A5F', color: '#38BDF8', fontWeight: 700, fontSize: 10, height: 22 }}
            />
          </Box>
        </Box>

        <Button component={Link} to="/" startIcon={<AssignmentIcon />} sx={navBtnStyle(location.pathname === '/')}>
          New Application
        </Button>
        <Button component={Link} to="/reviews" startIcon={<VerifiedUserIcon />} sx={navBtnStyle(location.pathname.startsWith('/review'))}>
          Underwriter Queue
        </Button>
        <Button component={Link} to="/history" startIcon={<HistoryEduIcon />} sx={navBtnStyle(location.pathname === '/history')}>
          Audit & Decisions
        </Button>
      </Toolbar>
    </AppBar>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={enterpriseTheme}>
      <CssBaseline />
      <Router>
        <NavHeader />
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Routes>
            <Route path="/" element={<LoanApplication />} />
            <Route path="/reviews" element={<PendingReviews />} />
            <Route path="/review/:taskKey" element={<ReviewDetails />} />
            <Route path="/history" element={<ApplicationHistory />} />
          </Routes>
        </Container>
      </Router>
    </ThemeProvider>
  );
}

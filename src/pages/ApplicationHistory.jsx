import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Card, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, Box, CircularProgress, Alert, Grid, Paper, IconButton, Tooltip
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';

const API_BASE = 'http://localhost:8082';

export default function ApplicationHistory() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHistory = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`${API_BASE}/loans`);
      setLoans(res.data);
    } catch (err) {
      setError('Unable to load audit ledger. Verify backend services are running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const eligibleCount = loans.filter((l) => l.applicationStatus === 'ELIGIBLE' || l.applicationStatus === 'APPROVED').length;
  const rejectedCount = loans.filter((l) => l.applicationStatus === 'REJECTED').length;

  const statusColor = (status) => {
    if (status === 'ELIGIBLE' || status === 'APPROVED') return 'success';
    if (status === 'REJECTED') return 'error';
    return 'info';
  };

  return (
    <Box>
      <Grid container spacing={2.5} sx={{ mb: 3, textAlign: 'left' }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper sx={{ p: 2.5, borderLeft: '4px solid #0B1F3A' }}>
            <Typography variant="caption" color="text.secondary" fontWeight={700}>TOTAL APPLICATIONS</Typography>
            <Typography variant="h4" fontWeight={800} color="primary" sx={{ mt: 0.5 }}>{loans.length}</Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper sx={{ p: 2.5, borderLeft: '4px solid #10B981' }}>
            <Typography variant="caption" color="text.secondary" fontWeight={700}>CLEARED & CERTIFIED</Typography>
            <Typography variant="h4" fontWeight={800} sx={{ color: '#059669', mt: 0.5 }}>{eligibleCount}</Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper sx={{ p: 2.5, borderLeft: '4px solid #EF4444' }}>
            <Typography variant="caption" color="text.secondary" fontWeight={700}>REJECTED / DECLINED</Typography>
            <Typography variant="h4" fontWeight={800} sx={{ color: '#DC2626', mt: 0.5 }}>{rejectedCount}</Typography>
          </Paper>
        </Grid>
      </Grid>

      <Card>
        <Box sx={{ background: 'linear-gradient(135deg, #0B1F3A 0%, #1E3A5F 100%)', color: '#fff', px: 4, py: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left' }}>
            <Typography variant="h5" sx={{ m: 0, textAlign: 'left' }}>Credit Verification Audit Ledger</Typography>
            <Typography variant="body2" sx={{ color: '#CBD5E1', mt: 0.25, textAlign: 'left' }}>
              Complete history of bureau evaluations, credit scores, and final underwriting decisions
            </Typography>
          </Box>
          <Tooltip title="Refresh Ledger">
            <IconButton onClick={fetchHistory} sx={{ color: '#38BDF8', border: '1px solid rgba(56, 189, 248, 0.4)', borderRadius: 2 }}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>

        {error && <Alert severity="error" sx={{ m: 3 }}>{error}</Alert>}

        {loading ? (
          <Box sx={{ p: 6, textAlign: 'center' }}><CircularProgress /></Box>
        ) : loans.length === 0 ? (
          <Box sx={{ p: 6, textAlign: 'center', color: 'text.secondary' }}>
            <Typography variant="h6">No Processed Applications Yet</Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: '#F8FAFC' }}>
                <TableRow>
                  <TableCell><strong>Application #</strong></TableCell>
                  <TableCell><strong>Applicant Name</strong></TableCell>
                  <TableCell><strong>PAN</strong></TableCell>
                  <TableCell><strong>Loan Amount</strong></TableCell>
                  <TableCell><strong>Equifax Score</strong></TableCell>
                  <TableCell><strong>Final Outcome</strong></TableCell>
                  <TableCell><strong>Audit Details</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loans.map((item) => (
                  <TableRow key={item.id} hover>
                    <TableCell sx={{ fontWeight: 700, color: '#0284C7' }}>{item.applicationNumber}</TableCell>
                    <TableCell>{item.customerName}</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace' }}>{item.pan}</TableCell>
                    <TableCell>₹ {item.loanAmount?.toLocaleString('en-IN')}</TableCell>
                    <TableCell><strong>{item.creditScore ?? 'Pending'}</strong></TableCell>
                    <TableCell>
                      <Chip label={item.applicationStatus || 'SUBMITTED'} color={statusColor(item.applicationStatus)} size="small" sx={{ fontWeight: 700 }} />
                    </TableCell>
                    <TableCell sx={{ maxWidth: 280, fontSize: 13, color: 'text.secondary' }}>
                      {item.rejectionReason || (item.applicationStatus === 'ELIGIBLE' ? 'Certificate Generated & Notified' : 'Awaiting Underwriter Review')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>
    </Box>
  );
}
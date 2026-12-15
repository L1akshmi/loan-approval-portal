import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Card, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Button, Chip, Box, CircularProgress, Alert, Grid, Paper, IconButton, Tooltip
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';

const API_BASE = 'http://localhost:8082';

export default function PendingReviews() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const loadQueue = async () => {
    setLoading(true);
    setError('');
    try {
      const [tasksRes, loansRes] = await Promise.all([
        axios.get(`${API_BASE}/api/tasks`),
        axios.get(`${API_BASE}/loans`)
      ]);
      const underwriterTasks = tasksRes.data.filter((t) => t.taskName === 'Underwriter review');
      const loansMap = new Map(loansRes.data.map((l) => [l.processInstanceKey, l]));
      setRows(underwriterTasks.map((t) => ({ ...t, loan: loansMap.get(t.processInstanceKey) || {} })));
    } catch (err) {
      setError('Unable to load Underwriter queue. Verify backend services are running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueue();
  }, []);

  return (
    <Box>
      <Grid container spacing={2.5} sx={{ mb: 3, textAlign: 'left' }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper sx={{ p: 2.5, borderLeft: '4px solid #0284C7' }}>
            <Typography variant="caption" color="text.secondary" fontWeight={700}>PENDING UNDERWRITER REVIEWS</Typography>
            <Typography variant="h4" fontWeight={800} color="primary" sx={{ mt: 0.5 }}>{rows.length}</Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper sx={{ p: 2.5, borderLeft: '4px solid #10B981' }}>
            <Typography variant="caption" color="text.secondary" fontWeight={700}>QUALIFYING BUREAU CUTOFF</Typography>
            <Typography variant="h4" fontWeight={800} sx={{ color: '#059669', mt: 0.5 }}>&ge; 650</Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper sx={{ p: 2.5, borderLeft: '4px solid #6366F1' }}>
            <Typography variant="caption" color="text.secondary" fontWeight={700}>POLICY ENGINE STATUS</Typography>
            <Typography variant="h6" fontWeight={700} sx={{ color: '#4F46E5', mt: 1 }}>Active & Online</Typography>
          </Paper>
        </Grid>
      </Grid>

      <Card>
        <Box sx={{ background: 'linear-gradient(135deg, #0B1F3A 0%, #1E3A5F 100%)', color: '#fff', px: 4, py: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ textAlign: 'left' }}>
            <Typography variant="h5">Underwriter Review Queue</Typography>
            <Typography variant="body2" sx={{ color: '#CBD5E1', mt: 0.25 }}>
              Bureau-cleared applications awaiting manual credit officer sign-off
            </Typography>
          </Box>
          <Tooltip title="Refresh Queue">
            <IconButton onClick={loadQueue} sx={{ color: '#38BDF8', border: '1px solid rgba(56, 189, 248, 0.4)', borderRadius: 2 }}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>

        {error && <Alert severity="error" sx={{ m: 3 }}>{error}</Alert>}

        {loading ? (
          <Box sx={{ p: 6, textAlign: 'center' }}><CircularProgress /></Box>
        ) : rows.length === 0 ? (
          <Box sx={{ p: 6, textAlign: 'center', color: 'text.secondary' }}>
            <Typography variant="h6">Queue Clear — No Pending Underwriter Reviews</Typography>
            <Typography variant="body2" sx={{ mt: 0.5 }}>Submit a qualifying application (&ge; 650 score) from the New Application tab.</Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: '#F8FAFC' }}>
                <TableRow>
                  <TableCell><strong>Application #</strong></TableCell>
                  <TableCell><strong>Applicant</strong></TableCell>
                  <TableCell><strong>PAN</strong></TableCell>
                  <TableCell><strong>Loan Amount</strong></TableCell>
                  <TableCell><strong>Equifax Score</strong></TableCell>
                  <TableCell><strong>Task Key</strong></TableCell>
                  <TableCell align="right"><strong>Action</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.taskKey} hover>
                    <TableCell sx={{ fontWeight: 700, color: '#0284C7' }}>{row.loan.applicationNumber || `PI-${row.processInstanceKey}`}</TableCell>
                    <TableCell>{row.loan.customerName || 'Verified Applicant'}</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace' }}>{row.loan.pan || '—'}</TableCell>
                    <TableCell>{row.loan.loanAmount ? `₹ ${row.loan.loanAmount.toLocaleString('en-IN')}` : '—'}</TableCell>
                    <TableCell><Chip label={`${row.loan.creditScore ?? '650+'} / 900`} color="success" size="small" sx={{ fontWeight: 700 }} /></TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: 12 }}>{row.taskKey}</TableCell>
                    <TableCell align="right">
                      <Button variant="contained" size="small" sx={{ bgcolor: '#0B1F3A', fontWeight: 600 }} onClick={() => navigate(`/review/${row.taskKey}`, { state: { task: row } })}>
                        Review Case &rarr;
                      </Button>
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
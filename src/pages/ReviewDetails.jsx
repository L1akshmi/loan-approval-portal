import React, { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import {
  Card, CardContent, Typography, Grid, Box, Button, TextField,
  Divider, Chip, Alert, CircularProgress, Paper, MenuItem
} from '@mui/material';

const API_BASE = 'http://localhost:8082';

const DECLINE_REASONS = [
  'Employer verification failed during tele-verification check',
  'Bank statement cash flow does not support declared gross income',
  'KYC address / identity discrepancy identified during manual audit',
  'High existing unrecorded obligations disclosed in bank statements'
];

export default function ReviewDetails() {
  const { taskKey } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  const task = state?.task || {};
  const loan = task.loan || {};
  const [selectedPreset, setSelectedPreset] = useState('');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const ltiRatio = loan.loanAmount && loan.annualIncome ? (loan.loanAmount / loan.annualIncome).toFixed(2) : null;

  const handleDecision = async (approved) => {
    setSubmitting(true);
    setError('');
    try {
      const finalRemarks = approved
        ? remarks || 'KYC, income, and bureau metrics verified; cleared for certification.'
        : remarks || selectedPreset || 'Declined during manual underwriting review.';

      await axios.post(`${API_BASE}/api/tasks/complete`, {
        taskKey: Number(taskKey),
        approved,
        underwriterRemarks: finalRemarks
      });
      await new Promise((r) => setTimeout(r, 800));
      navigate('/reviews');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to complete Underwriter task.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box maxWidth="md" mx="auto">
      <Button onClick={() => navigate('/reviews')} sx={{ mb: 2, fontWeight: 600, color: '#0B1F3A' }}>
        &larr; Back to Underwriter Queue
      </Button>

      <Card>
        <Box sx={{ background: 'linear-gradient(135deg, #0B1F3A 0%, #1E3A5F 100%)', color: '#fff', px: 4, py: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h5">Underwriter Credit Assessment</Typography>
            <Typography variant="body2" sx={{ color: '#CBD5E1', mt: 0.5 }}>
              Application: <strong>{loan.applicationNumber || `PI-${task.processInstanceKey}`}</strong> | Task Key: {taskKey}
            </Typography>
          </Box>
          <Chip label={`EQUIFAX SCORE: ${loan.creditScore ?? '650+'} / 900`} sx={{ bgcolor: '#10B981', color: '#fff', fontWeight: 800 }} />
        </Box>

        <CardContent sx={{ p: 4 }}>
          {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

          <Grid container spacing={2} sx={{ mb: 3.5 }}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Paper variant="outlined" sx={{ p: 2, bgcolor: '#F8FAFC', borderLeft: '4px solid #10B981' }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>KYC / PAN STATUS</Typography>
                <Typography variant="subtitle1" fontWeight={700} sx={{ color: '#059669' }}>{loan.pan ? `VERIFIED (${loan.pan})` : 'VERIFIED'}</Typography>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Paper variant="outlined" sx={{ p: 2, bgcolor: '#F8FAFC', borderLeft: '4px solid #0284C7' }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>LOAN-TO-INCOME RATIO</Typography>
                <Typography variant="subtitle1" fontWeight={700} color="primary">{ltiRatio ? `${ltiRatio}x Annual Income` : 'Within Policy'}</Typography>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Paper variant="outlined" sx={{ p: 2, bgcolor: '#F8FAFC', borderLeft: '4px solid #6366F1' }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>CREDIT EXPOSURE</Typography>
                <Typography variant="subtitle1" fontWeight={700} sx={{ color: '#4F46E5' }}>{loan.activeCreditCards ?? 0} Cards | {loan.pastDefaultsCount ?? 0} Defaults</Typography>
              </Paper>
            </Grid>
          </Grid>

          <Typography variant="overline" color="primary" fontWeight={700}>Applicant & Financial Profile</Typography>
          <Divider sx={{ mb: 2.5, mt: 0.5 }} />
          <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
            <Grid size={{ xs: 6, sm: 4 }}>
              <Typography variant="caption" color="text.secondary">Full Legal Name</Typography>
              <Typography variant="body1" fontWeight={600}>{loan.customerName || 'Verified Applicant'}</Typography>
            </Grid>
            <Grid size={{ xs: 6, sm: 4 }}>
              <Typography variant="caption" color="text.secondary">Official Email</Typography>
              <Typography variant="body1" fontWeight={600}>{loan.email || '—'}</Typography>
            </Grid>
            <Grid size={{ xs: 6, sm: 4 }}>
              <Typography variant="caption" color="text.secondary">Mobile Number</Typography>
              <Typography variant="body1" fontWeight={600}>{loan.mobileNumber || '—'}</Typography>
            </Grid>
            <Grid size={{ xs: 6, sm: 4 }}>
              <Typography variant="caption" color="text.secondary">Requested Loan</Typography>
              <Typography variant="body1" fontWeight={700} color="primary">{loan.loanAmount ? `₹ ${loan.loanAmount.toLocaleString('en-IN')}` : '—'}</Typography>
            </Grid>
            <Grid size={{ xs: 6, sm: 4 }}>
              <Typography variant="caption" color="text.secondary">Annual Income</Typography>
              <Typography variant="body1" fontWeight={600}>{loan.annualIncome ? `₹ ${loan.annualIncome.toLocaleString('en-IN')}` : '—'}</Typography>
            </Grid>
            <Grid size={{ xs: 6, sm: 4 }}>
              <Typography variant="caption" color="text.secondary">Employment & Age</Typography>
              <Typography variant="body1" fontWeight={600}>{loan.employmentType || '—'} {loan.age ? `(${loan.age} yrs)` : ''}</Typography>
            </Grid>
          </Grid>

          <Typography variant="overline" color="primary" fontWeight={700}>Underwriter Decision & Audit Notes</Typography>
          <Divider sx={{ mb: 2.5, mt: 0.5 }} />
          <Grid container spacing={2.5} sx={{ mb: 3 }}>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth size="small" select label="Standard Decline Reason (Select if Declining)" value={selectedPreset} onChange={(e) => { setSelectedPreset(e.target.value); setRemarks(e.target.value); }}>
                <MenuItem value="">-- None (Approving Application) --</MenuItem>
                {DECLINE_REASONS.map((r) => <MenuItem key={r} value={r}>{r}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth size="small" multiline rows={3} label="Underwriter Audit Remarks" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
            </Grid>
          </Grid>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, pt: 2, borderTop: '1px solid #E2E8F0' }}>
            <Button variant="outlined" color="error" disabled={submitting} onClick={() => handleDecision(false)} sx={{ px: 3, fontWeight: 600 }}>
              &#10005; Decline Application
            </Button>
            <Button variant="contained" color="success" disabled={submitting} onClick={() => handleDecision(true)} sx={{ px: 4, fontWeight: 700 }}>
              {submitting ? <CircularProgress size={20} color="inherit" /> : '✓ Approve & Issue Certificate'}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
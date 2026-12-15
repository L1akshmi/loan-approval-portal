import React, { useState } from 'react';
import axios from 'axios';
import {
  Card, CardContent, Typography, Grid, TextField, MenuItem, Button,
  Box, Alert, CircularProgress, Stepper, Step, StepLabel, Paper
} from '@mui/material';
import SecurityIcon from '@mui/icons-material/Security';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const API_BASE = 'http://localhost:8082';

function SectionHeader({ number, title }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        bgcolor: '#F1F5F9',
        borderLeft: '4px solid #0284C7',
        px: 2,
        py: 1,
        borderRadius: '0 6px 6px 0',
        mb: 2.5
      }}
    >
      <Box
        sx={{
          width: 22,
          height: 22,
          borderRadius: '50%',
          bgcolor: '#0B1F3A',
          color: '#fff',
          fontSize: 12,
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        {number}
      </Box>
      <Typography variant="subtitle2" fontWeight={700} color="primary" sx={{ letterSpacing: 0.4, textTransform: 'uppercase' }}>
        {title}
      </Typography>
    </Box>
  );
}

export default function LoanApplication() {
  const [form, setForm] = useState({
    customerName: '',
    email: 'prasannalakshmi3355@gmail.com',
    mobileNumber: '',
    pan: '',
    loanAmount: '',
    annualIncome: '',
    age: '',
    employmentType: 'SALARIED',
    loanPurpose: 'Home Renovation',
    activeCreditCards: '2',
    monthlyCardSpend: '15000',
    pastDefaultsCount: '0'
  });
  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(-1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    setActiveStep(0);

    try {
      const payload = {
        ...form,
        pan: form.pan.toUpperCase(),
        loanAmount: Number(form.loanAmount),
        annualIncome: Number(form.annualIncome),
        age: Number(form.age),
        activeCreditCards: Number(form.activeCreditCards),
        monthlyCardSpend: Number(form.monthlyCardSpend),
        pastDefaultsCount: Number(form.pastDefaultsCount)
      };

      const startRes = await axios.post(`${API_BASE}/loans`, payload);
      const { applicationNumber, processInstanceKey } = startRes.data;
      setActiveStep(1);

      let matchedTask = null;
      for (let i = 0; i < 6; i++) {
        await new Promise((r) => setTimeout(r, 800));
        const tasksRes = await axios.get(`${API_BASE}/api/tasks`);
        matchedTask = tasksRes.data.find(
          (t) => t.processInstanceKey === processInstanceKey && t.taskName === 'Customer application'
        );
        if (matchedTask) break;
      }

      if (matchedTask) {
        await axios.post(`${API_BASE}/api/tasks/complete`, {
          taskKey: matchedTask.taskKey,
          customerName: payload.customerName,
          email: payload.email,
          loanAmount: payload.loanAmount,
          pan: payload.pan
        });
      }
      setActiveStep(2);

      await new Promise((r) => setTimeout(r, 1500));
      const allLoansRes = await axios.get(`${API_BASE}/loans`);
      const updatedApp = allLoansRes.data.find((a) => a.applicationNumber === applicationNumber);

      setActiveStep(3);
      setResult({
        applicationNumber,
        creditScore: updatedApp?.creditScore,
        applicationStatus: updatedApp?.applicationStatus,
        rejectionReason: updatedApp?.rejectionReason
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed. Verify backend services.');
      setActiveStep(-1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maxWidth="md" mx="auto">
      <Card>
        <Box sx={{ background: 'linear-gradient(135deg, #0B1F3A 0%, #1E3A5F 100%)', color: '#fff', px: 4, py: 3, textAlign: 'left' }}>
          <Typography variant="h5">Credit Eligibility & Bureau Intake Form</Typography>
          <Typography variant="body2" sx={{ color: '#CBD5E1', mt: 0.5 }}>
            Complete applicant KYC, income, and credit exposure details for bureau & policy evaluation
          </Typography>
        </Box>

        <CardContent sx={{ p: 4 }}>
          {activeStep >= 0 && (
            <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: '#F8FAFC' }}>
              <Stepper activeStep={activeStep} alternativeLabel>
                <Step><StepLabel>Application Recorded</StepLabel></Step>
                <Step><StepLabel>Intake Task Completed</StepLabel></Step>
                <Step><StepLabel>Bureau & Policy Check</StepLabel></Step>
              </Stepper>
            </Paper>
          )}

          {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

          {result && (
            <Alert icon={<CheckCircleIcon fontSize="inherit" />} severity={result.applicationStatus === 'REJECTED' ? 'warning' : 'success'} sx={{ mb: 3, textAlign: 'left' }}>
              <Typography variant="subtitle1" fontWeight={700}>Application {result.applicationNumber} Processed</Typography>
              <Typography variant="body2">
                <strong>Equifax Score:</strong> {result.creditScore ?? 'N/A'} / 900 | <strong>Outcome:</strong>{' '}
                {result.applicationStatus === 'REJECTED'
                  ? result.rejectionReason || 'Auto-Rejected by Credit Policy'
                  : 'Cleared Policy — Routed to Underwriter Queue'}
              </Typography>
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
           <SectionHeader number="1" title="Applicant Identity & KYC" />
            
            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth size="small" required label="Full Legal Name" name="customerName" value={form.customerName} onChange={handleChange} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth size="small" required type="email" label="Official Email Address" name="email" value={form.email} onChange={handleChange} />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField fullWidth size="small" required label="Mobile Number" name="mobileNumber" value={form.mobileNumber} onChange={handleChange} />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField fullWidth size="small" required label="PAN Card Number" name="pan" value={form.pan} onChange={handleChange} inputProps={{ maxLength: 10, style: { textTransform: 'uppercase' } }} />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField fullWidth size="small" required type="number" label="Age (Years)" name="age" value={form.age} onChange={handleChange} />
              </Grid>
            </Grid>

            <Box sx={{ mt: 3.5 }}>
              <SectionHeader number="2" title="Financial Profile & Facility Request" />
            </Box>
            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth size="small" required type="number" label="Requested Loan Amount (INR)" name="loanAmount" value={form.loanAmount} onChange={handleChange} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth size="small" required type="number" label="Annual Gross Income (INR)" name="annualIncome" value={form.annualIncome} onChange={handleChange} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth size="small" select label="Employment Category" name="employmentType" value={form.employmentType} onChange={handleChange}>
                  <MenuItem value="SALARIED">Salaried Employee</MenuItem>
                  <MenuItem value="SELF_EMPLOYED">Self-Employed / Business</MenuItem>
                  <MenuItem value="UNEMPLOYED">Other / Unemployed</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth size="small" select label="Purpose of Facility" name="loanPurpose" value={form.loanPurpose} onChange={handleChange}>
                  <MenuItem value="Home Renovation">Home Renovation</MenuItem>
                  <MenuItem value="Personal Loan">Personal Loan</MenuItem>
                  <MenuItem value="Education">Education</MenuItem>
                  <MenuItem value="Medical Emergency">Medical Emergency</MenuItem>
                </TextField>
              </Grid>
            </Grid>

            <Box sx={{ mt: 3.5 }}>
              <SectionHeader number="3" title="Credit Card Exposure & Repayment Track Record" />
            </Box>
            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField fullWidth size="small" required type="number" label="Active Credit Cards Held" name="activeCreditCards" value={form.activeCreditCards} onChange={handleChange} />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField fullWidth size="small" required type="number" label="Avg. Monthly Card Spend (INR)" name="monthlyCardSpend" value={form.monthlyCardSpend} onChange={handleChange} />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField fullWidth size="small" required type="number" label="Past Payment Defaults (30+ DPD)" name="pastDefaultsCount" value={form.pastDefaultsCount} onChange={handleChange} />
              </Grid>
            </Grid>
            <Box sx={{ mt: 4, pt: 2.5, borderTop: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary' }}>
                <SecurityIcon sx={{ mr: 1, fontSize: 18, color: '#0284C7' }} />
                <Typography variant="caption">256-bit TLS & Camunda DMN Risk Policy Engine</Typography>
              </Box>
              <Button type="submit" variant="contained" disabled={loading} sx={{ px: 3.5, py: 1.1, bgcolor: '#0284C7', fontWeight: 700 }}>
                {loading ? <CircularProgress size={22} color="inherit" /> : 'Submit & Run Equifax Check'}
              </Button>
            </Box>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}


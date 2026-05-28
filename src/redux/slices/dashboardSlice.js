import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getDashboardStats, getMonthlyGrowth, getDepartmentDistribution, getSalaryAnalytics } from '../../services/dashboardService';

export const fetchDashboardStats = createAsyncThunk('dashboard/stats', async (_, { rejectWithValue }) => {
  try {
    const res = await getDashboardStats();
    return res.data.stats;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch stats');
  }
});

export const fetchMonthlyGrowth = createAsyncThunk('dashboard/monthlyGrowth', async (_, { rejectWithValue }) => {
  try {
    const res = await getMonthlyGrowth();
    return res.data.monthlyData;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch growth data');
  }
});

export const fetchDepartmentDistribution = createAsyncThunk('dashboard/departmentDistribution', async (_, { rejectWithValue }) => {
  try {
    const res = await getDepartmentDistribution();
    return res.data.distribution;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch distribution');
  }
});

export const fetchSalaryAnalytics = createAsyncThunk('dashboard/salaryAnalytics', async (_, { rejectWithValue }) => {
  try {
    const res = await getSalaryAnalytics();
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch salary data');
  }
});

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    stats: null,
    monthlyData: [],
    departmentDistribution: [],
    salaryAnalytics: null,
    salaryByDepartment: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardStats.pending, (state) => { state.loading = true; })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => { state.loading = false; state.stats = action.payload; })
      .addCase(fetchDashboardStats.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchMonthlyGrowth.fulfilled, (state, action) => { state.monthlyData = action.payload; })
      .addCase(fetchDepartmentDistribution.fulfilled, (state, action) => { state.departmentDistribution = action.payload; })
      .addCase(fetchSalaryAnalytics.fulfilled, (state, action) => {
        state.salaryAnalytics = action.payload.analytics;
        state.salaryByDepartment = action.payload.byDepartment;
      });
  },
});

export default dashboardSlice.reducer;

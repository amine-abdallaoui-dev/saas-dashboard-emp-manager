import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { checkIn, checkOut, getMyAttendance, getTodayStatus } from '../../services/attendanceService';

export const doCheckIn = createAsyncThunk('attendance/checkIn', async (_, { rejectWithValue }) => {
  try {
    const res = await checkIn();
    return res.data.attendance;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Check-in failed');
  }
});

export const doCheckOut = createAsyncThunk('attendance/checkOut', async (_, { rejectWithValue }) => {
  try {
    const res = await checkOut();
    return res.data.attendance;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Check-out failed');
  }
});

export const fetchMyAttendance = createAsyncThunk('attendance/fetchMy', async (params, { rejectWithValue }) => {
  try {
    const res = await getMyAttendance(params);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch attendance');
  }
});

export const fetchTodayStatus = createAsyncThunk('attendance/todayStatus', async (_, { rejectWithValue }) => {
  try {
    const res = await getTodayStatus();
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch status');
  }
});

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState: {
    records: [],
    todayStatus: null,
    pagination: { page: 1, limit: 10, total: 0, pages: 0 },
    loading: false,
    checkingIn: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(doCheckIn.pending, (state) => { state.checkingIn = true; })
      .addCase(doCheckIn.fulfilled, (state, action) => {
        state.checkingIn = false;
        state.todayStatus = { checkedIn: true, checkedOut: false, attendance: action.payload };
      })
      .addCase(doCheckIn.rejected, (state, action) => { state.checkingIn = false; state.error = action.payload; })
      .addCase(doCheckOut.pending, (state) => { state.checkingIn = true; })
      .addCase(doCheckOut.fulfilled, (state, action) => {
        state.checkingIn = false;
        state.todayStatus = { checkedIn: true, checkedOut: true, attendance: action.payload };
      })
      .addCase(doCheckOut.rejected, (state, action) => { state.checkingIn = false; state.error = action.payload; })
      .addCase(fetchMyAttendance.pending, (state) => { state.loading = true; })
      .addCase(fetchMyAttendance.fulfilled, (state, action) => {
        state.loading = false;
        state.records = action.payload.records;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchMyAttendance.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchTodayStatus.fulfilled, (state, action) => { state.todayStatus = action.payload; });
  },
});

export default attendanceSlice.reducer;

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { createLeave, getLeaves, getMyLeaves, updateLeaveStatus } from '../../services/leaveService';

export const addLeave = createAsyncThunk('leaves/create', async (data, { rejectWithValue }) => {
  try {
    const res = await createLeave(data);
    return res.data.leave;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create leave');
  }
});

export const fetchLeaves = createAsyncThunk('leaves/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const res = await getLeaves(params);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch leaves');
  }
});

export const fetchMyLeaves = createAsyncThunk('leaves/fetchMy', async (params, { rejectWithValue }) => {
  try {
    const res = await getMyLeaves(params);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch leaves');
  }
});

export const approveLeave = createAsyncThunk('leaves/approve', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await updateLeaveStatus(id, data);
    return res.data.leave;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update leave');
  }
});

const leaveSlice = createSlice({
  name: 'leaves',
  initialState: {
    leaves: [],
    pagination: { page: 1, limit: 10, total: 0, pages: 0 },
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchLeaves.pending, (state) => { state.loading = true; })
      .addCase(fetchLeaves.fulfilled, (state, action) => {
        state.loading = false;
        state.leaves = action.payload.leaves;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchLeaves.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchMyLeaves.pending, (state) => { state.loading = true; })
      .addCase(fetchMyLeaves.fulfilled, (state, action) => {
        state.loading = false;
        state.leaves = action.payload.leaves;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchMyLeaves.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(addLeave.fulfilled, (state, action) => { state.leaves.unshift(action.payload); })
      .addCase(approveLeave.fulfilled, (state, action) => {
        state.leaves = state.leaves.map(l => l._id === action.payload._id ? action.payload : l);
      });
  },
});

export default leaveSlice.reducer;

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getDepartments, createDepartment, updateDepartment, deleteDepartment } from '../../services/departmentService';

export const fetchDepartments = createAsyncThunk('departments/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const res = await getDepartments();
    return res.data.departments;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch departments');
  }
});

export const addDepartment = createAsyncThunk('departments/add', async (data, { rejectWithValue }) => {
  try {
    const res = await createDepartment(data);
    return res.data.department;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create department');
  }
});

export const editDepartment = createAsyncThunk('departments/edit', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await updateDepartment(id, data);
    return res.data.department;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update department');
  }
});

export const removeDepartment = createAsyncThunk('departments/remove', async (id, { rejectWithValue }) => {
  try {
    await deleteDepartment(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete department');
  }
});

const departmentSlice = createSlice({
  name: 'departments',
  initialState: { departments: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDepartments.pending, (state) => { state.loading = true; })
      .addCase(fetchDepartments.fulfilled, (state, action) => { state.loading = false; state.departments = action.payload; })
      .addCase(fetchDepartments.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(addDepartment.fulfilled, (state, action) => { state.departments.push(action.payload); })
      .addCase(editDepartment.fulfilled, (state, action) => {
        state.departments = state.departments.map(d => d._id === action.payload._id ? action.payload : d);
      })
      .addCase(removeDepartment.fulfilled, (state, action) => {
        state.departments = state.departments.filter(d => d._id !== action.payload);
      });
  },
});

export default departmentSlice.reducer;

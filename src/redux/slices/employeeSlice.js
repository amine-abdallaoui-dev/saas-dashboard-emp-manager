import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getEmployees, getEmployee, createEmployee, updateEmployee, deleteEmployee, getEmployeeStats } from '../../services/employeeService';

export const fetchEmployees = createAsyncThunk('employees/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const res = await getEmployees(params);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch employees');
  }
});

export const fetchEmployee = createAsyncThunk('employees/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const res = await getEmployee(id);
    return res.data.employee;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch employee');
  }
});

export const addEmployee = createAsyncThunk('employees/add', async (data, { rejectWithValue }) => {
  try {
    const res = await createEmployee(data);
    return res.data.employee;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create employee');
  }
});

export const editEmployee = createAsyncThunk('employees/edit', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await updateEmployee(id, data);
    return res.data.employee;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update employee');
  }
});

export const removeEmployee = createAsyncThunk('employees/remove', async (id, { rejectWithValue }) => {
  try {
    await deleteEmployee(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete employee');
  }
});

export const fetchEmployeeStats = createAsyncThunk('employees/stats', async (_, { rejectWithValue }) => {
  try {
    const res = await getEmployeeStats();
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch stats');
  }
});

const employeeSlice = createSlice({
  name: 'employees',
  initialState: {
    employees: [],
    employee: null,
    stats: null,
    pagination: { page: 1, limit: 10, total: 0, pages: 0 },
    loading: false,
    detailLoading: false,
    error: null,
  },
  reducers: {
    clearEmployee: (state) => { state.employee = null; },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        state.loading = false;
        state.employees = action.payload.employees;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchEmployees.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchEmployee.pending, (state) => { state.detailLoading = true; })
      .addCase(fetchEmployee.fulfilled, (state, action) => { state.detailLoading = false; state.employee = action.payload; })
      .addCase(fetchEmployee.rejected, (state, action) => { state.detailLoading = false; state.error = action.payload; })
      .addCase(addEmployee.fulfilled, (state, action) => { state.employees.unshift(action.payload); })
      .addCase(editEmployee.fulfilled, (state, action) => {
        state.employees = state.employees.map(e => e._id === action.payload._id ? action.payload : e);
        if (state.employee?._id === action.payload._id) state.employee = action.payload;
      })
      .addCase(removeEmployee.fulfilled, (state, action) => {
        state.employees = state.employees.filter(e => e._id !== action.payload);
        if (state.employee?._id === action.payload) state.employee = null;
      })
      .addCase(fetchEmployeeStats.fulfilled, (state, action) => { state.stats = action.payload; });
  },
});

export const { clearEmployee, clearError } = employeeSlice.actions;
export default employeeSlice.reducer;

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getTasks, getTask, createTask, updateTask, updateTaskStatus, deleteTask } from '../../services/taskService';

export const fetchTasks = createAsyncThunk('tasks/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const res = await getTasks(params);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch tasks');
  }
});

export const fetchTask = createAsyncThunk('tasks/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const res = await getTask(id);
    return res.data.task;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch task');
  }
});

export const addTask = createAsyncThunk('tasks/add', async (data, { rejectWithValue }) => {
  try {
    const res = await createTask(data);
    return res.data.task;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create task');
  }
});

export const editTask = createAsyncThunk('tasks/edit', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await updateTask(id, data);
    return res.data.task;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update task');
  }
});

export const changeTaskStatus = createAsyncThunk('tasks/changeStatus', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await updateTaskStatus(id, data);
    return res.data.task;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update task status');
  }
});

export const removeTask = createAsyncThunk('tasks/remove', async (id, { rejectWithValue }) => {
  try {
    await deleteTask(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete task');
  }
});

const taskSlice = createSlice({
  name: 'tasks',
  initialState: {
    tasks: [],
    task: null,
    pagination: { page: 1, limit: 10, total: 0, pages: 0 },
    loading: false,
    error: null,
  },
  reducers: { clearTask: (state) => { state.task = null; } },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => { state.loading = true; })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks = action.payload.tasks;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchTasks.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchTask.fulfilled, (state, action) => { state.task = action.payload; })
      .addCase(addTask.fulfilled, (state, action) => { state.tasks.unshift(action.payload); })
      .addCase(editTask.fulfilled, (state, action) => {
        state.tasks = state.tasks.map(t => t._id === action.payload._id ? action.payload : t);
      })
      .addCase(changeTaskStatus.fulfilled, (state, action) => {
        state.tasks = state.tasks.map(t => t._id === action.payload._id ? action.payload : t);
      })
      .addCase(removeTask.fulfilled, (state, action) => {
        state.tasks = state.tasks.filter(t => t._id !== action.payload);
      });
  },
});

export const { clearTask } = taskSlice.actions;
export default taskSlice.reducer;

import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axiosClient from './utils/axiosClient';

// Thunk to fetch all problems with in-memory caching check
export const fetchProblems = createAsyncThunk(
  'problems/fetchAll',
  async (options = {}, { getState, rejectWithValue }) => {
    const { force = false } = options;
    const state = getState().problems;
    
    // In-Memory Cache Hit: if already fetched and not forced, return cached list directly (0ms)
    if (state.isProblemsFetched && !force && state.problems.length > 0) {
      return state.problems;
    }

    try {
      const { data } = await axiosClient.get('/problem/getAllProblem');
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Thunk to fetch user's solved problems with cache check
export const fetchSolvedProblems = createAsyncThunk(
  'problems/fetchSolved',
  async (options = {}, { getState, rejectWithValue }) => {
    const { force = false } = options;
    const state = getState().problems;

    // Cache Hit check
    if (state.isSolvedFetched && !force && state.solvedProblems.length > 0) {
      return state.solvedProblems;
    }

    try {
      const { data } = await axiosClient.get('/problem/problemSolvedByUser');
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

const problemSlice = createSlice({
  name: 'problems',
  initialState: {
    problems: [],
    solvedProblems: [],
    isProblemsFetched: false,
    isSolvedFetched: false,
    loading: false,
    error: null,
  },
  reducers: {
    addSolvedProblem: (state, action) => {
      const problemId = action.payload;
      const alreadySolved = state.solvedProblems.some(sp => 
        (typeof sp === 'object' ? sp._id === problemId : sp === problemId)
      );
      if (!alreadySolved) {
        state.solvedProblems.push(problemId);
      }
    },
    invalidateProblemCache: (state) => {
      state.isProblemsFetched = false;
      state.problems = [];
    },
    clearProblemState: (state) => {
      state.problems = [];
      state.solvedProblems = [];
      state.isProblemsFetched = false;
      state.isSolvedFetched = false;
      state.loading = false;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProblems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProblems.fulfilled, (state, action) => {
        state.loading = false;
        state.problems = action.payload || [];
        state.isProblemsFetched = true;
      })
      .addCase(fetchProblems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchSolvedProblems.fulfilled, (state, action) => {
        state.solvedProblems = action.payload || [];
        state.isSolvedFetched = true;
      });
  }
});

export const { addSolvedProblem, invalidateProblemCache, clearProblemState } = problemSlice.actions;
export default problemSlice.reducer;

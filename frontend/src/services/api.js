import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const getCombinations   = ()     => api.get('/combinations');
export const saveCombination   = (nums) => api.post('/combinations', { numbers: nums });
export const deleteCombination = (id)   => api.delete(`/combinations/${id}`);

export const getSuggestion     = (mode, count) => api.get('/suggestions', { params: { mode, count } });
export const getFrequency      = ()     => api.get('/suggestions/frequency');
export const getRecentResults  = (limit = 5) => api.get('/lottery/recent', { params: { limit } });

import axios from 'axios'

const API_BASE_URL = 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

export const apiClient = {
  health: () => api.get('/health'),
  
  predictSingle: (customerData) => 
    api.post('/predict', customerData),
  
  predictBulk: (customers) =>
    api.post('/predict/bulk', { customers }),
  
  predictCsv: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/predict/csv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },
  
  trainModel: (dataPath = 'data/raw/telco_churn.csv') =>
    api.post('/train', { data_path: dataPath })
}

export default api

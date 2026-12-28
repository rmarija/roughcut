import axios from 'axios'

const PUBLIC_PATHS = ['auth/login/', 'auth/register/']

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token && !PUBLIC_PATHS.includes(config.url)) {
    config.headers.Authorization = `Token ${token}`
  }
  return config
})

export default api
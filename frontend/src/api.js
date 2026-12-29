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

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isPublic = PUBLIC_PATHS.includes(error.config?.url)
    if (error.response?.status === 401 && !isPublic) {
      localStorage.removeItem('token')
      window.location.assign('/login')
    }
    return Promise.reject(error)
  },
)

export default api
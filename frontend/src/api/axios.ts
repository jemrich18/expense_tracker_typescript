import axios from 'axios'
const baseURL = 'http://localhost:8000/api/'

const axiosInstance = axios.create({
    baseURL,
})

axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access')
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    },
    (error) => Promise.reject(error)
)

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      const refresh = localStorage.getItem('refresh')
      if (refresh) {
        try {
          const response = await axios.post(`${baseURL}token/refresh/`, {
            refresh,
          })
          const newAccess = response.data.access
          localStorage.setItem('access', newAccess)
          originalRequest.headers.Authorization = `Bearer ${newAccess}`
          return axiosInstance(originalRequest)
        } catch {
          localStorage.removeItem('access')
          localStorage.removeItem('refresh')
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(error)
  }
)

export default axiosInstance
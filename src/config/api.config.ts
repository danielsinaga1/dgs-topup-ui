export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  ENDPOINTS: {


    // Incident Reports
    PRODUCTS: '/products',
    PRODUCTS_BY_ID: (id: string) => `/products/${id}`,

    // Departments
    NOMINAL_OPTION: '/nominal-options',
    NOMINAL_OPTION_BY_ID: (id: string) => `/nominal-options/${id}`,

    
    PAYMENT: '/payments/process',
    LOGIN: '/auth/login',
    VERIFY: '/auth/verify', 
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
    PROFILE: '/auth/profile',
    COMMENTS: '/comments'
  },
} as const; 
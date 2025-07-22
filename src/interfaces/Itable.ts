import React from 'react';

// Base interfaces for common properties
interface BaseEntity {
  id: number;
  createdAt?: string;
  updatedAt?: string;
}

interface BaseTableItem {
  id: number | string;
}

// Top customers interface
export interface ITopCustomers extends BaseTableItem {
  username: string;
  order: number;
  price: string | number;
}

// Latest transactions type
export interface ILatestTransactions extends BaseTableItem {
  orderId: string;
  customer: string;
  totalPrice: string | number;
  date: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
}

// Customers table interface
export interface ICustomersTable extends BaseEntity {
  username: string;
  email: string;
  avatar?: string;
  phoneNumber?: string;
  totalOrders?: number;
  totalSpend?: string | number;
  location?: string;
  isActive?: boolean;
  lastLogin?: string;
}

// Product table interface
export interface IProductTable extends BaseEntity {
  slug: string;
  name: string;
  imagePath?: string;
  category: string;
  publisher: string;
  description?: string;
  isActive?: boolean;
  inventory?: number;
  price?: number;
  tags?: string[];
}

// Nominal option table interface
export interface INominalOptionTable extends BaseEntity {
  denom: string;
  price: number;
  sku_code?: string;
  discount?: number;
  isPopular?: boolean;
  name: string;
  productId?: number;
  isActive?: boolean;
}

// Games table interface
export interface IGamesTable extends BaseEntity {
  name: string;
  imgSrc: string;
  category?: string;
  publisher?: string;
  description?: string;
  isActive?: boolean;
  nominalOptions?: INominalOptionTable[];
}

// Form data interfaces for better type safety
export interface IProductFormData {
  slug: string;
  name: string;
  image_path?: File | null;
  category: string;
  publisher: string;
  description?: string;
  isActive?: boolean;
}

export interface INominalOptionFormData {
  denom: string;
  price: string;
  sku_code: string;
  discount: number | null;
  isPopular: boolean;
  name: string;
  productId?: number;
  isActive?: boolean;
}

export interface ICustomerFormData {
  username: string;
  email: string;
  phoneNumber?: string;
  location?: string;
  isActive?: boolean;
}

// Enhanced status types
export type OrderStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'refunded';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type UserRole = 'admin' | 'customer' | 'moderator';

// API response interfaces
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
  filter?: Record<string, any>;
}

// Union type for all table data - this is the key fix
export type TableDataUnion =
  | ITopCustomers
  | ILatestTransactions
  | ICustomersTable
  | IGamesTable
  | IProductTable
  | INominalOptionTable;

// Alias for backward compatibility - this fixes the type error
export type complex = TableDataUnion;

// Table column configuration interface
export interface TableColumn {
  id: string;
  label: string;
  sortable?: boolean;
  filterable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
  render?: (value: any, row: TableDataUnion) => React.ReactNode;
}

// Main table interface - fixed to match your component usage
export interface Itable {
  limit?: number;
  selectedCategory?: string;
  headData?: (string | TableColumn)[];
  bodyData?: TableDataUnion[];
}

// Enhanced table interface with better configuration
export interface ITable extends Itable {
  loading?: boolean;
  error?: string | null;
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    pageSize: number;
  };
  sorting?: {
    column: string;
    direction: 'asc' | 'desc';
  };
  onSort?: (column: string, direction: 'asc' | 'desc') => void;
  onPageChange?: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  onRowClick?: (row: TableDataUnion) => void;
  onRowSelect?: (selectedRows: TableDataUnion[]) => void;
  selectable?: boolean;
  actions?: {
    edit?: boolean;
    delete?: boolean;
    view?: boolean;
    custom?: Array<{
      label: string;
      icon?: string;
      onClick: (row: TableDataUnion) => void;
      condition?: (row: TableDataUnion) => boolean;
    }>;
  };
}

// Extended props interface for CustomTable - this is what fixes your error
export interface ExtendedProps extends Itable {
  renderCell?: (item: any, column: string) => React.ReactNode;
  onDelete?: (id: number) => Promise<void>;
}

// Filter interfaces for better search functionality
export interface TableFilters {
  search?: string;
  category?: string;
  status?: string;
  dateRange?: {
    start: string;
    end: string;
  };
  priceRange?: {
    min: number;
    max: number;
  };
  tags?: string[];
}

// Bulk action interfaces
export interface BulkAction {
  id: string;
  label: string;
  icon?: string;
  confirmationRequired?: boolean;
  confirmationMessage?: string;
  action: (selectedItems: TableDataUnion[]) => Promise<void>;
}

// Chart/Dashboard data interfaces
export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

export interface DashboardStats {
  totalCustomers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  recentTransactions: ILatestTransactions[];
  topCustomers: ITopCustomers[];
  popularProducts: IProductTable[];
}

// Export validation schemas (can be used with libraries like Yup or Zod)
export interface ValidationSchema {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  min?: number;
  max?: number;
  email?: boolean;
  url?: boolean;
  custom?: (value: any) => string | null;
}

export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'number' | 'select' | 'checkbox' | 'textarea' | 'file' | 'date';
  placeholder?: string;
  validation?: ValidationSchema;
  options?: Array<{ value: string | number; label: string }>;
  disabled?: boolean;
  readonly?: boolean;
}

// Generic CRUD operations interface
export interface CrudOperations<T> {
  create: (data: Partial<T>) => Promise<ApiResponse<T>>;
  read: (id: number) => Promise<ApiResponse<T>>;
  update: (id: number, data: Partial<T>) => Promise<ApiResponse<T>>;
  delete: (id: number) => Promise<ApiResponse<boolean>>;
  list: (params?: PaginationParams & TableFilters) => Promise<ApiResponse<T[]>>;
}

// Type guards for better type checking
export const isTopCustomer = (item: TableDataUnion): item is ITopCustomers => {
  return 'username' in item && 'order' in item && 'price' in item && !('email' in item);
};

export const isLatestTransaction = (item: TableDataUnion): item is ILatestTransactions => {
  return 'orderId' in item && 'customer' in item && 'totalPrice' in item;
};

export const isCustomer = (item: TableDataUnion): item is ICustomersTable => {
  return 'username' in item && 'email' in item && !('orderId' in item) && !('order' in item);
};

export const isProduct = (item: TableDataUnion): item is IProductTable => {
  return 'slug' in item && 'category' in item && 'publisher' in item;
};

export const isNominalOption = (item: TableDataUnion): item is INominalOptionTable => {
  return 'denom' in item && 'price' in item && typeof item.price === 'number';
};

export const isGame = (item: TableDataUnion): item is IGamesTable => {
  return 'imgSrc' in item && !('slug' in item);
};

// Utility types for better development experience
export type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type RequiredBy<T, K extends keyof T> = T & Required<Pick<T, K>>;

// Legacy support - marked as deprecated but maintained for compatibility
/** @deprecated Use ITopCustomers instead */
export type ItopCustomers = ITopCustomers;

/** @deprecated Use ILatestTransactions instead */
export type TlatestTransactions = ILatestTransactions;
import { api } from './apiClient';

export interface Role {
  id: number;
  code: string;
  name: string;
  title?: string;
  description?: string;
  departmentId?: number | null;
  isSystemRole: boolean;
  isActive: boolean;
  priority: number;
}

export interface Permission {
  id: number;
  code: string;
  name: string;
  title?: string;
  description?: string;
  module: string;
  subModule?: string;
  action?: string;
  isActive: boolean;
}

export interface RolePermission {
  id: number;
  roleId: number;
  permissionId: number;
  canCreate: boolean;
  canRead: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  canApprove: boolean;
  canExport: boolean;
  permission?: Permission;
}

export interface UserRole {
  id: number;
  userId: number;
  roleId: number;
  isActive: boolean;
  isPrimary: boolean;
  role?: Role;
}

export interface CreateRolePayload {
  code: string;
  name: string;
  description?: string;
  departmentId?: number | null;
  isSystemRole?: boolean;
  priority?: number;
  createdBy?: string;
}

export interface UpdateRolePayload {
  code?: string;
  name?: string;
  description?: string;
  departmentId?: number | null;
  priority?: number;
  isActive?: boolean;
  updatedBy?: string;
}

export interface CreatePermissionPayload {
  code: string;
  name: string;
  description?: string;
  module: string;
  subModule?: string;
  action?: string;
  createdBy?: string;
}

export interface RolePermissionPayload {
  roleId: number;
  permissionId: number;
  canCreate?: boolean;
  canRead?: boolean;
  canUpdate?: boolean;
  canDelete?: boolean;
  canApprove?: boolean;
  canExport?: boolean;
  createdBy?: string;
}

export const rbacApi = {
  // Roles
  listRoles:        () => api.get<Role[]>('/api/rbac/roles'),
  getRole:          (id: number) => api.get<Role>(`/api/rbac/roles/${id}`),
  createRole:       (body: CreateRolePayload) => api.post<Role>('/api/rbac/roles', body),
  updateRole:       (id: number, body: UpdateRolePayload) => api.put<Role>(`/api/rbac/roles/${id}`, body),
  deleteRole:       (id: number) => api.delete<void>(`/api/rbac/roles/${id}`),

  // Permissions
  listPermissions:  () => api.get<Permission[]>('/api/rbac/permissions'),
  listModules:      () => api.get<string[]>('/api/rbac/permissions/modules'),
  listByModule:     (module: string) => api.get<Permission[]>(`/api/rbac/permissions/module/${encodeURIComponent(module)}`),
  createPermission: (body: CreatePermissionPayload) => api.post<Permission>('/api/rbac/permissions', body),

  // Role <-> Permission
  getRolePermissions:  (roleId: number) => api.get<RolePermission[]>(`/api/rbac/roles/${roleId}/permissions`),
  assignPermission:    (body: RolePermissionPayload) => api.post<RolePermission>('/api/rbac/roles/permissions', body),
  removePermission:    (roleId: number, permissionId: number) =>
    api.delete<void>(`/api/rbac/roles/${roleId}/permissions/${permissionId}`),
  bulkSave: (roleId: number, items: Omit<RolePermissionPayload, 'roleId'>[]) =>
    api.put<RolePermission[]>(`/api/rbac/roles/${roleId}/permissions/bulk`, items),

  // User roles
  getUserRoles:        (userId: number) => api.get<UserRole[]>(`/api/rbac/users/${userId}/roles`),
  assignRoleToUser:    (userId: number, roleId: number, assignedBy = 'SYSTEM') =>
    api.post<UserRole>(`/api/rbac/users/${userId}/roles/${roleId}?assignedBy=${encodeURIComponent(assignedBy)}`, {}),
  removeRoleFromUser:  (userId: number, roleId: number) =>
    api.delete<void>(`/api/rbac/users/${userId}/roles/${roleId}`),
  setPrimaryRole:      (userId: number, roleId: number) =>
    api.put<void>(`/api/rbac/users/${userId}/roles/${roleId}/primary`, {}),

  // Users
  usersDropdown:    () => api.get<{ id: number; username: string; email: string }[]>('/api/rbac/users/dropdown'),
};

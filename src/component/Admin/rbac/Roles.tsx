import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from 'react-bootstrap';
import { Icon } from '@iconify/react';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';

import FormModal from '../UI/formModal/FormModal';
import Input from '../UI/input/Input';
import LoadingSpinner from '../UI/loadingSpinner/LoadingSpinner';
import { rbacApi, Role, CreateRolePayload } from '../../../api/rbacApi';
import classes from './Rbac.module.scss';

interface RoleFormData {
  code: string;
  name: string;
  description: string;
  priority: string;
}

const EMPTY_FORM: RoleFormData = { code: '', name: '', description: '', priority: '0' };

const Roles: React.FC = () => {
  const { t } = useTranslation();

  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<RoleFormData>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const loadRoles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await rbacApi.listRoles();
      setRoles(data ?? []);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load roles');
      toast.error(e?.message ?? 'Failed to load roles');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadRoles(); }, [loadRoles]);

  const isValid = useMemo(() =>
    form.code.trim().length > 0 && form.name.trim().length > 0,
    [form]
  );

  const closeModal = useCallback(() => {
    setShowModal(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  }, []);

  const openCreate = useCallback(() => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  }, []);

  const openEdit = useCallback((role: Role) => {
    setEditingId(role.id);
    setForm({
      code: role.code,
      name: role.name,
      description: role.description ?? '',
      priority: String(role.priority ?? 0),
    });
    setShowModal(true);
  }, []);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setForm(prev => ({ ...prev, [id]: value }));
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!isValid || submitting) return;
    setSubmitting(true);
    try {
      const payload: CreateRolePayload = {
        code: form.code.trim().toUpperCase(),
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        priority: Number(form.priority) || 0,
      };
      if (editingId == null) {
        await rbacApi.createRole(payload);
        toast.success(t('roleCreated', 'Role created'));
      } else {
        await rbacApi.updateRole(editingId, payload);
        toast.success(t('roleUpdated', 'Role updated'));
      }
      closeModal();
      loadRoles();
    } catch (e: any) {
      toast.error(e?.message ?? 'Save failed');
    } finally {
      setSubmitting(false);
    }
  }, [isValid, submitting, form, editingId, closeModal, loadRoles, t]);

  const handleDelete = useCallback(async (role: Role) => {
    if (role.isSystemRole) {
      toast.warning(t('cannotDeleteSystemRole', 'Cannot delete system role'));
      return;
    }
    if (!window.confirm(t('confirmDeleteRole', `Delete role ${role.name}?`) as string)) return;
    try {
      await rbacApi.deleteRole(role.id);
      toast.success(t('roleDeleted', 'Role deleted'));
      loadRoles();
    } catch (e: any) {
      toast.error(e?.message ?? 'Delete failed');
    }
  }, [loadRoles, t]);

  return (
    <section className={classes.rbacContainer}>
      <div className={classes.headerRow}>
        <h2 className={classes.sectionTitle}>{t('rolesManagement', 'Roles Management')}</h2>
        <div className={classes.actions}>
          <Button onClick={openCreate} className={classes.btnPrimary}>
            <Icon icon="mdi:plus" /> {t('addRole', 'Add Role')}
          </Button>
          <Button onClick={loadRoles} className={classes.btnSecondary} disabled={loading}>
            <Icon icon="mdi:sync" className={loading ? classes.iconSpin : ''} />
            {loading ? t('synchronizing', 'Synchronizing') : t('synchronize', 'Synchronize')}
          </Button>
        </div>
      </div>

      {loading && <LoadingSpinner />}
      {!loading && error && (
        <div className={classes.errorBox}>
          <Icon icon="mdi:alert-circle" /> {error}
        </div>
      )}

      {!loading && !error && (
        <div className={classes.tableWrap}>
          <table className={classes.table}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Code</th>
                <th>Name</th>
                <th>Description</th>
                <th>Priority</th>
                <th>System</th>
                <th>Active</th>
                <th style={{ width: 200 }}>{t('actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {roles.length === 0 ? (
                <tr><td colSpan={8} className={classes.empty}>{t('noDataAvailable', 'No data')}</td></tr>
              ) : roles.map(r => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td><strong>{r.code}</strong></td>
                  <td>{r.name}</td>
                  <td className={classes.muted}>{r.description ?? '-'}</td>
                  <td>{r.priority}</td>
                  <td>{r.isSystemRole ? <span className={classes.badge}>SYSTEM</span> : '-'}</td>
                  <td>
                    <span className={r.isActive ? classes.badgeOk : classes.badgeOff}>
                      {r.isActive ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </td>
                  <td className={classes.rowActions}>
                    <Link
                      to={`/admin/rbac/roles/${r.id}/permissions`}
                      className={classes.btnLink}
                      title={t('managePermissions', 'Manage permissions') as string}
                    >
                      <Icon icon="mdi:shield-key" /> {t('permissions', 'Permissions')}
                    </Link>
                    <button className={classes.btnIcon} onClick={() => openEdit(r)} title={t('edit', 'Edit') as string}>
                      <Icon icon="mdi:pencil" />
                    </button>
                    <button
                      className={`${classes.btnIcon} ${classes.danger}`}
                      onClick={() => handleDelete(r)}
                      disabled={r.isSystemRole}
                      title={t('delete', 'Delete') as string}
                    >
                      <Icon icon="mdi:delete" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <FormModal
          title={editingId == null ? t('addRole', 'Add Role') as string : t('editRole', 'Edit Role') as string}
          onConfirm={handleSubmit}
          onCancel={closeModal}
          confirmDisabled={!isValid || submitting}
          confirmText={submitting ? (t('submitting', 'Submitting') as string) : (t('save', 'Save') as string)}
        >
          <form className={classes.form} onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
            <Input id="code" type="text" label={t('code', 'Code') as string}
                   placeholder="ROLE_NAME" value={form.code} onChange={handleChange} required />
            <Input id="name" type="text" label={t('name', 'Name') as string}
                   placeholder="Display name" value={form.name} onChange={handleChange} required />
            <Input id="description" type="text" label={t('description', 'Description') as string}
                   placeholder="Optional" value={form.description} onChange={handleChange} />
            <Input id="priority" type="number" label={t('priority', 'Priority') as string}
                   placeholder="0" value={form.priority} onChange={handleChange} />
          </form>
        </FormModal>
      )}
    </section>
  );
};

export default Roles;

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { Icon } from '@iconify/react';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';

import FormModal from '../UI/formModal/FormModal';
import Input from '../UI/input/Input';
import LoadingSpinner from '../UI/loadingSpinner/LoadingSpinner';
import { rbacApi, Permission, CreatePermissionPayload } from '../../../api/rbacApi';
import classes from './Rbac.module.scss';

interface PermFormData {
  code: string;
  name: string;
  module: string;
  subModule: string;
  action: string;
  description: string;
}

const EMPTY: PermFormData = { code: '', name: '', module: '', subModule: '', action: '', description: '' };

const Permissions: React.FC = () => {
  const { t } = useTranslation();

  const [items, setItems] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filterModule, setFilterModule] = useState<string>('');
  const [search, setSearch] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<PermFormData>(EMPTY);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await rbacApi.listPermissions();
      setItems(data ?? []);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load permissions');
      toast.error(e?.message ?? 'Failed to load permissions');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const modules = useMemo(() => {
    const set = new Set<string>();
    items.forEach(p => p.module && set.add(p.module));
    return Array.from(set).sort();
  }, [items]);

  const grouped = useMemo(() => {
    const term = search.trim().toLowerCase();
    const filtered = items.filter(p => {
      if (filterModule && p.module !== filterModule) return false;
      if (!term) return true;
      return [p.code, p.name, p.description, p.module, p.action]
        .some(v => (v ?? '').toLowerCase().includes(term));
    });
    const byModule = new Map<string, Permission[]>();
    filtered.forEach(p => {
      const arr = byModule.get(p.module) ?? [];
      arr.push(p);
      byModule.set(p.module, arr);
    });
    return Array.from(byModule.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [items, filterModule, search]);

  const isValid = useMemo(() =>
    form.code.trim().length > 0 && form.name.trim().length > 0 && form.module.trim().length > 0,
    [form]
  );

  const openCreate = useCallback(() => {
    setForm(EMPTY);
    setShowModal(true);
  }, []);

  const closeModal = useCallback(() => {
    setShowModal(false);
    setForm(EMPTY);
  }, []);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setForm(prev => ({ ...prev, [id]: value }));
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!isValid || submitting) return;
    setSubmitting(true);
    try {
      const payload: CreatePermissionPayload = {
        code: form.code.trim(),
        name: form.name.trim(),
        module: form.module.trim(),
        subModule: form.subModule.trim() || undefined,
        action: form.action.trim() || undefined,
        description: form.description.trim() || undefined,
      };
      await rbacApi.createPermission(payload);
      toast.success(t('permissionCreated', 'Permission created'));
      closeModal();
      load();
    } catch (e: any) {
      toast.error(e?.message ?? 'Save failed');
    } finally {
      setSubmitting(false);
    }
  }, [isValid, submitting, form, closeModal, load, t]);

  return (
    <section className={classes.rbacContainer}>
      <div className={classes.headerRow}>
        <h2 className={classes.sectionTitle}>{t('permissionsManagement', 'Permissions Management')}</h2>
        <div className={classes.actions}>
          <Button onClick={openCreate} className={classes.btnPrimary}>
            <Icon icon="mdi:plus" /> {t('addPermission', 'Add Permission')}
          </Button>
          <Button onClick={load} className={classes.btnSecondary} disabled={loading}>
            <Icon icon="mdi:sync" className={loading ? classes.iconSpin : ''} />
            {loading ? t('synchronizing', 'Synchronizing') : t('synchronize', 'Synchronize')}
          </Button>
        </div>
      </div>

      <div className={classes.filtersRow}>
        <select
          className={classes.select}
          value={filterModule}
          onChange={(e) => setFilterModule(e.target.value)}
        >
          <option value="">{t('allModules', 'All Modules')}</option>
          {modules.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <input
          className={classes.searchInput}
          type="text"
          placeholder={t('search', 'Search') as string}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading && <LoadingSpinner />}
      {!loading && error && (
        <div className={classes.errorBox}>
          <Icon icon="mdi:alert-circle" /> {error}
        </div>
      )}

      {!loading && !error && (
        <div className={classes.groupsWrap}>
          {grouped.length === 0 ? (
            <div className={classes.empty}>{t('noDataAvailable', 'No data')}</div>
          ) : grouped.map(([module, perms]) => (
            <div className={classes.moduleCard} key={module}>
              <div className={classes.moduleHeader}>
                <Icon icon="mdi:folder-cog" />
                <span>{module}</span>
                <span className={classes.count}>{perms.length}</span>
              </div>
              <div className={classes.tableWrap}>
                <table className={classes.table}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Code</th>
                      <th>Name</th>
                      <th>Sub Module</th>
                      <th>Action</th>
                      <th>Description</th>
                      <th>Active</th>
                    </tr>
                  </thead>
                  <tbody>
                    {perms.map(p => (
                      <tr key={p.id}>
                        <td>{p.id}</td>
                        <td><strong>{p.code}</strong></td>
                        <td>{p.name}</td>
                        <td className={classes.muted}>{p.subModule ?? '-'}</td>
                        <td>{p.action ?? '-'}</td>
                        <td className={classes.muted}>{p.description ?? '-'}</td>
                        <td>
                          <span className={p.isActive ? classes.badgeOk : classes.badgeOff}>
                            {p.isActive ? 'ACTIVE' : 'INACTIVE'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <FormModal
          title={t('addPermission', 'Add Permission') as string}
          onConfirm={handleSubmit}
          onCancel={closeModal}
          confirmDisabled={!isValid || submitting}
          confirmText={submitting ? (t('submitting', 'Submitting') as string) : (t('save', 'Save') as string)}
        >
          <form className={classes.form} onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
            <Input id="code" type="text" label={t('code', 'Code') as string}
                   placeholder="product:read" value={form.code} onChange={handleChange} required />
            <Input id="name" type="text" label={t('name', 'Name') as string}
                   placeholder="Read Product" value={form.name} onChange={handleChange} required />
            <Input id="module" type="text" label={t('module', 'Module') as string}
                   placeholder="product" value={form.module} onChange={handleChange} required />
            <Input id="subModule" type="text" label={t('subModule', 'Sub Module') as string}
                   placeholder="Optional" value={form.subModule} onChange={handleChange} />
            <Input id="action" type="text" label={t('action', 'Action') as string}
                   placeholder="read | create | update | delete" value={form.action} onChange={handleChange} />
            <Input id="description" type="text" label={t('description', 'Description') as string}
                   placeholder="Optional" value={form.description} onChange={handleChange} />
          </form>
        </FormModal>
      )}
    </section>
  );
};

export default Permissions;

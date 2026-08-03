import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Button } from 'react-bootstrap';
import { Icon } from '@iconify/react';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';

import LoadingSpinner from '../UI/loadingSpinner/LoadingSpinner';
import { rbacApi, Permission, Role, RolePermission } from '../../../api/rbacApi';
import classes from './Rbac.module.scss';

type ActionKey = 'canRead' | 'canCreate' | 'canUpdate' | 'canDelete' | 'canApprove' | 'canExport';
const ACTIONS: { key: ActionKey; label: string; icon: string }[] = [
  { key: 'canRead',    label: 'Read',    icon: 'mdi:eye' },
  { key: 'canCreate',  label: 'Create',  icon: 'mdi:plus-circle' },
  { key: 'canUpdate',  label: 'Update',  icon: 'mdi:pencil' },
  { key: 'canDelete',  label: 'Delete',  icon: 'mdi:delete' },
  { key: 'canApprove', label: 'Approve', icon: 'mdi:check-decagram' },
  { key: 'canExport',  label: 'Export',  icon: 'mdi:download' },
];

interface MatrixCell {
  canRead: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  canApprove: boolean;
  canExport: boolean;
}

const emptyCell = (): MatrixCell => ({
  canRead: false, canCreate: false, canUpdate: false,
  canDelete: false, canApprove: false, canExport: false,
});

const RolePermissionMatrix: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { roleId: roleIdParam } = useParams<{ roleId: string }>();
  const roleId = Number(roleIdParam);

  const [role, setRole] = useState<Role | null>(null);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [matrix, setMatrix] = useState<Record<number, MatrixCell>>({});
  const [initialMatrix, setInitialMatrix] = useState<Record<number, MatrixCell>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [moduleFilter, setModuleFilter] = useState<string>('');
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    if (!roleId || Number.isNaN(roleId)) {
      setError('Invalid role id');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [roleRes, permsRes, rolePermsRes] = await Promise.all([
        rbacApi.getRole(roleId),
        rbacApi.listPermissions(),
        rbacApi.getRolePermissions(roleId),
      ]);
      setRole(roleRes);
      setPermissions(permsRes ?? []);

      const m: Record<number, MatrixCell> = {};
      (permsRes ?? []).forEach(p => { m[p.id] = emptyCell(); });
      (rolePermsRes ?? []).forEach((rp: RolePermission) => {
        m[rp.permissionId] = {
          canRead: !!rp.canRead,
          canCreate: !!rp.canCreate,
          canUpdate: !!rp.canUpdate,
          canDelete: !!rp.canDelete,
          canApprove: !!rp.canApprove,
          canExport: !!rp.canExport,
        };
      });
      setMatrix(m);
      setInitialMatrix(JSON.parse(JSON.stringify(m)));
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load');
      toast.error(e?.message ?? 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, [roleId]);

  useEffect(() => { load(); }, [load]);

  const modules = useMemo(() => {
    const set = new Set<string>();
    permissions.forEach(p => p.module && set.add(p.module));
    return Array.from(set).sort();
  }, [permissions]);

  const grouped = useMemo(() => {
    const term = search.trim().toLowerCase();
    const filtered = permissions.filter(p => {
      if (moduleFilter && p.module !== moduleFilter) return false;
      if (!term) return true;
      return [p.code, p.name, p.description, p.action].some(v => (v ?? '').toLowerCase().includes(term));
    });
    const byModule = new Map<string, Permission[]>();
    filtered.forEach(p => {
      const arr = byModule.get(p.module) ?? [];
      arr.push(p);
      byModule.set(p.module, arr);
    });
    return Array.from(byModule.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [permissions, moduleFilter, search]);

  const isDirty = useMemo(() => {
    if (Object.keys(matrix).length !== Object.keys(initialMatrix).length) return true;
    return Object.keys(matrix).some(k => {
      const id = Number(k);
      const a = matrix[id]; const b = initialMatrix[id];
      if (!a || !b) return true;
      return ACTIONS.some(act => a[act.key] !== b[act.key]);
    });
  }, [matrix, initialMatrix]);

  const togglePermission = useCallback((permissionId: number, action: ActionKey) => {
    setMatrix(prev => {
      const cell = prev[permissionId] ?? emptyCell();
      const next = { ...cell, [action]: !cell[action] };
      // Convention: any action enabled implies Read.
      if (action !== 'canRead' && next[action]) next.canRead = true;
      return { ...prev, [permissionId]: next };
    });
  }, []);

  const toggleAllForPermission = useCallback((permissionId: number, value: boolean) => {
    setMatrix(prev => {
      const next: MatrixCell = {
        canRead: value, canCreate: value, canUpdate: value,
        canDelete: value, canApprove: value, canExport: value,
      };
      return { ...prev, [permissionId]: next };
    });
  }, []);

  const toggleModuleAll = useCallback((modulePerms: Permission[], value: boolean) => {
    setMatrix(prev => {
      const out = { ...prev };
      modulePerms.forEach(p => {
        out[p.id] = {
          canRead: value, canCreate: value, canUpdate: value,
          canDelete: value, canApprove: value, canExport: value,
        };
      });
      return out;
    });
  }, []);

  const handleSave = useCallback(async () => {
    if (!roleId || saving) return;
    setSaving(true);
    try {
      const items = permissions
        .map(p => ({
          permissionId: p.id,
          ...(matrix[p.id] ?? emptyCell()),
        }))
        .filter(it => ACTIONS.some(a => (it as any)[a.key])); // only keep granted rows

      await rbacApi.bulkSave(roleId, items);
      toast.success(t('rolePermissionsSaved', 'Role permissions saved'));
      setInitialMatrix(JSON.parse(JSON.stringify(matrix)));
    } catch (e: any) {
      toast.error(e?.message ?? 'Save failed');
    } finally {
      setSaving(false);
    }
  }, [roleId, saving, permissions, matrix, t]);

  const handleReset = useCallback(() => {
    setMatrix(JSON.parse(JSON.stringify(initialMatrix)));
  }, [initialMatrix]);

  if (loading) {
    return <section className={classes.rbacContainer}><LoadingSpinner /></section>;
  }

  return (
    <section className={classes.rbacContainer}>
      <div className={classes.headerRow}>
        <div>
          <div className={classes.breadcrumb}>
            <Link to="/admin/rbac/roles"><Icon icon="mdi:arrow-left" /> {t('backToRoles', 'Back to Roles')}</Link>
          </div>
          <h2 className={classes.sectionTitle}>
            {t('matrixFor', 'Permission Matrix for')}: <span className={classes.accent}>{role?.name ?? '...'}</span>
            {role?.code && <span className={classes.codePill}>{role.code}</span>}
          </h2>
        </div>
        <div className={classes.actions}>
          <Button onClick={handleReset} className={classes.btnSecondary} disabled={!isDirty || saving}>
            <Icon icon="mdi:undo" /> {t('reset', 'Reset')}
          </Button>
          <Button onClick={handleSave} className={classes.btnPrimary} disabled={!isDirty || saving}>
            <Icon icon="mdi:content-save" /> {saving ? t('saving', 'Saving...') : t('saveChanges', 'Save Changes')}
          </Button>
        </div>
      </div>

      {error && (
        <div className={classes.errorBox}>
          <Icon icon="mdi:alert-circle" /> {error}
          <button className={classes.btnLink} onClick={() => navigate('/admin/rbac/roles')}>
            {t('back', 'Back')}
          </button>
        </div>
      )}

      <div className={classes.filtersRow}>
        <select
          className={classes.select}
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
        >
          <option value="">{t('allModules', 'All Modules')}</option>
          {modules.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <input
          className={classes.searchInput}
          type="text"
          placeholder={t('searchPermissions', 'Search permissions') as string}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className={classes.legend}>
          <span className={classes.legendItem}><span className={classes.dotOn} /> {t('granted', 'Granted')}</span>
          <span className={classes.legendItem}><span className={classes.dotOff} /> {t('denied', 'Denied')}</span>
        </div>
      </div>

      {grouped.length === 0 ? (
        <div className={classes.empty}>{t('noDataAvailable', 'No data')}</div>
      ) : grouped.map(([module, perms]) => (
        <div className={classes.moduleCard} key={module}>
          <div className={classes.moduleHeader}>
            <Icon icon="mdi:folder-cog" />
            <span>{module}</span>
            <span className={classes.count}>{perms.length}</span>
            <div className={classes.moduleHeaderActions}>
              <button className={classes.btnGhost} onClick={() => toggleModuleAll(perms, true)}>
                <Icon icon="mdi:check-all" /> {t('grantAll', 'Grant All')}
              </button>
              <button className={classes.btnGhost} onClick={() => toggleModuleAll(perms, false)}>
                <Icon icon="mdi:close-octagon-outline" /> {t('revokeAll', 'Revoke All')}
              </button>
            </div>
          </div>
          <div className={classes.tableWrap}>
            <table className={`${classes.table} ${classes.matrixTable}`}>
              <thead>
                <tr>
                  <th>Permission</th>
                  <th>Code</th>
                  {ACTIONS.map(a => (
                    <th key={a.key} className={classes.actionCol} title={a.label}>
                      <Icon icon={a.icon} /> {a.label}
                    </th>
                  ))}
                  <th>All</th>
                </tr>
              </thead>
              <tbody>
                {perms.map(p => {
                  const cell = matrix[p.id] ?? emptyCell();
                  const allOn = ACTIONS.every(a => cell[a.key]);
                  return (
                    <tr key={p.id}>
                      <td>
                        <div className={classes.permName}>{p.name}</div>
                        {p.description && <div className={classes.muted}>{p.description}</div>}
                      </td>
                      <td><code className={classes.codeText}>{p.code}</code></td>
                      {ACTIONS.map(a => (
                        <td key={a.key} className={classes.actionCol}>
                          <label className={classes.toggle}>
                            <input
                              type="checkbox"
                              checked={cell[a.key]}
                              onChange={() => togglePermission(p.id, a.key)}
                            />
                            <span className={classes.toggleBox} />
                          </label>
                        </td>
                      ))}
                      <td className={classes.actionCol}>
                        <label className={classes.toggle}>
                          <input
                            type="checkbox"
                            checked={allOn}
                            onChange={() => toggleAllForPermission(p.id, !allOn)}
                          />
                          <span className={`${classes.toggleBox} ${classes.allBox}`} />
                        </label>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </section>
  );
};

export default RolePermissionMatrix;

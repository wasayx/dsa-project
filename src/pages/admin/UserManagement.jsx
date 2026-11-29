import { useState } from 'react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Table from '../../components/common/Table.jsx';
import Badge, { statusTone } from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { formatDate } from '../../utils/constants.js';

export default function UserManagement() {
  const { users, updateRecord } = useData();
  const { profile } = useAuth();
  const toast = useToast();
  const [saving, setSaving] = useState(null);

  const setRole = async (u, role) => {
    if (u.id === profile?.uid) return toast.error('You cannot change your own role here.');
    setSaving(u.id);
    try {
      await updateRecord('users', u.id, { role });
      toast.success(`Role updated to ${role}`);
    } catch (e) { toast.error(e.message); }
    finally { setSaving(null); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="User Management" description="Manage user roles and account status. Role changes should be protected by Firestore rules." />
      <Table
        columns={[
          { header: 'User', render: (r) => <div><div className="font-medium text-slate-900">{r.name || '—'}</div><div className="text-xs text-slate-500">{r.email}</div></div> },
          { header: 'Role', render: (r) => <Badge tone={r.role==='ADMIN'?'purple':r.role==='MANAGER'?'blue':'slate'}>{r.role}</Badge> },
          { header: 'Status', render: (r) => <Badge tone={statusTone(r.status || 'active')}>{r.status || 'active'}</Badge> },
          { header: 'Created', render: (r) => formatDate(r.createdAt) },
          { header: 'Actions', render: (r) => (
            <div className="flex gap-2">
              {['ADMIN','MANAGER','STAFF'].map((role) => (
                <Button key={role} size="sm" variant={r.role===role?'primary':'secondary'} disabled={saving===r.id} onClick={() => setRole(r, role)}>{role}</Button>
              ))}
            </div>
          ) },
        ]}
        rows={users}
        empty="No users found."
      />
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <strong>Security note:</strong> Client-side role checks are for UX only. Firestore Security Rules must enforce that only authorized admins can modify user roles. Do not use public rules in production.
      </div>
    </div>
  );
}

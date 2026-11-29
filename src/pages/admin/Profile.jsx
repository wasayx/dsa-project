import { useAuth } from '../../context/AuthContext.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import { Card, CardContent } from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';

export default function Profile() {
  const { user, profile } = useAuth();
  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Profile" description="Your account information." />
      <Card>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-100 text-xl font-bold text-primary-700">{(profile?.name||user?.email||'U').charAt(0).toUpperCase()}</div>
            <div>
              <div className="text-lg font-semibold text-slate-900">{profile?.name || 'User'}</div>
              <div className="text-sm text-slate-500">{profile?.email || user?.email}</div>
            </div>
          </div>
          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <div><span className="text-slate-500">Role:</span> <Badge tone={profile?.role==='ADMIN'?'purple':profile?.role==='MANAGER'?'blue':'slate'}>{profile?.role}</Badge></div>
            <div><span className="text-slate-500">Status:</span> <span className="font-medium text-slate-800">{profile?.status || 'active'}</span></div>
            <div><span className="text-slate-500">UID:</span> <span className="font-mono text-xs text-slate-600">{user?.uid}</span></div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

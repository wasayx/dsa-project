import { useState } from 'react';
import PageHeader from '../../components/common/PageHeader.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { storageGet, storageSet } from '../../utils/storage.js';
import { seedDemoData } from '../../utils/seed.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Settings() {
  const toast = useToast();
  const { role } = useAuth();
  const [dense, setDense] = useState(() => storageGet('dense-mode', false));
  const [seeding, setSeeding] = useState(false);

  const save = () => {
    storageSet('dense-mode', dense);
    toast.success('Settings saved locally');
  };

  const runSeed = async () => {
    if (!['ADMIN'].includes(role)) return toast.error('Only admins can seed data');
    if (!window.confirm('Seed demo data into Firestore? Existing records will not be overwritten.')) return;
    setSeeding(true);
    try {
      const res = await seedDemoData();
      toast.success(`Seed complete: ${res.message}`);
    } catch (e) { toast.error(e.message); }
    finally { setSeeding(false); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Settings" description="Application preferences and admin utilities." />
      <Card>
        <CardHeader><CardTitle>Interface Preferences</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <label className="flex items-center gap-3 text-sm text-slate-700">
            <input type="checkbox" checked={dense} onChange={(e) => setDense(e.target.checked)} />
            Dense table mode (stored in localStorage)
          </label>
          <Button onClick={save}>Save Preferences</Button>
        </CardContent>
      </Card>
      {role === 'ADMIN' && (
        <Card>
          <CardHeader><CardTitle>Development / Demo Data</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-slate-600">Populate Firestore with sample products, categories, customers, suppliers, warehouses, orders, and transactions. Safe to run only when collections are empty; existing records are not overwritten.</p>
            <Button variant="secondary" onClick={runSeed} loading={seeding}>Seed Demo Data</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import Button from '../../components/common/Button.jsx';

export default function Unauthorized() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600"><ShieldAlert className="h-7 w-7" /></div>
        <h1 className="text-2xl font-bold text-slate-900">Access denied</h1>
        <p className="mt-2 text-sm text-slate-500">You don't have permission to view this page.</p>
        <Link to="/dashboard"><Button className="mt-5">Go to Dashboard</Button></Link>
      </div>
    </div>
  );
}

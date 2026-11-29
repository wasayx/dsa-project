import { AlertTriangle, Boxes, ExternalLink } from 'lucide-react';
import { missingFirebaseConfig } from '../../firebase/config.js';

export default function Setup() {
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-600 text-white"><Boxes className="h-5 w-5" /></div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">StockSphere Setup Required</h1>
            <p className="text-sm text-slate-500">Connect Firebase to start using the application.</p>
          </div>
        </div>
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <div className="flex items-center gap-2 font-semibold"><AlertTriangle className="h-4 w-4" />Missing Firebase configuration</div>
          <p className="mt-1">Add the following keys to your <code className="rounded bg-amber-100 px-1">.env</code> file and restart the dev server:</p>
          <ul className="mt-2 list-disc pl-5">
            {missingFirebaseConfig.map((k) => <li key={k}><code>{k}</code></li>)}
          </ul>
        </div>
        <div className="mt-6 space-y-3 text-sm text-slate-600">
          <p className="font-semibold text-slate-800">Steps</p>
          <ol className="list-decimal space-y-2 pl-5">
            <li>Create a Firebase project and enable <strong>Email/Password Authentication</strong>.</li>
            <li>Create a <strong>Cloud Firestore</strong> database (Spark plan is sufficient).</li>
            <li>Copy <code>.env.example</code> to <code>.env</code> and fill in your Firebase web app config.</li>
            <li>Apply Firestore security rules from <code>firestore.rules</code>.</li>
            <li>Restart <code>npm run dev</code>.</li>
          </ol>
        </div>
      </div>
    </div>
  );
}

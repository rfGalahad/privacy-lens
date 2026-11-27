import { Download, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { MOCK_PROFILE } from '../mockSettings';
import { SectionCard } from '@/components/ui/SectionCard';
import Alert from '@/components/feedback/Alert';



const CONFIRM_WORD = 'DELETE';

export const AccountSection = () => {

  const [typed, setTyped] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const handleExport = () => {
    // later: fetch the user's profile, PIAs and reviews
    const blob = new Blob([JSON.stringify({ profile: MOCK_PROFILE }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement('a'), { href: url, download: 'my-privacy-lens-data.json' }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <SectionCard icon={Trash2} title="Data and Account">
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-text-primary">Export my data</p>
            <p className="text-xs text-text-secondary">Download your profile and PIAs as a JSON file.</p>
          </div>
          <button type="button" onClick={handleExport}
            className="flex items-center gap-2 rounded-sm border border-border px-3 py-2 text-sm text-text-primary hover:bg-surface-2">
            <Download className="h-4 w-4" /> Export
          </button>
        </div>

        <div className="border-t border-border pt-5">
          {!isOpen ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-error">Delete account</p>
                <p className="text-xs text-text-secondary">Permanently removes your account and all your PIAs.</p>
              </div>
              <button type="button" onClick={() => setIsOpen(true)}
                className="rounded-sm border border-error px-3 py-2 text-sm text-error hover:bg-error-dim">
                Delete account
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <Alert variant="error" title="This cannot be undone">
                Your PIAs, assessments and reviews will be permanently deleted.
              </Alert>
              <label className="flex flex-col gap-1 text-sm text-text-secondary">
                Type {CONFIRM_WORD} to confirm
                <input value={typed} onChange={(e) => setTyped(e.target.value)}
                  className="max-w-xs rounded-sm border border-input-border bg-input-bg px-3 py-2 text-sm text-text-primary focus:border-input-border-focus focus:outline-none" />
              </label>
              <div className="flex gap-2">
                <button type="button" onClick={() => { setIsOpen(false); setTyped(''); }}
                  className="rounded-sm border border-border px-3 py-2 text-sm text-text-primary hover:bg-surface-2">
                  Cancel
                </button>
                <button type="button" disabled={typed !== CONFIRM_WORD}
                  onClick={() => window.alert('Later: call a delete-account edge function')}
                  className="rounded-sm bg-error px-3 py-2 text-sm font-semibold text-white disabled:opacity-40">
                  Permanently delete
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </SectionCard>
  );
};
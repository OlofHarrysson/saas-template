import { Suspense, use, useState, type SubmitEvent } from 'react';
import type { Settings } from '../lib/settings';
import { ErrorBoundary } from './ErrorBoundary';
import { loadSettings, saveSettings } from './settings-api';

export function App() {
  const [settings] = useState(loadSettings);
  return (
    <ErrorBoundary>
      <Suspense fallback={<p>Loading…</p>}>
        <Greeting settings={settings} />
      </Suspense>
    </ErrorBoundary>
  );
}

/** Example screen: replace it with the product's first one. */
function Greeting({ settings }: { settings: Promise<Settings> }) {
  const [saved, setSaved] = useState(use(settings));
  const [name, setName] = useState(saved.displayName);
  const [status, setStatus] = useState<'idle' | 'saving' | 'failed'>('idle');

  async function save(event: SubmitEvent) {
    event.preventDefault();
    setStatus('saving');
    try {
      const result = await saveSettings({ displayName: name });
      setSaved(result);
      setName(result.displayName);
      setStatus('idle');
    } catch (error) {
      console.error(error);
      setStatus('failed');
    }
  }

  return (
    <>
      <h1 className="text-3xl font-bold break-words">Hello{saved.displayName && `, ${saved.displayName}`}</h1>
      <form onSubmit={save} className="mt-8">
        <label className="mb-2 block text-sm" htmlFor="name">What should we call you?</label>
        <input id="name" className="input w-full" maxLength={80} value={name} onChange={event => setName(event.target.value)} />
        <button className="btn btn-primary mt-3 w-full" disabled={status === 'saving'}>Save</button>
        {status === 'failed' && <p role="alert" className="mt-3">Could not save. Try again.</p>}
      </form>
    </>
  );
}

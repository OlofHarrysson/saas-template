import { settingsSchema, type Settings } from '../lib/settings';

async function request(init?: RequestInit): Promise<Settings> {
  const response = await fetch('/api/settings', init);
  if (response.status === 401) location.assign('/sign-in');
  if (!response.ok) throw new Error(`Settings request failed with ${response.status}`);
  return settingsSchema.parse(await response.json());
}

export const loadSettings = () => request();

export const saveSettings = (settings: Settings) => request({
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(settings),
});

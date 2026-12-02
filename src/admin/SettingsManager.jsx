import { useEffect, useState } from 'react';
import { db, unwrap } from '../lib/supabase';
import { useQuery } from '../lib/hooks';
import { Loading, ErrorState } from '../components/States';
import { Field, ImageField, Panel, useToast } from './common';

const GROUPS = [
  { title: 'Brand', fields: [
    { key: 'logo_url', label: 'Logo', type: 'image', hint: 'Upload the original black logo. It is inverted to white automatically on dark backgrounds.' },
    { key: 'hero_image', label: 'Homepage background photo', type: 'image' },
  ] },
  { title: 'Homepage text', fields: [
    { key: 'hero_headline', label: 'Homepage headline' },
    { key: 'hero_description', label: 'Homepage description', type: 'textarea' },
  ] },
  { title: 'Contact details', fields: [
    { key: 'phone', label: 'Phone number' },
    { key: 'whatsapp', label: 'WhatsApp number', hint: 'Include the country code, for example +94 77 000 0000.' },
    { key: 'email', label: 'Email', type: 'email' },
    { key: 'location', label: 'Location' },
  ] },
  { title: 'Social media', fields: [
    { key: 'facebook_url', label: 'Facebook URL', type: 'url' },
    { key: 'instagram_url', label: 'Instagram URL', type: 'url' },
    { key: 'youtube_url', label: 'YouTube channel URL', type: 'url' },
  ] },
];

export default function SettingsManager() {
  const { data, loading, error, reload } = useQuery(async () => {
    const rows = unwrap(await db().from('site_settings').select('setting_key,setting_value'));
    return Object.fromEntries(rows.map((r) => [r.setting_key, r.setting_value || '']));
  }, []);
  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);
  const notify = useToast();
  useEffect(() => { if (data) setValues(data); }, [data]);
  const set = (k, v) => setValues((s) => ({ ...s, [k]: v }));

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const keys = GROUPS.flatMap((g) => g.fields.map((f) => f.key));
      const rows = keys.map((k) => ({ setting_key: k, setting_value: (values[k] || '').trim() }));
      unwrap(await db().from('site_settings').upsert(rows, { onConflict: 'setting_key' }));
      notify('Settings saved. The website now shows your changes.'); reload();
    } catch (err) { notify(err, 'err'); }
    setSaving(false);
  }

  if (loading) return <Loading />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  return (
    <>
      <h1 className="a-title">Website settings</h1>
      <form onSubmit={save}>
        {GROUPS.map((g) => (
          <Panel key={g.title} title={g.title}>
            <div className="a-form">
              {g.fields.map((f) => f.type === 'image' ? (
                <ImageField key={f.key} label={f.label} hint={f.hint} value={values[f.key]} folder="/adhigraph/site" onChange={(url) => set(f.key, url)} />
              ) : (
                <Field key={f.key} label={f.label} hint={f.hint}>
                  {f.type === 'textarea'
                    ? <textarea rows={3} value={values[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} />
                    : <input type={f.type || 'text'} value={values[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} />}
                </Field>
              ))}
            </div>
          </Panel>
        ))}
        <button className="a-btn a-btn-primary save-all" disabled={saving}>{saving ? 'Saving' : 'Save settings'}</button>
      </form>
    </>
  );
}

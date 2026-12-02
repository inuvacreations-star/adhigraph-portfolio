import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { db, unwrap } from '../lib/supabase';
import { useQuery } from '../lib/hooks';
import { formatDate } from '../lib/utils';
import { Loading, ErrorState, Empty } from '../components/States';
import { Panel, useToast } from './common';

const STATUSES = ['new', 'contacted', 'closed'];

export default function InquiriesManager() {
  const { data, loading, error, reload } = useQuery(async () => unwrap(await db().from('inquiries').select('*').order('created_at', { ascending: false })), []);
  const [open, setOpen] = useState(null);
  const notify = useToast();

  async function setStatus(i, status) {
    try { unwrap(await db().from('inquiries').update({ status }).eq('id', i.id)); reload(); } catch (e) { notify(e, 'err'); }
  }
  async function remove(i) {
    if (!window.confirm(`Delete the inquiry from ${i.customer_name}?`)) return;
    try { unwrap(await db().from('inquiries').delete().eq('id', i.id)); notify('Inquiry deleted.'); reload(); } catch (e) { notify(e, 'err'); }
  }

  return (
    <>
      <h1 className="a-title">Inquiries</h1>
      <Panel title="Messages from the contact form">
        {loading ? <Loading /> : error ? <ErrorState error={error} onRetry={reload} /> :
          !data.length ? <Empty title="No inquiries yet" text="Messages sent from the website appear here." /> : (
            <ul className="rows">
              {data.map((i) => (
                <li key={i.id} className={`inq ${i.status}`}>
                  <button className="inq-head" aria-expanded={open === i.id} onClick={() => setOpen(open === i.id ? null : i.id)}>
                    <span className={`pill ${i.status === 'new' ? 'on' : ''}`}>{i.status}</span>
                    <strong>{i.customer_name}</strong>
                    <span className="muted">{i.service_type || 'General'}</span>
                    <span className="muted push">{new Date(i.created_at).toLocaleDateString('en-GB')}</span>
                  </button>
                  {open === i.id && (
                    <div className="inq-body">
                      <p className="inq-msg">{i.message}</p>
                      <dl>
                        <dt>Email</dt><dd><a href={`mailto:${i.email}`}>{i.email}</a></dd>
                        {i.phone && <><dt>Phone</dt><dd><a href={`tel:${i.phone}`}>{i.phone}</a></dd></>}
                        {i.event_date && <><dt>Event date</dt><dd>{formatDate(i.event_date)}</dd></>}
                      </dl>
                      <div className="form-actions">
                        <select className="a-select" aria-label="Status" value={i.status} onChange={(e) => setStatus(i, e.target.value)}>
                          {STATUSES.map((s) => <option key={s}>{s}</option>)}
                        </select>
                        <button className="a-btn danger" onClick={() => remove(i)}><Trash2 size={16} /> Delete</button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
      </Panel>
    </>
  );
}

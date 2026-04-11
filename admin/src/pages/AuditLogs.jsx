import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { backendUrl } from '../App';

const AuditLogs = ({ token }) => {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('');
  const [actorFilter, setActorFilter] = useState('');

  useEffect(() => { load(); }, [page, actionFilter, actorFilter]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${backendUrl}/api/admin/audit-logs?page=${page}&limit=50&action=${actionFilter}&actor=${actorFilter}`, { headers: { token } });
      if (res.data.success) { setLogs(res.data.logs); setTotal(res.data.total); setPages(res.data.pages); }
    } catch {}
    setLoading(false);
  };

  const actionColor = (action) => {
    if (action.includes('login')) return 'bg-blue-500/20 text-blue-400';
    if (action.includes('delete') || action.includes('ban')) return 'bg-red-500/20 text-red-400';
    if (action.includes('create') || action.includes('add')) return 'bg-emerald-500/20 text-emerald-400';
    if (action.includes('update') || action.includes('edit')) return 'bg-amber-500/20 text-amber-400';
    return 'bg-gray-700 text-gray-400';
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-white">Audit Logs <span className="text-gray-500 text-lg font-semibold">({total})</span></h1>
        <button onClick={() => { setPage(1); load(); }} className="text-xs text-emerald-400 font-bold">↻ Refresh</button>
      </div>

      <div className="flex gap-3 flex-wrap">
        <input value={actorFilter} onChange={e => { setActorFilter(e.target.value); setPage(1); }} placeholder="Filter by actor..." className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500 w-52" />
        <input value={actionFilter} onChange={e => { setActionFilter(e.target.value); setPage(1); }} placeholder="Filter by action..." className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500 w-52" />
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        {loading ? <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-800 text-gray-500 text-xs uppercase tracking-wider">
                <th className="px-5 py-3 text-left">Time</th>
                <th className="px-5 py-3 text-left">Actor</th>
                <th className="px-5 py-3 text-left">Action</th>
                <th className="px-5 py-3 text-left">Entity</th>
                <th className="px-5 py-3 text-left">IP</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-800">
                {logs.map(log => (
                  <tr key={log._id} className="hover:bg-gray-800/50 transition-colors">
                    <td className="px-5 py-3 text-gray-500 text-xs whitespace-nowrap">{new Date(log.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</td>
                    <td className="px-5 py-3">
                      <p className="text-white text-xs font-semibold">{log.actorName || '—'}</p>
                      <p className="text-gray-500 text-[10px]">{log.actorRole}</p>
                    </td>
                    <td className="px-5 py-3"><span className={`text-xs font-bold px-2 py-0.5 rounded-full ${actionColor(log.action)}`}>{log.action}</span></td>
                    <td className="px-5 py-3 text-gray-400 text-xs">
                      {log.entityType && <span>{log.entityType}</span>}
                      {log.entityId && <span className="text-gray-600 ml-1 font-mono">#{log.entityId.slice(-6)}</span>}
                    </td>
                    <td className="px-5 py-3 text-gray-600 text-xs font-mono">{log.ip || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {logs.length === 0 && <div className="text-center py-12 text-gray-600">No audit logs yet</div>}
          </div>
        )}
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1} className="px-4 py-2 text-xs font-bold bg-gray-800 text-gray-400 rounded-lg hover:text-white disabled:opacity-40">← Prev</button>
          <span className="text-gray-400 text-xs">{page} / {pages}</span>
          <button onClick={() => setPage(p => Math.min(pages, p+1))} disabled={page===pages} className="px-4 py-2 text-xs font-bold bg-gray-800 text-gray-400 rounded-lg hover:text-white disabled:opacity-40">Next →</button>
        </div>
      )}
    </div>
  );
};

export default AuditLogs;

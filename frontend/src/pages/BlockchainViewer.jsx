import React, { useEffect, useState } from 'react';
import { getAuditLogs } from '../api';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Database, Clock, Shield, AlertTriangle, Eye, PlusCircle, Search } from 'lucide-react';

const BlockchainViewer = () => {
    const navigate = useNavigate();
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchLogs();
        const interval = setInterval(fetchLogs, 5000); // Auto-refresh every 5 seconds
        return () => clearInterval(interval);
    }, []);

    const fetchLogs = async () => {
        try {
            const res = await getAuditLogs();
            // Sort by timestamp desc
            const sorted = res.data.sort((a, b) => b.timestamp - a.timestamp);
            setLogs(sorted);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const getEventIcon = (type) => {
        switch (type) {
            case 0: return <Eye className="text-green-500" size={18} />; // READ
            case 1: return <Search className="text-blue-500" size={18} />; // SEARCH
            case 2: return <AlertTriangle className="text-red-500" size={18} />; // FAILED
            case 3: return <PlusCircle className="text-purple-500" size={18} />; // CREATED
            default: return <Database className="text-slate-400" size={18} />;
        }
    };

    const getEventLabel = (type) => {
        switch (type) {
            case 0: return <span className="text-green-600 font-medium">Authorized Access</span>;
            case 1: return <span className="text-blue-600 font-medium">Search Query</span>;
            case 2: return <span className="text-red-600 font-medium">Unauthorized Attempt</span>;
            case 3: return <span className="text-purple-600 font-medium">Record Created</span>;
            default: return <span className="text-slate-500">Unknown Event</span>;
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 p-8 font-sans">
            {/* Header */}
            <div className="max-w-6xl mx-auto mb-8 flex items-center justify-between">
                <div>
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors mb-2"
                    >
                        <ArrowLeft size={20} /> Back
                    </button>
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <Shield className="text-blue-600" /> Immutable Audit Logs
                    </h1>
                    <p className="text-slate-500 text-sm">Real-time blockchain transparency record.</p>
                </div>
                <button
                    onClick={fetchLogs}
                    className="bg-white border border-slate-200 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors font-medium text-sm flex items-center gap-2"
                >
                    <Clock size={16} /> Refresh
                </button>
            </div>

            <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-slate-500">Loading blockchain ledger...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Event Type</th>
                                    <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">User Hash (Masked)</th>
                                    <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Record Hash</th>
                                    <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Timestamp</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {logs.map((log, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="bg-slate-100 p-2 rounded-lg">
                                                    {getEventIcon(log.accessType)}
                                                </div>
                                                {getEventLabel(log.accessType)}
                                            </div>
                                        </td>
                                        <td className="p-4 font-mono text-xs text-slate-600">
                                            {log.userIdHash.substring(0, 12)}...
                                        </td>
                                        <td className="p-4 font-mono text-xs text-slate-600">
                                            <div className="flex items-center gap-2">
                                                <Database size={12} className="text-slate-400" />
                                                {log.recordIdHash.substring(0, 12)}...
                                            </div>
                                        </td>
                                        <td className="p-4 text-sm text-slate-500">
                                            {new Date(Number(log.timestamp) * 1000).toLocaleString(undefined, {
                                                dateStyle: 'medium',
                                                timeStyle: 'medium'
                                            })}
                                        </td>
                                    </tr>
                                ))}
                                {logs.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="p-12 text-center text-slate-400">
                                            <Shield className="mx-auto mb-2 opacity-50" size={32} />
                                            No events recorded on the ledger yet.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BlockchainViewer;

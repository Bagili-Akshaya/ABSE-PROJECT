import React, { useState, useEffect } from 'react';
import { searchRecords, getProfile, getMyRecords, deleteRecord } from '../api';
import { useNavigate } from 'react-router-dom';
import { Activity, LogOut, Search, User, Calendar, QrCode, FileText, Trash2 } from 'lucide-react';

const PatientDashboard = () => {
    const navigate = useNavigate();
    const [patientId, setPatientId] = useState('');
    const [keyword, setKeyword] = useState('');
    const [results, setResults] = useState([]);
    const [profile, setProfile] = useState(null);
    const [recordCount, setRecordCount] = useState(0);

    useEffect(() => {
        fetchProfileData();
        fetchRecordDetails();
    }, []);

    const fetchProfileData = async () => {
        try {
            const res = await getProfile();
            setProfile(res.data);
        } catch (err) {
            console.error("Failed to fetch profile", err);
        }
    };

    const fetchRecordDetails = async () => {
        try {
            const res = await getMyRecords();
            setRecordCount(res.data.length);
        } catch (err) {
            console.error("Failed to fetch records", err);
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    const handleDelete = async (recordId) => {
        if (!window.confirm("Are you sure you want to delete this record?")) return;
        try {
            await deleteRecord(recordId);
            setResults(prev => prev.filter(r => r.record_id !== recordId));
            alert("Record deleted.");
            fetchRecordDetails(); // Update count
        } catch (err) {
            alert("Delete failed: " + (err.response?.data?.detail || err.message));
        }
    };

    const handleSearch = async () => {
        try {
            const res = await searchRecords({ keyword: keyword });

            // Filter ALL records belonging to this Patient ID
            const matches = res.data.filter(r => r.data && (r.data.patient_id === patientId || r.metadata?.patient_id === patientId));

            if (matches.length > 0) {
                const mappedResults = matches.map(matchedRecord => ({
                    record_id: matchedRecord.record_id,
                    patient_id: patientId,
                    disease: matchedRecord.status === 'authorized' ? matchedRecord.data.prediction.disease : "******",
                    risk: matchedRecord.status === 'authorized' ? "High" : "**%",
                    medicine: matchedRecord.status === 'authorized' ? (matchedRecord.data.prediction.medicine || "None") : "Masked",
                    precautions: matchedRecord.status === 'authorized' ? (matchedRecord.data.prediction.precautions || "None") : "******",
                    attached_file: matchedRecord.status === 'authorized' ? (matchedRecord.data.attached_file || null) : null,
                    filename: matchedRecord.status === 'authorized' ? (matchedRecord.data.filename || "file.txt") : null,
                    timestamp: matchedRecord.metadata?.timestamp
                }));
                // Sort by timestamp desc
                mappedResults.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
                setResults(mappedResults);
            } else {
                if (res.data.length > 0) {
                    setResults([{
                        record_id: 'masked',
                        patient_id: patientId,
                        disease: "Masked",
                        risk: "***",
                        medicine: "Masked",
                        precautions: "******",
                        error: false
                    }]);
                } else {
                    setResults([]);
                    alert("No records found.");
                }
            }
        } catch (err) {
            alert("Error: " + err.message);
        }
    };



    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
            {/* Nav */}
            <nav className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center sticky top-0 z-10">
                <div className="flex items-center gap-3">
                    <div className="bg-blue-600 p-2 rounded-lg">
                        <Activity className="text-white" size={24} />
                    </div>
                    <h1 className="text-xl font-bold text-slate-800">My Health Hub</h1>
                </div>
                <div className="flex items-center gap-6">
                    <button onClick={() => navigate('/appointments')} className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors text-sm font-medium">
                        <Calendar size={16} /> Appts
                    </button>
                    <button onClick={() => navigate('/profile')} className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors text-sm font-medium">
                        <User size={16} /> Profile
                    </button>
                    <button onClick={handleLogout} className="flex items-center gap-2 text-red-500 hover:text-red-700 transition-colors text-sm font-medium">
                        <LogOut size={16} /> Logout
                    </button>
                </div>
            </nav>

            <main className="max-w-6xl mx-auto p-8">
                <div className="grid grid-cols-12 gap-8">
                    {/* Left Col: Banner & Quick Stats */}
                    <div className="col-span-4 space-y-6">
                        {/* Welcome Banner */}
                        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg shadow-blue-500/20">
                            <h2 className="text-2xl font-bold mb-1">Hello, {profile?.full_name || profile?.username || 'Patient'}</h2>
                            <p className="text-blue-100 text-sm mb-6">Here's your daily health snapshot.</p>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-white/10 p-3 rounded-xl backdrop-blur-sm">
                                    <p className="text-2xl font-bold">85%</p>
                                    <p className="text-xs text-blue-200">Health Score</p>
                                </div>
                                <div className="bg-white/10 p-3 rounded-xl backdrop-blur-sm">
                                    <p className="text-2xl font-bold">{recordCount}</p>
                                    <p className="text-xs text-blue-200">Records</p>
                                </div>
                            </div>
                        </div>

                        {/* Emergency ID */}
                        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                    <Activity className="text-red-500" size={18} /> Emergency ID
                                </h3>
                                <button onClick={() => navigate('/profile')} className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-500 hover:bg-slate-200">Edit</button>
                            </div>
                            <div className="flex gap-4 items-center">
                                <div className="bg-white p-1 rounded-lg border border-slate-100">
                                    {profile ? (
                                        <img
                                            src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(`Name: ${profile.full_name || profile.username}, Blood: ${profile.blood_type || 'O+'}, Emergency: ${profile.emergency_contact_name || 'None'} (${profile.emergency_contact_phone || ''})`)}`}
                                            alt="QR"
                                            className="w-16 h-16"
                                        />
                                    ) : (
                                        <QrCode size={32} className="text-slate-800" />
                                    )}
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500 uppercase font-semibold">BLOOD TYPE</p>
                                    <p className="font-bold text-lg">{profile?.blood_type || 'Unknown'}</p>
                                </div>
                            </div>
                        </div>

                        {/* Medications */}
                        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                                <FileText className="text-green-500" size={18} /> Medications
                            </h3>
                            <div className="space-y-3">
                                {results.length > 0 ? (
                                    Array.from(new Set(results.filter(r => r.medicine !== "Masked").map(r => r.medicine)))
                                        .slice(0, 3)
                                        .map((med, idx) => (
                                            <div key={idx} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl hover:bg-blue-50 transition-colors cursor-pointer border border-slate-100">
                                                <div className="w-2 h-2 rounded-full bg-blue-400"></div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-700">{med}</p>
                                                    <p className="text-xs text-slate-400">Prescribed</p>
                                                </div>
                                            </div>
                                        ))
                                ) : (
                                    <div className="text-center py-4 text-slate-400 text-sm">
                                        <Search className="mx-auto mb-2 opacity-50" size={24} />
                                        <p>Search records to view medications</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Col: Search & Results */}
                    <div className="col-span-8 space-y-6">
                        {/* Search Bar */}
                        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                            <h3 className="font-bold text-slate-800 mb-4">Search Database</h3>

                            {/* Patient ID Field */}
                            <div className="mb-4">
                                <input
                                    type="text"
                                    placeholder="Enter your Patient ID (e.g. P1)"
                                    value={patientId}
                                    onChange={e => setPatientId(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                                />
                            </div>

                            <div className="flex gap-4">
                                <input
                                    type="text"
                                    placeholder="Search records (e.g. Fever, Flu)..."
                                    value={keyword}
                                    onChange={e => setKeyword(e.target.value)}
                                    className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                                />
                                <button
                                    onClick={handleSearch}
                                    className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl transition-colors shadow-lg shadow-blue-500/30"
                                >
                                    <Search size={24} />
                                </button>
                            </div>
                        </div>

                        {/* Results */}
                        <div>
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-slate-800">Recent History</h3>
                                <button className="text-xs text-blue-600 font-medium">View All</button>
                            </div>

                            <div className="space-y-4">
                                {results.length > 0 ? (
                                    results.map((rec, index) => (
                                        <div key={index} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <span className={`text-xs px-2 py-1 rounded font-bold uppercase ${rec.disease === "Masked" ? "bg-slate-100 text-slate-500" : "bg-green-100 text-green-600"}`}>
                                                        {rec.disease === "Masked" ? "ENCRYPTED" : "AUTHORIZED"}
                                                    </span>
                                                    <h4 className="text-lg font-bold text-slate-800 mt-2">
                                                        {rec.disease === "Masked" ? "Medical Record (Masked)" : rec.disease}
                                                    </h4>
                                                    <p className="text-sm text-slate-500">ID: {rec.patient_id}</p>
                                                </div>
                                                <div className="text-right flex flex-col items-end gap-2">
                                                    <div>
                                                        <p className="text-xs text-slate-400">Risk Level</p>
                                                        <p className="font-bold text-slate-700">{rec.risk}</p>
                                                    </div>
                                                    {rec.record_id !== 'masked' && (
                                                        <button
                                                            onClick={() => handleDelete(rec.record_id)}
                                                            className="flex items-center gap-1 text-red-500 bg-red-50 hover:bg-red-100 px-2 py-1 rounded text-xs transition-colors"
                                                        >
                                                            <Trash2 size={14} /> Delete
                                                        </button>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="bg-slate-50 rounded-xl p-4 grid grid-cols-2 gap-4 mb-4">
                                                <div>
                                                    <p className="text-xs text-slate-400">Medicine</p>
                                                    <p className="font-mono text-sm text-slate-700">{rec.medicine}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-slate-400">Precautions</p>
                                                    <p className="font-mono text-sm text-slate-700">{rec.precautions}</p>
                                                </div>
                                            </div>

                                            {rec.attached_file && (
                                                <a
                                                    href={`data:application/octet-stream;base64,${rec.attached_file}`}
                                                    download={rec.filename || `Report_${rec.patient_id}.txt`}
                                                    className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
                                                >
                                                    <FileText size={16} /> Download Full Report
                                                </a>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <div className="bg-white rounded-2xl p-10 border border-slate-200 border-dashed text-center">
                                        <p className="text-slate-500">No medical records found matching your criteria.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PatientDashboard;

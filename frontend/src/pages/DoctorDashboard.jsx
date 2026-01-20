import React, { useState, useEffect } from 'react';
import { uploadRecord, getStats } from '../api';
import { auth } from '../firebase';
import { useNavigate } from 'react-router-dom';
import { Activity, LogOut, Shield, Search, Database, Lock, FileText, PlusCircle, Upload, Calendar, User } from 'lucide-react';

const DoctorDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        pending_requests: 0,
        total_patients: 0,
        ai_accuracy: "98%",
        completed_consultations: 0
    });
    const [formData, setFormData] = useState({
        patient_id: '',
        patient_name: '',
        age: '',
        sex: '1',
        cp: '0',
        trestbps: '',
        chol: '',
        thalach: '',
        exang: '0',
        symptoms: ''
    });
    const [prediction, setPrediction] = useState(null);
    const [file, setFile] = useState(null);

    // Changing useEffect to wait for Auth
    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((user) => {
            if (user) {
                fetchStats();
            }
        });
        return () => unsubscribe();
    }, []);

    const fetchStats = async () => {
        try {
            const res = await getStats();
            setStats(res.data);
        } catch (err) {
            console.error("Failed to fetch stats", err);
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/')
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleSubmit = async () => {
        try {
            const payload = {
                patient_id: formData.patient_id,
                patient_name: formData.patient_name || "Unknown",
                age: parseInt(formData.age || 0),
                symptoms: formData.symptoms || "N/A",
                clinical_data: {
                    symptoms: formData.symptoms,
                    age: parseInt(formData.age || 0),
                    sex: parseInt(formData.sex),
                    cp: parseInt(formData.cp),
                    trestbps: parseInt(formData.trestbps || 0),
                    chol: parseInt(formData.chol || 0),
                    fbs: 0,
                    restecg: 0,
                    thalach: parseInt(formData.thalach || 0),
                    exang: parseInt(formData.exang),
                    oldpeak: 0,
                    slope: 0,
                    ca: 0,
                    thal: 0
                }
            };

            const data = new FormData();
            data.append('clinical_data', JSON.stringify(payload));
            if (file) {
                data.append('file', file);
            }

            const res = await uploadRecord(data);

            // Expanded Medicine Logic
            const diseaseResult = res.data.prediction.disease;
            const confidenceResult = res.data.prediction.confidence;
            let medicine = "Multivitamins";
            let precautions = "Healthy Diet";

            if (diseaseResult === "Heart Disease") {
                medicine = "Aspirin, Atorvastatin";
                precautions = "Consult Cardiologist";
            } else if (diseaseResult === "Viral Influenza") {
                medicine = "Paracetamol, Oseltamivir";
                precautions = "Rest, Fluids, Isolation";
            } else if (diseaseResult === "Diabetes Type 2") {
                medicine = "Metformin, Insulin";
                precautions = "No Sugar, Exercise";
            } else if (diseaseResult === "Allergic Reaction") {
                medicine = "Cetirizine, Epinephrine";
                precautions = "Avoid Allergens";
            } else if (diseaseResult === "Migraine / Tension Headache") {
                medicine = "Ibuprofen, Sumatriptan";
                precautions = "Dark Room, Sleep";
            }

            setPrediction({
                disease: diseaseResult,
                confidence: confidenceResult,
                medicine: medicine,
                precautions: precautions
            });
        } catch (err) {
            alert("Error: " + err.message);
        }
    };

    const downloadReport = () => {
        if (!prediction) return;

        const textContent = `ABSE HEALTHCARE REPORT
----------------------
Patient ID: ${formData.patient_id}
Name: ${formData.patient_name}
Date: ${new Date().toLocaleDateString()}

Prediction: ${prediction.disease.toUpperCase()}
Confidence: ${(prediction.confidence * 100).toFixed(1)}%

Prescribed Medicines:
${prediction.medicine}

Precautions:
${prediction.precautions}

----------------------
Doctor Signature: _________________
`;

        const element = document.createElement("a");
        const fileBlob = new Blob([textContent], { type: 'text/plain' });
        element.href = URL.createObjectURL(fileBlob);
        element.download = `Report_${formData.patient_id}.txt`;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
            {/* Top Navigation */}
            <nav className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center sticky top-0 z-10">
                <div className="flex items-center gap-3">
                    <div className="bg-blue-600 p-2 rounded-lg">
                        <Activity className="text-white" size={24} />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-slate-800 leading-none">Doctor Portal</h1>
                        <p className="text-xs text-blue-600 font-medium">Logged in as Medical Officer</p>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <button onClick={() => navigate('/appointments')} className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors text-sm font-medium relative">
                        <Calendar size={18} /> Appts
                        {stats.pending_requests > 0 && (
                            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.8)]">
                                {stats.pending_requests}
                            </span>
                        )}
                    </button>
                    <button onClick={() => navigate('/profile')} className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors text-sm font-medium">
                        <User size={18} /> Profile
                    </button>
                    <button onClick={() => navigate('/audit')} className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors text-sm font-medium">
                        <Database size={18} /> Audit Logs
                    </button>
                    <button onClick={handleLogout} className="flex items-center gap-2 text-red-500 hover:text-red-700 transition-colors text-sm font-medium">
                        <LogOut size={18} /> Logout
                    </button>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto p-8">
                {/* Stats Row */}
                <div className="grid grid-cols-4 gap-6 mb-8">
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4 relative overflow-hidden">
                        <div className="bg-orange-50 p-3 rounded-full"><Calendar className="text-orange-500" size={24} /></div>
                        <div>
                            <p className="text-xs text-slate-500 uppercase font-semibold">Pending Requests</p>
                            <p className="text-2xl font-bold text-slate-800">{stats.pending_requests}</p>
                        </div>
                        {stats.pending_requests > 0 && <div className="absolute top-3 right-3 w-3 h-3 bg-red-500 rounded-full animate-ping opacity-75"></div>}
                        {stats.pending_requests > 0 && <div className="absolute top-3 right-3 w-3 h-3 bg-red-500 rounded-full shadow-[0_0_10px_rgba(239,68,68,0.8)]"></div>}
                    </div>
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                        <div className="bg-blue-50 p-3 rounded-full"><User className="text-blue-500" size={24} /></div>
                        <div>
                            <p className="text-xs text-slate-500 uppercase font-semibold">Total Patients</p>
                            <p className="text-2xl font-bold text-slate-800">{stats.total_patients}</p>
                        </div>
                    </div>
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                        <div className="bg-green-50 p-3 rounded-full"><Activity className="text-green-500" size={24} /></div>
                        <div>
                            <p className="text-xs text-slate-500 uppercase font-semibold">AI Accuracy</p>
                            <p className="text-2xl font-bold text-slate-800">{stats.ai_accuracy}</p>
                        </div>
                    </div>
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                        <div className="bg-purple-50 p-3 rounded-full"><FileText className="text-purple-500" size={24} /></div>
                        <div>
                            <p className="text-xs text-slate-500 uppercase font-semibold">Completed Consults</p>
                            <p className="text-2xl font-bold text-slate-800">{stats.completed_consultations}</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-8">
                    {/* Left Column: Form */}
                    <div className="col-span-8">
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                    <PlusCircle className="text-blue-500" size={20} /> New Patient Entry
                                </h2>
                                <span className="bg-slate-100 text-slate-500 text-xs px-2 py-1 rounded font-mono">SECURE SESSION ACTIVE</span>
                            </div>

                            <div className="grid grid-cols-2 gap-6 mb-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 mb-2">Patient ID</label>
                                    <input
                                        type="text"
                                        placeholder="P-1002"
                                        value={formData.patient_id}
                                        onChange={e => setFormData({ ...formData, patient_id: e.target.value })}
                                        className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 mb-2">Full Name</label>
                                    <input
                                        type="text"
                                        placeholder="John Doe"
                                        value={formData.patient_name}
                                        onChange={e => setFormData({ ...formData, patient_name: e.target.value })}
                                        className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-4 gap-4 mb-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 mb-2">Age</label>
                                    <input
                                        type="number"
                                        value={formData.age}
                                        onChange={e => setFormData({ ...formData, age: e.target.value })}
                                        className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 mb-2">Sex</label>
                                    <select
                                        value={formData.sex}
                                        onChange={e => setFormData({ ...formData, sex: e.target.value })}
                                        className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500"
                                    >
                                        <option value={1}>Male</option>
                                        <option value={0}>Female</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 mb-2">BP</label>
                                    <input
                                        type="number"
                                        value={formData.trestbps}
                                        onChange={e => setFormData({ ...formData, trestbps: e.target.value })}
                                        className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 mb-2">Chol</label>
                                    <input
                                        type="number"
                                        value={formData.chol}
                                        onChange={e => setFormData({ ...formData, chol: e.target.value })}
                                        className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                            </div>

                            <div className="mb-6">
                                <label className="block text-sm font-medium text-slate-600 mb-2">Clinical Symptoms</label>
                                <textarea
                                    rows="4"
                                    placeholder="Pain or discomfort spreading to the arms..."
                                    value={formData.symptoms}
                                    onChange={e => setFormData({ ...formData, symptoms: e.target.value })}
                                    className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none resize-none"
                                />
                            </div>

                            <div className="mb-8">
                                <label className="block text-sm font-medium text-slate-600 mb-2">Lab Reports (Optional)</label>
                                <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors relative">
                                    <input type="file" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                                    <Upload className="mx-auto text-slate-400 mb-3" size={32} />
                                    <p className="text-slate-500 text-sm">Drop files here or click to upload</p>
                                    <p className="text-xs text-slate-400 mt-1">Supports PDF, PNG, JPG (Max 10MB)</p>
                                    {file && <p className="text-green-600 font-medium mt-2">Selected: {file.name}</p>}
                                </div>
                            </div>

                            <button
                                onClick={handleSubmit}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-500/30 transition-all flex justify-center items-center gap-2"
                            >
                                <Lock size={20} /> Secure Record & Run AI
                            </button>
                        </div>
                    </div>

                    {/* Right Column: Status */}
                    <div className="col-span-4 space-y-6">
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                            <h3 className="font-bold text-slate-800 mb-4">Encryption Status</h3>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                                    <span className="text-sm font-medium text-slate-600">ABSE Policy Engine</span>
                                    <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded">Active</span>
                                </div>
                                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                                    <span className="text-sm font-medium text-slate-600">Cloud Firestore</span>
                                    <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded">Connected</span>
                                </div>
                                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                                    <span className="text-sm font-medium text-slate-600">Local Hardhat Node</span>
                                    <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded">Synced</span>
                                </div>
                            </div>
                        </div>

                        {prediction && (
                            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 animate-fade-in">
                                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                                    <FileText className="text-indigo-500" /> AI Diagnosis Report
                                </h3>
                                <div className="space-y-3">
                                    <div>
                                        <p className="text-xs text-slate-500">Predicted Disease</p>
                                        <p className="font-bold text-slate-800 text-lg">{prediction.disease}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500">Confidence</p>
                                        <div className="w-full bg-slate-200 rounded-full h-2 mt-1">
                                            <div className="bg-green-500 h-2 rounded-full" style={{ width: `${prediction.confidence * 100}%` }}></div>
                                        </div>
                                    </div>
                                    <div className="pt-2 border-t border-slate-100">
                                        <p className="text-xs text-slate-500">Recommended Meds</p>
                                        <p className="text-sm text-slate-700">{prediction.medicine}</p>
                                    </div>
                                    <button onClick={downloadReport} className="w-full mt-2 text-blue-600 text-sm font-medium hover:underline text-left">
                                        Download Generated Report
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default DoctorDashboard;

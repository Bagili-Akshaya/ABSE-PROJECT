import React, { useState, useEffect } from 'react';
import { getAppointments, createAppointment, updateAppointmentStatus, getProfile } from '../api';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase';
import { Calendar, Clock, User, CheckCircle, XCircle, ArrowLeft, Plus, Loader2 } from 'lucide-react';

const Appointments = () => {
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [role, setRole] = useState('');
    const [userId, setUserId] = useState('');

    // Form State (Patient)
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        doctor_id: '',
        date: '',
        time: '',
        notes: ''
    });


    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((user) => {
            if (user) {
                fetchData();
            } else {
                setLoading(false); // If no user, stop loading (navigate/auth check will handle redir)
            }
        });
        return () => unsubscribe();
    }, []);

    const fetchData = async () => {
        try {
            const profileRes = await getProfile();
            setRole(profileRes.data.role);
            setUserId(profileRes.data.uid);

            const apptRes = await getAppointments();
            setAppointments(apptRes.data);
        } catch (err) {
            console.error("Failed to fetch data", err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await createAppointment({
                doctor_id: formData.doctor_id,
                date: formData.date,
                time_slot: formData.time,
                notes: formData.notes
            });
            setShowForm(false);
            setFormData({ doctor_id: '', date: '', time: '', notes: '' });
            fetchData(); // Refresh list
            alert("Appointment Requested!");
        } catch (err) {
            alert("Error booking: " + err.message);
        }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            await updateAppointmentStatus(id, status);
            fetchData();
        } catch (err) {
            alert("Error updating status: " + err.message);
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-50"><Loader2 className="animate-spin text-blue-600" /></div>;

    return (
        <div className="min-h-screen bg-slate-50 font-sans p-8">
            <div className="max-w-5xl mx-auto space-y-8 animate-slide-up">

                {/* Header */}
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <button onClick={() => navigate(-1)} className="p-2 hover:bg-white rounded-full transition-colors text-slate-500 hover:text-blue-600">
                            <ArrowLeft size={24} />
                        </button>
                        <h1 className="text-3xl font-bold text-slate-900">Appointments</h1>
                    </div>
                    {role === 'patient' && (
                        <button
                            onClick={() => setShowForm(!showForm)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-500/30 flex items-center gap-2 transition-all"
                        >
                            <Plus size={20} /> New Appointment
                        </button>
                    )}
                </div>

                {/* Patient: New Appointment Form */}
                {showForm && role === 'patient' && (
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 animate-fade-in-down">
                        <h2 className="text-xl font-bold text-slate-800 mb-6">Request Appointment</h2>
                        <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Doctor ID / Name</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-600 outline-none"
                                    placeholder="Dr. Smith (ID)"
                                    value={formData.doctor_id}
                                    onChange={e => setFormData({ ...formData, doctor_id: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Date</label>
                                <input
                                    type="date"
                                    required
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-600 outline-none"
                                    value={formData.date}
                                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Time</label>
                                <input
                                    type="time"
                                    required
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-600 outline-none"
                                    value={formData.time}
                                    onChange={e => setFormData({ ...formData, time: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Reason / Notes</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-600 outline-none"
                                    placeholder="Checkup..."
                                    value={formData.notes}
                                    onChange={e => setFormData({ ...formData, notes: e.target.value })}
                                />
                            </div>
                            <div className="md:col-span-2 flex justify-end gap-3 pt-4">
                                <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2 text-slate-500 font-bold hover:bg-slate-100 rounded-lg">Cancel</button>
                                <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2 rounded-lg font-bold shadow-md">Submit Request</button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Appointments List */}
                <div className="space-y-4">
                    {(() => {
                        // Filter logic: Hide Confirmed appointments that are in the past
                        const visibleAppointments = appointments.filter(appt => {
                            if (appt.status === 'confirmed') {
                                const apptDateTime = new Date(`${appt.date}T${appt.time}`);
                                const now = new Date();
                                // Keep if future or today (allow some buffer or just strictly past)
                                // If appt is yesterday, hide it.
                                // If appt is 1 hour ago, hide it.
                                return apptDateTime >= now;
                            }
                            return true; // Keep pending/rejected/others visible
                        });

                        if (visibleAppointments.length === 0) {
                            return (
                                <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
                                    <Calendar size={48} className="mx-auto text-slate-300 mb-4" />
                                    <p className="text-slate-500 font-medium">No active appointments found.</p>
                                    <p className="text-xs text-slate-400 mt-2">Past confirmed appointments are automatically archived.</p>
                                </div>
                            );
                        }

                        return visibleAppointments.map((appt) => (
                            <div key={appt.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6 hover:shadow-md transition-shadow">
                                <div className="flex items-start gap-4">
                                    <div className={`p-4 rounded-xl ${appt.status === 'confirmed' ? 'bg-green-100 text-green-600' : appt.status === 'rejected' ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-600'}`}>
                                        <Calendar size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-800">
                                            {role === 'patient' ? `Dr. ${appt.doctor_id}` : `Patient ${appt.patient_id}`}
                                        </h3>
                                        <div className="flex items-center gap-4 text-slate-500 text-sm mt-1">
                                            <span className="flex items-center gap-1"><Clock size={14} /> {appt.date} at {appt.time}</span>
                                            {appt.notes && <span className="bg-slate-100 px-2 py-0.5 rounded text-xs">{appt.notes}</span>}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide ${appt.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                                        appt.status === 'rejected' ? 'bg-red-100 text-red-700' :
                                            'bg-yellow-100 text-yellow-700'
                                        }`}>
                                        {appt.status}
                                    </span>

                                    {/* Action Buttons for Doctor only if Pending */}
                                    {role === 'doctor' && appt.status === 'pending' && (
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleStatusUpdate(appt.id, 'confirmed')}
                                                className="p-2 bg-green-50 hover:bg-green-100 text-green-600 rounded-lg transition-colors"
                                                title="Accept"
                                            >
                                                <CheckCircle size={20} />
                                            </button>
                                            <button
                                                onClick={() => handleStatusUpdate(appt.id, 'rejected')}
                                                className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                                                title="Reject"
                                            >
                                                <XCircle size={20} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ));
                    })()}
                </div>
            </div>
        </div>
    );
};

export default Appointments;

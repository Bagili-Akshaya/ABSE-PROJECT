import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProfile, updateProfile } from '../api';
import { User, Mail, Phone, MapPin, Calendar, Heart, ArrowLeft, Save, Loader2 } from 'lucide-react';

const Profile = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [profile, setProfile] = useState({
        username: '',
        email: '',
        role: '',
        phone_number: '',
        address: '',
        date_of_birth: '',
        blood_type: '',
        emergency_contact_name: '',
        emergency_contact_phone: '',
        bio: '',
        full_name: ''
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const res = await getProfile();
            // Merge response with default to avoid null value errors in inputs
            setProfile(prev => ({ ...prev, ...res.data }));
        } catch (err) {
            console.error(err);
            alert("Failed to load profile");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setProfile({ ...profile, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await updateProfile(profile);
            alert("Profile updated successfully!");
        } catch (err) {
            console.error(err);
            alert("Failed to update profile");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" /></div>;

    return (
        <div className="min-h-screen bg-slate-50 py-10 px-6 font-sans">
            <div className="max-w-6xl mx-auto space-y-6 animate-slide-up">
                {/* Header */}
                <div className="flex items-center gap-4 mb-8">
                    <button onClick={() => navigate(-1)} className="p-2 hover:bg-white rounded-full transition-colors text-slate-500 hover:text-blue-600">
                        <ArrowLeft size={24} />
                    </button>
                    <h1 className="text-3xl font-bold text-slate-900">My Profile</h1>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - ID Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center h-fit">
                        <div className="w-32 h-32 bg-blue-100 rounded-full mx-auto flex items-center justify-center border-4 border-white shadow-md mb-6 relative">
                            <span className="text-4xl font-bold text-blue-600">{(profile.full_name || profile.username || 'U').charAt(0).toUpperCase()}</span>
                            <div className="absolute bottom-0 right-0 bg-green-500 w-6 h-6 rounded-full border-4 border-white"></div>
                        </div>

                        <div className="mb-0">
                            <h2 className="text-2xl font-bold text-slate-900 capitalize mb-1">{profile.full_name || profile.username || 'User'}</h2>
                            <p className="text-sm font-bold text-blue-600 uppercase tracking-widest bg-blue-50 py-1 px-3 rounded-full inline-block">
                                {profile.role || 'Patient'}
                            </p>
                        </div>

                        {/* User ID removed as requested */}
                    </div>

                    {/* Right Column - Edit Form */}
                    <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                        <form onSubmit={handleSubmit} className="space-y-8">
                            <div>
                                <h3 className="text-xl font-bold text-slate-800 border-b border-slate-100 pb-4 mb-6">Personal Details</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Input
                                        label="Full Name"
                                        name="full_name"
                                        icon={<User size={18} />}
                                        value={profile.full_name}
                                        onChange={handleChange}
                                        placeholder="John Doe"
                                    />
                                    <Input
                                        label="Email Address"
                                        name="email"
                                        icon={<Mail size={18} />}
                                        value={profile.email}
                                        onChange={handleChange}
                                        placeholder="john@example.com"
                                    />
                                    <Input
                                        label="Phone Number"
                                        name="phone_number"
                                        icon={<Phone size={18} />}
                                        value={profile.phone_number}
                                        onChange={handleChange}
                                        placeholder="+1 234 567 8900"
                                    />
                                    <Input
                                        label="Date of Birth"
                                        name="date_of_birth"
                                        type="date"
                                        icon={<Calendar size={18} />}
                                        value={profile.date_of_birth}
                                        onChange={handleChange}
                                    />
                                    <div className="md:col-span-2 space-y-2">
                                        <label className="text-sm font-semibold text-slate-700 ml-1">Address</label>
                                        <div className="relative">
                                            <MapPin className="absolute left-4 top-4 text-slate-400" size={18} />
                                            <textarea
                                                name="address"
                                                className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all min-h-[100px] resize-none"
                                                placeholder="123 Medical Center Dr, City, State"
                                                value={profile.address}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-xl font-bold text-slate-800 border-b border-slate-100 pb-4 mb-6 pt-2">Medical Info</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Input
                                        label="Blood Type"
                                        name="blood_type"
                                        icon={<Heart size={18} />}
                                        value={profile.blood_type}
                                        onChange={handleChange}
                                        placeholder="e.g. O+"
                                    />
                                    <Input
                                        label="Emergency Contact (Name)"
                                        name="emergency_contact_name"
                                        icon={<User size={18} />}
                                        value={profile.emergency_contact_name}
                                        onChange={handleChange}
                                        placeholder="Name"
                                    />
                                    <div className="md:col-span-2">
                                        <Input
                                            label="Emergency Contact (Phone)"
                                            name="emergency_contact_phone"
                                            icon={<Phone size={18} />}
                                            value={profile.emergency_contact_phone}
                                            onChange={handleChange}
                                            placeholder="Phone Number"
                                        />
                                    </div>
                                </div>
                            </div>

                            {profile.role === 'doctor' && (
                                <div>
                                    <h3 className="text-xl font-bold text-slate-800 border-b border-slate-100 pb-4 mb-6 pt-2">Professional Details</h3>
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-slate-700 ml-1">Bio / Specialization</label>
                                        <textarea
                                            name="bio"
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all min-h-[100px] resize-none"
                                            placeholder="Specialization, Experience, etc."
                                            value={profile.bio}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="pt-4 flex justify-end border-t border-slate-100 mt-8">
                                <button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl shadow-lg shadow-blue-500/30 transition-all flex items-center gap-2">
                                    {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

const Input = ({ label, name, type = "text", icon, value, onChange, placeholder }) => (
    <div className="space-y-2">
        <label className="text-sm font-semibold text-slate-700 ml-1">{label}</label>
        <div className="relative group">
            <div className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-blue-500 transition-colors">{icon}</div>
            <input
                type={type}
                name={name}
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                placeholder={placeholder}
                value={value || ''}
                onChange={onChange}
            />
        </div>
    </div>
);

export default Profile;

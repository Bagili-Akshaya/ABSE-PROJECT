import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signup } from '../api';
import { auth } from '../firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { ShieldCheck, ArrowLeft, Activity } from 'lucide-react';

const Login = () => {
    const navigate = useNavigate();
    const [isSignup, setIsSignup] = useState(false);
    const [role, setRole] = useState('patient');
    const [formData, setFormData] = useState({ username: '', password: '', patient_id: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        const email = `${formData.username}@example.com`;

        try {
            if (isSignup) {
                // ... Signup Logic (Unchanged) ...
                const attributes = role === 'patient'
                    ? { patient_id: formData.username }
                    : { hospital_id: 'H1' };

                await signup({ ...formData, role, attributes });
                setIsSignup(false);
                alert("Account created successfully! Please log in.");
            } else {
                // 1. Authenticate with Firebase
                await signInWithEmailAndPassword(auth, email, formData.password);

                // 2. Strict Role Verification
                try {
                    const { getProfile } = await import('../api');

                    // Small delay to ensure token propagation if needed (rare but safe)
                    await new Promise(r => setTimeout(r, 500));

                    const res = await getProfile();

                    if (!res.data || !res.data.role) {
                        throw new Error("Invalid Profile Data");
                    }

                    const realRole = res.data.role;

                    // STRICT CHECK: Selected Role MUST match Actual Role
                    if (role !== realRole) {
                        await auth.signOut(); // Logout immediately
                        setError(`Access Denied: You are registered as a '${realRole}', but tried to login as '${role}'. Please switch tabs.`);
                        return;
                    }

                    // Proceed if matching
                    if (realRole === 'doctor') navigate('/doctor');
                    else if (realRole === 'patient') navigate('/patient');
                    else {
                        await auth.signOut();
                        setError("Unknown user role detected.");
                    }

                } catch (profileErr) {
                    console.error("Profile fetch failed", profileErr);
                    await auth.signOut();
                    setError("Login Verification Failed. Please try again.");
                }
            }
        } catch (err) {
            console.error(err);
            // Extract specific error message from Backend (FastAPI returns { detail: "..." })
            const serverMsg = err.response?.data?.detail || err.message || "Authentication Failed";
            setError(serverMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-white">
            {/* Left Side - Visual */}
            <div className="hidden lg:flex w-1/2 bg-slate-50 relative overflow-hidden items-center justify-center p-12 border-r border-slate-200">
                {/* Abstract Light Shapes */}
                <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-blue-100/50 rounded-full blur-[100px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-purple-100/50 rounded-full blur-[100px]" />

                <div className="relative z-10 max-w-lg text-center">
                    <div className="mb-8">
                        <div className="flex justify-center mb-4">
                            <div className="p-3 bg-blue-100 rounded-full">
                                <Activity className="w-8 h-8 text-blue-600" />
                            </div>
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900 mb-2">
                            Attribute Based Searchable Encryption for Healthcare Industry
                        </h1>
                        <p className="text-slate-500">
                            Advanced Medical Record Security
                        </p>
                    </div>
                    <p className="text-slate-600 text-lg leading-relaxed">
                        Join thousands of medical professionals using ABSE encryption and AI diagnostics to protect patient futures.
                    </p>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative">
                <Link to="/" className="absolute top-8 left-8 text-slate-500 hover:text-blue-600 flex items-center gap-2 transition-colors font-medium">
                    <ArrowLeft size={20} /> Back to Home
                </Link>

                <div className="w-full max-w-md animate-slide-up">
                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-bold text-slate-900 mb-2 tracking-tight">{isSignup ? 'Create Account' : 'Welcome Back'}</h2>
                        <p className="text-slate-500">Enter your credentials to access the portal</p>
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl mb-6 text-sm flex items-center gap-3 font-medium">
                            <div className="w-2 h-2 bg-red-500 rounded-full" /> {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700 ml-1">
                                {role === 'patient' ? 'Patient ID' : 'Doctor ID / Name'}
                            </label>
                            <input
                                type="text"
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-600 outline-none transition-all focus:ring-2 focus:ring-blue-100"
                                placeholder={role === 'patient' ? "Enter Patient ID (e.g. P123)" : "Enter Doctor ID or Name"}
                                value={formData.username}
                                onChange={e => setFormData({ ...formData, username: e.target.value })}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700 ml-1">Password</label>
                            <input
                                type="password"
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-600 outline-none transition-all focus:ring-2 focus:ring-blue-100"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4 p-1.5 bg-slate-100/80 rounded-xl border border-slate-200">
                            <button
                                type="button"
                                className={`py-2.5 rounded-lg text-sm font-bold transition-all ${role === 'patient' ? 'bg-white text-blue-600 shadow-md transform scale-[1.02]' : 'text-slate-500 hover:text-slate-700'}`}
                                onClick={() => setRole('patient')}
                            >
                                Patient
                            </button>
                            <button
                                type="button"
                                className={`py-2.5 rounded-lg text-sm font-bold transition-all ${role === 'doctor' ? 'bg-white text-blue-600 shadow-md transform scale-[1.02]' : 'text-slate-500 hover:text-slate-700'}`}
                                onClick={() => setRole('doctor')}
                            >
                                Doctor
                            </button>
                        </div>

                        <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-500/30 transition-all text-lg">
                            {loading ? 'Processing...' : (isSignup ? 'Create Account' : 'Sign In')}
                        </button>
                    </form>

                    <div className="mt-8 text-center">
                        <p className="text-slate-500 font-medium">
                            {isSignup ? 'Already have an account?' : "Don't have an account?"}
                            <button
                                type="button"
                                onClick={() => {
                                    setIsSignup(!isSignup);
                                    setError('');
                                }}
                                className="text-blue-600 hover:text-blue-700 ml-2 font-bold hover:underline"
                            >
                                {isSignup ? 'Sign In' : 'Sign Up'}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;

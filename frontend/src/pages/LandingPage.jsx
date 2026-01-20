import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Activity, Database, Lock, Cpu, Globe } from 'lucide-react';

const LandingPage = () => {
    return (
        <div className="min-h-screen bg-slate-50 overflow-hidden relative">
            {/* Background Blobs - Light Mode */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-100/50 rounded-full blur-[100px] pointer-events-none -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-100/50 rounded-full blur-[100px] pointer-events-none translate-y-1/2 -translate-x-1/2" />

            {/* Navbar */}
            <nav className="relative z-10 max-w-7xl mx-auto p-6 flex justify-between items-center animate-fade-in">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-600 rounded-lg shadow-lg shadow-blue-600/20">
                        <Activity className="text-white w-6 h-6" />
                    </div>
                    <span className="text-2xl font-bold text-slate-800 tracking-tight">
                        Sanctum<span className="text-blue-600">Health</span>
                    </span>
                </div>
                <div className="flex gap-4">
                    <Link to="/login" className="px-6 py-2 text-slate-600 font-medium hover:text-blue-600 transition-colors">Sign In</Link>
                    <Link to="/login" className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-all shadow-xl shadow-blue-600/20">
                        Get Started
                    </Link>
                </div>
            </nav>

            {/* Hero Section */}
            <div className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32 text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-blue-100 text-blue-600 text-sm font-semibold mb-8 animate-fade-in shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                    Live System v2.0
                </div>

                <h1 className="text-5xl md:text-7xl font-bold text-slate-900 mb-6 leading-tight animate-slide-up tracking-tight">
                    Secure Patient Data with <br />
                    <span className="text-gradient">Next-Gen Cryptography</span>
                </h1>

                <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-10 animate-slide-up leading-relaxed" style={{ animationDelay: '0.1s' }}>
                    Attribute-Based Searchable Encryption (ABSE) meets Blockchain Auditing.
                    Empowering doctors with AI while guaranteeing patient privacy.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up" style={{ animationDelay: '0.2s' }}>
                    <Link to="/login" className="btn-primary flex items-center justify-center gap-2">
                        <ShieldCheck size={20} /> Access Portal
                    </Link>
                    <Link to="/audit" className="btn-secondary">
                        <Database size={20} /> View Public Ledger
                    </Link>
                </div>
            </div>

            {/* Features Grid */}
            <div className="max-w-7xl mx-auto px-6 pb-24 grid md:grid-cols-3 gap-8 relative z-10">
                <FeatureCard
                    icon={<Lock className="text-blue-600" />}
                    title="ABSE Encryption"
                    desc="Policy-driven access control. Records remain encrypted even during search."
                    delay="0.3s"
                    bg="bg-blue-50"
                />
                <FeatureCard
                    icon={<Cpu className="text-purple-600" />}
                    title="AI Diagnostics"
                    desc="Integrated Random Forest model for instant disease prediction and risk analysis."
                    delay="0.4s"
                    bg="bg-purple-50"
                />
                <FeatureCard
                    icon={<Globe className="text-emerald-600" />}
                    title="Blockchain Audit"
                    desc="Immutable ledger of every access attempt, preventing unauthorized tampering."
                    delay="0.5s"
                    bg="bg-emerald-50"
                />
            </div>
        </div>
    );
};

const FeatureCard = ({ icon, title, desc, delay, bg }) => (
    <div className="glass-panel p-8 hover:-translate-y-2 animate-scale-in" style={{ animationDelay: delay }}>
        <div className={`w-14 h-14 ${bg} rounded-2xl flex items-center justify-center mb-6`}>
            {icon}
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
        <p className="text-slate-600 leading-relaxed font-medium">{desc}</p>
    </div>
);

export default LandingPage;

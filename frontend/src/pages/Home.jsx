import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Shield, Database, Lock, Cpu, Globe } from 'lucide-react';

const Home = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
            {/* Nav */}
            <nav className="max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
                <div></div> {/* Empty div to keep Flex spacing if needed, or just remove logo */}
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/login')} className="text-slate-500 hover:text-slate-800 font-medium">Sign In</button>
                    <button onClick={() => navigate('/login')} className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-bold shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition-all">
                        Get Started
                    </button>
                </div>
            </nav>

            {/* Hero */}
            <header className="relative pt-20 pb-32 text-center max-w-5xl mx-auto px-6">
                <div className="inline-block mb-6 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs font-bold tracking-wide uppercase">
                    ● Live System v2.0
                </div>
                <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 mb-6 tracking-tight leading-tight">
                    Attribute Based Searchable Encryption for <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                        Healthcare Industry
                    </span>
                </h1>
                <p className="text-2xl font-semibold text-slate-700 mb-10 max-w-3xl mx-auto">
                    Secure Patient Data with Next-Gen Cryptography
                </p>
                <div className="flex justify-center gap-4">
                    <button onClick={() => navigate('/login')} className="bg-blue-600 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-xl shadow-blue-500/30 hover:bg-blue-700 transition-all flex items-center gap-2">
                        <Shield size={20} /> Access Portal
                    </button>
                </div>
            </header>

            {/* Features */}
            <section className="max-w-7xl mx-auto px-6 pb-20">
                <div className="grid md:grid-cols-3 gap-8">
                    <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-xl shadow-slate-200/50 hover:-translate-y-1 transition-transform">
                        <div className="bg-blue-50 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-blue-600">
                            <Lock size={28} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-3">ABSE Encryption</h3>
                        <p className="text-slate-500 leading-relaxed">
                            Policy-driven access control. Records remain encrypted even during search operations.
                        </p>
                    </div>
                    <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-xl shadow-slate-200/50 hover:-translate-y-1 transition-transform">
                        <div className="bg-purple-50 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-purple-600">
                            <Cpu size={28} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-3">AI Diagnostics</h3>
                        <p className="text-slate-500 leading-relaxed">
                            Integrated Random Forest model for instant disease prediction with 98% accuracy.
                        </p>
                    </div>
                    <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-xl shadow-slate-200/50 hover:-translate-y-1 transition-transform">
                        <div className="bg-green-50 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-green-600">
                            <Globe size={28} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-3">Blockchain Audit</h3>
                        <p className="text-slate-500 leading-relaxed">
                            Immutable ledger of every access attempt, secured by Ethereum Smart Contracts.
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;

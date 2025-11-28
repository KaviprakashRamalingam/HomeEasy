import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Eye, EyeOff, Copy, Lock } from 'lucide-react';

interface PasswordEntry {
    id: string;
    serviceName: string;
    username: string;
    encryptedPassword?: string;
    decryptedPassword?: string;
    updatedAt: string;
}

export default function Passwords() {
    const [passwords, setPasswords] = useState<PasswordEntry[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
    const [formData, setFormData] = useState({
        serviceName: '',
        username: '',
        password: '',
        notes: '',
    });

    useEffect(() => {
        fetchPasswords();
    }, []);

    const fetchPasswords = async () => {
        try {
            const response = await axios.get('http://localhost:3001/api/passwords');
            setPasswords(response.data);
        } catch (error) {
            console.error('Error fetching passwords:', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:3001/api/passwords', formData);
            setIsModalOpen(false);
            setFormData({ serviceName: '', username: '', password: '', notes: '' });
            fetchPasswords();
        } catch (error) {
            console.error('Error creating password:', error);
        }
    };

    const toggleReveal = async (id: string) => {
        if (revealedIds.has(id)) {
            const newRevealed = new Set(revealedIds);
            newRevealed.delete(id);
            setRevealedIds(newRevealed);
            // Clear decrypted data from state for security
            setPasswords(passwords.map(p => p.id === id ? { ...p, decryptedPassword: undefined } : p));
        } else {
            try {
                const response = await axios.get(`http://localhost:3001/api/passwords/${id}/reveal`);
                const decrypted = response.data.decryptedPassword;

                setPasswords(passwords.map(p => p.id === id ? { ...p, decryptedPassword: decrypted } : p));
                setRevealedIds(new Set(revealedIds).add(id));
            } catch (error) {
                console.error('Error revealing password:', error);
            }
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        // Could add toast notification here
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900">Shared Passwords</h1>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                    <Plus size={20} />
                    Add Password
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {passwords.map((entry) => (
                    <div key={entry.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                                <Lock size={20} />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900">{entry.serviceName}</h3>
                                <p className="text-sm text-gray-500">{entry.username}</p>
                            </div>
                        </div>

                        <div className="bg-gray-50 p-3 rounded-lg flex items-center justify-between border border-gray-200">
                            <code className="text-sm font-mono text-gray-700">
                                {revealedIds.has(entry.id) ? entry.decryptedPassword : '••••••••••••'}
                            </code>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => toggleReveal(entry.id)}
                                    className="text-gray-500 hover:text-indigo-600 transition-colors"
                                >
                                    {revealedIds.has(entry.id) ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                                {revealedIds.has(entry.id) && (
                                    <button
                                        onClick={() => copyToClipboard(entry.decryptedPassword || '')}
                                        className="text-gray-500 hover:text-indigo-600 transition-colors"
                                    >
                                        <Copy size={16} />
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="mt-4 text-xs text-gray-400 text-right">
                            Updated {new Date(entry.updatedAt).toLocaleDateString()}
                        </div>
                    </div>
                ))}
                {passwords.length === 0 && (
                    <div className="col-span-full text-center py-12 bg-white rounded-xl border border-gray-100 text-gray-500">
                        No passwords stored yet.
                    </div>
                )}
            </div>

            {/* Add Password Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4">Add Shared Password</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Service Name</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.serviceName}
                                    onChange={(e) => setFormData({ ...formData, serviceName: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                    placeholder="Netflix"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Username/Email</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Password</label>
                                <input
                                    type="password"
                                    required
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Notes (Optional)</label>
                                <textarea
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                    rows={2}
                                />
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                                >
                                    Save Password
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

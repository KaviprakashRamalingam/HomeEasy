import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Bell, AlertTriangle, Info } from 'lucide-react';

interface Alert {
    id: string;
    title: string;
    message: string;
    category: string;
    createdAt: string;
    createdUser: { name: string };
}

export default function Alerts() {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        message: '',
        category: 'info',
    });

    useEffect(() => {
        fetchAlerts();
    }, []);

    const fetchAlerts = async () => {
        try {
            const response = await axios.get('http://localhost:3001/api/alerts');
            setAlerts(response.data);
        } catch (error) {
            console.error('Error fetching alerts:', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:3001/api/alerts', formData);
            setIsModalOpen(false);
            setFormData({ title: '', message: '', category: 'info' });
            fetchAlerts();
        } catch (error) {
            console.error('Error creating alert:', error);
        }
    };

    const getIcon = (category: string) => {
        switch (category) {
            case 'urgent': return <AlertTriangle className="text-red-500" />;
            case 'warning': return <Bell className="text-yellow-500" />;
            default: return <Info className="text-blue-500" />;
        }
    };

    const getBgColor = (category: string) => {
        switch (category) {
            case 'urgent': return 'bg-red-50 border-red-100';
            case 'warning': return 'bg-yellow-50 border-yellow-100';
            default: return 'bg-blue-50 border-blue-100';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900">Alerts & Announcements</h1>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                    <Plus size={20} />
                    Create Alert
                </button>
            </div>

            <div className="space-y-4">
                {alerts.map((alert) => (
                    <div key={alert.id} className={`p-6 rounded-xl border flex gap-4 ${getBgColor(alert.category)}`}>
                        <div className="flex-shrink-0 mt-1">
                            {getIcon(alert.category)}
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-900">{alert.title}</h3>
                            <p className="text-gray-700 mt-1">{alert.message}</p>
                            <p className="text-xs text-gray-500 mt-3">
                                Posted by {alert.createdUser.name} • {new Date(alert.createdAt).toLocaleString()}
                            </p>
                        </div>
                    </div>
                ))}
                {alerts.length === 0 && (
                    <div className="text-center py-12 bg-white rounded-xl border border-gray-100 text-gray-500">
                        No active alerts.
                    </div>
                )}
            </div>

            {/* Create Alert Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4">Create Alert</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Title</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Message</label>
                                <textarea
                                    required
                                    value={formData.message}
                                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                    rows={3}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Category</label>
                                <select
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                >
                                    <option value="info">Info</option>
                                    <option value="warning">Warning</option>
                                    <option value="urgent">Urgent</option>
                                </select>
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
                                    Post Alert
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Mail, RefreshCw } from 'lucide-react';

interface Subscription {
    id: string;
    serviceName: string;
    category: string;
    cost: number;
    billingPeriod: string;
    nextBillingDate?: string;
    source: string;
}

export default function Subscriptions() {
    const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isScanning, setIsScanning] = useState(false);
    const [formData, setFormData] = useState({
        serviceName: '',
        category: 'Entertainment',
        cost: '',
        billingPeriod: 'monthly',
        nextBillingDate: '',
    });

    useEffect(() => {
        fetchSubscriptions();
    }, []);

    const fetchSubscriptions = async () => {
        try {
            const response = await axios.get('http://localhost:3001/api/subscriptions');
            setSubscriptions(response.data);
        } catch (error) {
            console.error('Error fetching subscriptions:', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:3001/api/subscriptions', formData);
            setIsModalOpen(false);
            setFormData({ serviceName: '', category: 'Entertainment', cost: '', billingPeriod: 'monthly', nextBillingDate: '' });
            fetchSubscriptions();
        } catch (error) {
            console.error('Error creating subscription:', error);
        }
    };

    const handleScanEmails = async () => {
        setIsScanning(true);
        try {
            const response = await axios.post('http://localhost:3001/api/subscriptions/scan');
            // In a real app, we would probably show a review screen.
            // Here we just alert and maybe refetch if the stub added them (it doesn't currently save to DB, just returns found items)
            // Let's assume the stub just returns them and we'd need to save them.
            // For this MVP UI demo, we'll just show an alert.
            alert(`Found ${response.data.found.length} subscriptions from email scan!`);
        } catch (error) {
            console.error('Error scanning emails:', error);
        } finally {
            setIsScanning(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900">Subscriptions</h1>
                <div className="flex gap-3">
                    <button
                        onClick={handleScanEmails}
                        disabled={isScanning}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        {isScanning ? <RefreshCw size={20} className="animate-spin" /> : <Mail size={20} />}
                        {isScanning ? 'Scanning...' : 'Scan Emails'}
                    </button>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                        <Plus size={20} />
                        Add Subscription
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {subscriptions.map((sub) => (
                    <div key={sub.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 relative overflow-hidden">
                        {sub.source === 'emailScan' && (
                            <div className="absolute top-0 right-0 bg-blue-500 text-white text-xs px-2 py-1 rounded-bl-lg">
                                Auto-detected
                            </div>
                        )}
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="font-bold text-lg text-gray-900">{sub.serviceName}</h3>
                                <p className="text-sm text-gray-500">{sub.category}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xl font-bold text-gray-900">${sub.cost.toFixed(2)}</p>
                                <p className="text-xs text-gray-500">/{sub.billingPeriod}</p>
                            </div>
                        </div>
                        <div className="pt-4 border-t border-gray-100 flex justify-between items-center text-sm">
                            <span className="text-gray-500">Next billing:</span>
                            <span className="font-medium text-gray-900">
                                {sub.nextBillingDate ? new Date(sub.nextBillingDate).toLocaleDateString() : 'N/A'}
                            </span>
                        </div>
                    </div>
                ))}
                {subscriptions.length === 0 && (
                    <div className="col-span-full text-center py-12 bg-white rounded-xl border border-gray-100 text-gray-500">
                        No subscriptions found. Add one manually or scan your emails.
                    </div>
                )}
            </div>

            {/* Add Subscription Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4">Add Subscription</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Service Name</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.serviceName}
                                    onChange={(e) => setFormData({ ...formData, serviceName: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Category</label>
                                <select
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                >
                                    <option value="Entertainment">Entertainment</option>
                                    <option value="Utilities">Utilities</option>
                                    <option value="Software">Software</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Cost</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    required
                                    value={formData.cost}
                                    onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Billing Period</label>
                                <select
                                    value={formData.billingPeriod}
                                    onChange={(e) => setFormData({ ...formData, billingPeriod: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                >
                                    <option value="monthly">Monthly</option>
                                    <option value="yearly">Yearly</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Next Billing Date</label>
                                <input
                                    type="date"
                                    value={formData.nextBillingDate}
                                    onChange={(e) => setFormData({ ...formData, nextBillingDate: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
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
                                    Add Subscription
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

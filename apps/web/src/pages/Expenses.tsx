import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, DollarSign, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface Expense {
    id: string;
    description: string;
    amount: number;
    payer: { name: string };
    createdAt: string;
}

interface Balance {
    memberId: string;
    memberName: string;
    balance: number;
}

export default function Expenses() {
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [balances, setBalances] = useState<Balance[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        description: '',
        amount: '',
    });
    const { user } = useAuth();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [expensesRes, balancesRes] = await Promise.all([
                axios.get('http://localhost:3001/api/expenses'),
                axios.get('http://localhost:3001/api/expenses/balances'),
            ]);
            setExpenses(expensesRes.data);
            setBalances(balancesRes.data);
        } catch (error) {
            console.error('Error fetching expenses data:', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            // For MVP, we assume equal split among all household members (which we'd need to fetch, but here we'll just send the expense and let backend handle or simplify)
            // Actually, the backend expects 'shares'. We need to fetch household members to split correctly.
            // For this MVP UI, I'll just send a simplified request or mock the shares if I don't have members loaded.
            // Let's fetch members first or just hardcode for the demo if needed.
            // Better: Fetch household members in useEffect.

            // Fetching members... (simplified: assuming we have them in balances)
            const members = balances.map(b => b.memberId);
            const amount = parseFloat(formData.amount);
            const splitAmount = amount / members.length;

            const shares = members.map(memberId => ({
                memberId,
                amount: splitAmount
            }));

            await axios.post('http://localhost:3001/api/expenses', {
                ...formData,
                shares
            });

            setIsModalOpen(false);
            setFormData({ description: '', amount: '' });
            fetchData();
        } catch (error) {
            console.error('Error creating expense:', error);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900">Shared Expenses</h1>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                    <Plus size={20} />
                    Add Expense
                </button>
            </div>

            {/* Balances Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {balances.map((balance) => (
                    <div key={balance.memberId} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-bold text-xs">
                                {balance.memberName.charAt(0)}
                            </div>
                            <span className="font-medium text-gray-900">{balance.memberName}</span>
                        </div>
                        <p className={`text-xl font-bold ${balance.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {balance.balance >= 0 ? `+${balance.balance.toFixed(2)}` : balance.balance.toFixed(2)}
                        </p>
                        <p className="text-xs text-gray-500">
                            {balance.balance >= 0 ? 'is owed' : 'owes'}
                        </p>
                    </div>
                ))}
            </div>

            {/* Expenses List */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                    <h2 className="font-semibold text-gray-900">Recent Transactions</h2>
                </div>
                <div className="divide-y divide-gray-100">
                    {expenses.map((expense) => (
                        <div key={expense.id} className="px-6 py-4 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                                    <DollarSign size={20} />
                                </div>
                                <div>
                                    <p className="font-medium text-gray-900">{expense.description}</p>
                                    <p className="text-sm text-gray-500">
                                        Paid by <span className="font-medium">{expense.payer.name}</span> • {new Date(expense.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                            <span className="font-bold text-gray-900">${expense.amount.toFixed(2)}</span>
                        </div>
                    ))}
                    {expenses.length === 0 && (
                        <div className="px-6 py-8 text-center text-gray-500">No expenses recorded yet.</div>
                    )}
                </div>
            </div>

            {/* Add Expense Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4">Add Shared Expense</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Description</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Amount</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    required
                                    value={formData.amount}
                                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                />
                            </div>
                            <p className="text-xs text-gray-500">
                                Note: This will be split equally among all household members.
                            </p>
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
                                    Add Expense
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

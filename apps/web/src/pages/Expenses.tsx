import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Filter, Receipt, Calendar, User, DollarSign, Scale, ChevronDown, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ExpenseDetails from '../components/ExpenseDetails';

interface Expense {
    id: string;
    description: string;
    amount: number;
    date: string; // Using date field instead of createdAt for grouping
    category: string;
    shares: {
        userId: string;
        user: { name: string };
        paidAmount: number;
        owedAmount: number;
    }[];
    comments?: any[];
    createdAt: string;
}

interface Balance {
    [userId: string]: number | {
        user: { id: string; name: string; email: string };
        total: number;
        breakdown: { [householdId: string]: { name: string; amount: number } };
    };
}

interface Member {
    id: string;
    userId: string;
    user: {
        id: string;
        name: string;
        email: string;
    };
}

type SplitType = 'EQUAL' | 'EXACT' | 'PERCENTAGE';
type ViewMode = 'EXPENSES' | 'BALANCES';

const GlobalBalanceItem = ({ userId, amount, userDetails, isGlobal, balanceData, onSettleUp }: any) => {
    const [isExpanded, setIsExpanded] = React.useState(false);

    return (
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm transition-all duration-200">
            <div
                className="flex items-center justify-between cursor-pointer"
                onClick={() => isGlobal && setIsExpanded(!isExpanded)}
            >
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                        {userDetails?.name ? userDetails.name.charAt(0).toUpperCase() : '?'}
                    </div>
                    <div>
                        <p className="font-medium text-gray-900">{userDetails?.name || 'Unknown'}</p>
                        <p className="text-sm text-gray-500">
                            {amount > 0 ? 'owes you' : 'you owe'}
                        </p>
                    </div>
                </div>
                <div className="text-right flex items-center gap-2">
                    <p className={`font-bold ${amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ${Math.abs(amount).toFixed(2)}
                    </p>
                    {isGlobal && (
                        <ChevronDown size={16} className={`text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    )}
                </div>
            </div>

            {isGlobal && isExpanded && balanceData.breakdown && (
                <div className="mt-3 pl-12 space-y-2 border-t border-gray-50 pt-2 animate-in fade-in slide-in-from-top-2">
                    {Object.entries(balanceData.breakdown).map(([hhId, hhData]: [string, any]) => (
                        <div key={hhId} className="flex justify-between text-sm">
                            <span className="text-gray-600">{hhData.name}</span>
                            <span className={hhData.amount > 0 ? 'text-green-600' : 'text-red-600'}>
                                {hhData.amount > 0 ? 'owes you ' : 'you owe '}
                                ${Math.abs(hhData.amount).toFixed(2)}
                            </span>
                        </div>
                    ))}
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onSettleUp(userId, balanceData.breakdown);
                        }}
                        className="mt-2 w-full py-2 bg-indigo-50 text-indigo-600 text-sm font-medium rounded-lg hover:bg-indigo-100 transition-colors flex items-center justify-center gap-2"
                    >
                        <DollarSign size={14} /> Settle Up All
                    </button>
                </div>
            )}
        </div>
    );
};
export default function Expenses() {
    const { selectedHousehold, user } = useAuth();
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [balances, setBalances] = useState<Balance>({});
    const [members, setMembers] = useState<Member[]>([]);
    const [viewMode, setViewMode] = useState<ViewMode>('EXPENSES');

    // Modal States
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
    const [editingId, setEditingId] = useState<string | null>(null);

    // Form State
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('General');
    const [splitType, setSplitType] = useState<SplitType>('EQUAL');
    const [payerId, setPayerId] = useState<string>('');
    const [participantShares, setParticipantShares] = useState<{ [userId: string]: number }>({});
    const [error, setError] = useState('');

    useEffect(() => {
        fetchData();
        if (selectedHousehold) {
            fetchMembers();
        }
    }, [selectedHousehold, viewMode]);

    useEffect(() => {
        if (user && !payerId) {
            setPayerId(user.id);
        }
    }, [user]);

    const fetchData = async () => {
        try {
            if (viewMode === 'BALANCES') {
                // Always fetch global balances for Balances tab
                const balancesRes = await axios.get('http://localhost:3001/api/expenses/balances/global');
                setBalances(balancesRes.data);
            } else if (selectedHousehold) {
                const [expensesRes, balancesRes] = await Promise.all([
                    axios.get(`http://localhost:3001/api/expenses?householdId=${selectedHousehold.id}`),
                    axios.get(`http://localhost:3001/api/expenses/balances/${selectedHousehold.id}`),
                ]);
                setExpenses(expensesRes.data);
                setBalances(balancesRes.data);
            } else {
                // Global View (Expenses tab but no group selected - maybe show all expenses?)
                // For now, just global balances
                const balancesRes = await axios.get('http://localhost:3001/api/expenses/balances/global');
                setBalances(balancesRes.data);
                setExpenses([]);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const fetchMembers = async () => {
        if (!selectedHousehold) return;
        try {
            const res = await axios.get(`http://localhost:3001/api/households/${selectedHousehold.id}/members`);
            setMembers(res.data);
            const initialShares: { [key: string]: number } = {};
            res.data.forEach((m: Member) => {
                initialShares[m.user.id] = 0;
            });
            setParticipantShares(initialShares);
        } catch (error) {
            console.error('Error fetching members:', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        const totalAmount = parseFloat(amount);
        if (isNaN(totalAmount) || totalAmount <= 0) {
            setError('Invalid amount');
            return;
        }

        // Validate Split logic (omitted for brevity, same as before)
        const participants = [];
        if (splitType === 'EQUAL') {
            members.forEach(m => participants.push({ userId: m.user.id }));
        } else if (splitType === 'EXACT') {
            let sum = 0;
            for (const m of members) {
                const val = participantShares[m.user.id] || 0;
                if (val > 0) {
                    participants.push({ userId: m.user.id, amount: val });
                    sum += val;
                }
            }
            if (Math.abs(sum - totalAmount) > 0.01) {
                setError(`Sum of amounts (${sum}) does not match total (${totalAmount})`);
                return;
            }
        } else if (splitType === 'PERCENTAGE') {
            let sum = 0;
            for (const m of members) {
                const val = participantShares[m.user.id] || 0;
                if (val > 0) {
                    participants.push({ userId: m.user.id, percentage: val });
                    sum += val;
                }
            }
            if (Math.abs(sum - 100) > 0.01) {
                setError(`Sum of percentages (${sum}%) must be 100%`);
                return;
            }
        }

        try {
            const payload = {
                description,
                amount: totalAmount,
                category,
                splitType,
                householdId: selectedHousehold?.id,
                payers: [{ userId: payerId, amount: totalAmount }],
                participants,
                type: category === 'Settlement' ? 'SETTLEMENT' : 'EXPENSE'
            };

            if (editingId) {
                await axios.put(`http://localhost:3001/api/expenses/${editingId}`, payload);
            } else {
                await axios.post('http://localhost:3001/api/expenses', payload);
            }

            setIsAddModalOpen(false);
            setEditingId(null);
            resetForm();
            fetchData();
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to save expense');
        }
    };

    const handleEdit = (expense: Expense) => {
        setEditingId(expense.id);
        setDescription(expense.description);
        setAmount(expense.amount.toString());
        setCategory(expense.category);
        // Determine split type from backend response if available, else default
        // For simplicity, we might need to infer or store it. 
        // The backend response doesn't strictly return splitType in the list unless we added it.
        // Let's assume EQUAL for now or check shares.
        // Actually, we should add splitType to the Expense interface and backend response.
        // For now, let's just open the modal with basic info.

        // Find payer
        const payer = expense.shares.find(s => s.paidAmount > 0);
        if (payer) setPayerId(payer.userId);

        setIsAddModalOpen(true);
        setSelectedExpense(null); // Close details modal
    };

    const handleGlobalSettleUp = async (friendId: string, breakdown: any) => {
        if (!window.confirm('This will record settlement payments in all shared groups to clear the balances. Continue?')) {
            return;
        }

        try {
            const promises = Object.entries(breakdown).map(async ([hhId, data]: [string, any]) => {
                const amount = data.amount;
                if (Math.abs(amount) < 0.01) return;

                // If amount > 0, Friend owes Me. Friend pays Me.
                // If amount < 0, I owe Friend. I pay Friend.

                const payerId = amount > 0 ? friendId : user!.id;
                const recipientId = amount > 0 ? user!.id : friendId;
                const absAmount = Math.abs(amount);

                const payload = {
                    description: 'Settlement',
                    amount: absAmount,
                    category: 'Settlement',
                    splitType: 'EQUAL',
                    householdId: hhId,
                    payers: [{ userId: payerId, amount: absAmount }],
                    participants: [{ userId: recipientId }],
                    type: 'SETTLEMENT'
                };

                return axios.post('http://localhost:3001/api/expenses', payload);
            });

            await Promise.all(promises);
            fetchData();
            alert('Settled up successfully!');
        } catch (error) {
            console.error('Global settle up error:', error);
            alert('Failed to settle up some balances.');
        }
    };

    const resetForm = () => {
        setDescription('');
        setAmount('');
        setCategory('General');
        setSplitType('EQUAL');
        const initialShares: { [key: string]: number } = {};
        members.forEach((m: Member) => {
            initialShares[m.user.id] = 0;
        });
        setParticipantShares(initialShares);
    };


    // Group expenses by Month Year
    const groupedExpenses = expenses.reduce((groups, expense) => {
        const date = new Date(expense.date || expense.createdAt);
        const monthYear = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        if (!groups[monthYear]) {
            groups[monthYear] = [];
        }
        groups[monthYear].push(expense);
        return groups;
    }, {} as Record<string, Expense[]>);

    // Helper to calculate user's standing on an expense
    const getUserStanding = (expense: Expense) => {
        if (!user) return { type: 'not involved', amount: 0 };

        const myShare = expense.shares.find(s => s.userId === user.id);
        if (!myShare) return { type: 'not involved', amount: 0 };

        const paid = myShare.paidAmount;
        const owed = myShare.owedAmount;
        const net = paid - owed;

        if (Math.abs(net) < 0.01) return { type: 'not involved', amount: 0 };
        if (net > 0) return { type: 'you lent', amount: net };
        return { type: 'you borrowed', amount: Math.abs(net) };
    };

    const myBalanceData = balances[user?.id || ''] || 0;
    const myTotalBalance = typeof myBalanceData === 'number' ? myBalanceData : myBalanceData.total;

    return (
        <div className="space-y-6 pb-20">
            {/* Header */}
            <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100 sticky top-0 z-10">
                <div className="flex gap-4">
                    <button
                        onClick={() => setViewMode('EXPENSES')}
                        className={`font-semibold ${viewMode === 'EXPENSES' ? 'text-indigo-600' : 'text-gray-500'}`}
                    >
                        Expenses
                    </button>
                    <button
                        onClick={() => setViewMode('BALANCES')}
                        className={`font-semibold ${viewMode === 'BALANCES' ? 'text-indigo-600' : 'text-gray-500'}`}
                    >
                        Balances
                    </button>
                </div>
                <div className="flex gap-2">
                    <button className="p-2 text-gray-500 hover:bg-gray-50 rounded-full">
                        <Filter size={20} />
                    </button>
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
                    >
                        <Plus size={18} />
                        Add Expense
                    </button>
                </div>
            </div>

            {viewMode === 'BALANCES' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center px-2">
                        <h2 className="text-lg font-medium text-gray-900">
                            Overall, {myTotalBalance >= 0 ? 'you are owed' : 'you owe'}
                            <span className={`ml-2 font-bold ${myTotalBalance >= 0 ? 'text-green-600' : 'text-orange-500'}`}>
                                ${Math.abs(myTotalBalance).toFixed(2)}
                            </span>
                        </h2>
                        <div className="flex gap-2">
                            <button
                                onClick={() => {
                                    setCategory('Settlement');
                                    setIsAddModalOpen(true);
                                }}
                                className="px-3 py-1.5 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
                            >
                                Settle Up
                            </button>
                            <button className="p-2 text-gray-400">
                                <Filter size={20} />
                            </button>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {Object.entries(balances).map(([userId, balanceData]) => {
                            // Handle both simple number (household view) and object (global view)
                            const isGlobal = typeof balanceData === 'object';
                            const amount = isGlobal ? (balanceData as any).total : (balanceData as number);
                            const userDetails = isGlobal ? (balanceData as any).user : members.find(m => m.user.id === userId)?.user;

                            if (Math.abs(amount) < 0.01) return null;

                            return (
                                <GlobalBalanceItem
                                    key={userId}
                                    userId={userId}
                                    amount={amount}
                                    userDetails={userDetails}
                                    isGlobal={isGlobal}
                                    balanceData={balanceData}
                                    onSettleUp={handleGlobalSettleUp}
                                />
                            );
                        })}
                    </div>
                </div>
            )}

            {viewMode === 'EXPENSES' && (
                <div className="space-y-8">
                    {Object.entries(groupedExpenses).map(([monthYear, groupExpenses]) => (
                        <div key={monthYear}>
                            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3 px-2">
                                {monthYear}
                            </h3>
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y divide-gray-100">
                                {groupExpenses.map(expense => {
                                    const date = new Date(expense.date || expense.createdAt);
                                    const day = date.getDate();
                                    const month = date.toLocaleDateString('en-US', { month: 'short' });
                                    const standing = getUserStanding(expense);
                                    const payer = expense.shares.find(s => s.paidAmount > 0)?.user.name || 'Unknown';

                                    return (
                                        <button
                                            key={expense.id}
                                            onClick={() => setSelectedExpense(expense)}
                                            className="w-full px-4 py-4 flex items-center gap-4 hover:bg-gray-50 transition-colors text-left"
                                        >
                                            <div className="flex flex-col items-center justify-center w-12 text-gray-500">
                                                <span className="text-xs uppercase">{month}</span>
                                                <span className="text-xl font-bold text-gray-700">{day}</span>
                                            </div>

                                            <div className="h-10 w-10 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
                                                {/* Placeholder for category icon */}
                                                <Receipt size={20} />
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-gray-900 truncate">{expense.description}</p>
                                                <p className="text-sm text-gray-500 truncate">
                                                    {payer === user?.name ? 'You' : payer} paid ${expense.amount.toFixed(2)}
                                                </p>
                                            </div>

                                            <div className="text-right flex-shrink-0">
                                                {standing.type === 'not involved' ? (
                                                    <p className="text-xs text-gray-400">not involved</p>
                                                ) : (
                                                    <>
                                                        <p className={`text-xs ${standing.type === 'you lent' ? 'text-green-600' : 'text-orange-500'}`}>
                                                            {standing.type}
                                                        </p>
                                                        <p className={`font-bold ${standing.type === 'you lent' ? 'text-green-600' : 'text-orange-500'}`}>
                                                            ${standing.amount.toFixed(2)}
                                                        </p>
                                                    </>
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                    {expenses.length === 0 && (
                        <div className="text-center py-12 text-gray-500">
                            No expenses yet. Add one to get started!
                        </div>
                    )}
                </div>
            )}

            {/* Add Expense Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md my-8">
                        <h2 className="text-xl font-bold mb-4">Add Shared Expense</h2>
                        {error && (
                            <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-md flex items-center gap-2 text-sm">
                                <AlertCircle size={16} />
                                {error}
                            </div>
                        )}
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Form fields (same as before) */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Description</label>
                                <input
                                    type="text"
                                    required
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Amount</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    required
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Paid By</label>
                                <select
                                    value={payerId}
                                    onChange={(e) => setPayerId(e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                >
                                    {members.map(m => (
                                        <option key={m.user.id} value={m.user.id}>{m.user.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Split Type</label>
                                <div className="flex rounded-md shadow-sm" role="group">
                                    {(['EQUAL', 'EXACT', 'PERCENTAGE'] as SplitType[]).map((type) => (
                                        <button
                                            key={type}
                                            type="button"
                                            onClick={() => setSplitType(type)}
                                            className={`flex-1 px-4 py-2 text-sm font-medium border ${splitType === type
                                                ? 'bg-indigo-600 text-white border-indigo-600'
                                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                                } ${type === 'EQUAL' ? 'rounded-l-lg' : ''} ${type === 'PERCENTAGE' ? 'rounded-r-lg' : ''}`}
                                        >
                                            {type.charAt(0) + type.slice(1).toLowerCase()}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {splitType !== 'EQUAL' && (
                                <div className="space-y-3 bg-gray-50 p-4 rounded-lg">
                                    {members.map(m => (
                                        <div key={m.user.id} className="flex items-center justify-between">
                                            <span className="text-sm text-gray-700">{m.user.name}</span>
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="number"
                                                    step={splitType === 'PERCENTAGE' ? '1' : '0.01'}
                                                    value={participantShares[m.user.id] || ''}
                                                    onChange={(e) => setParticipantShares({
                                                        ...participantShares,
                                                        [m.user.id]: parseFloat(e.target.value) || 0
                                                    })}
                                                    className="w-24 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-1 text-right"
                                                    placeholder="0"
                                                />
                                                <span className="text-gray-500 text-sm">
                                                    {splitType === 'PERCENTAGE' ? '%' : '$'}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                                >
                                    Save Expense
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Expense Details Modal */}
            {selectedExpense && (
                <ExpenseDetails
                    expense={selectedExpense}
                    onClose={() => setSelectedExpense(null)}
                    onUpdate={fetchData}
                    onEdit={handleEdit}
                />
            )}
        </div>
    );
}

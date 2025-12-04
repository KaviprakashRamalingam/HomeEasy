
import React, { useState } from 'react';
import { X, Trash2, Edit2, MessageSquare, Send } from 'lucide-react';
import axios from 'axios';
// import { useAuth } from '../context/AuthContext';

interface Comment {
    id: string;
    text: string;
    createdAt: string;
    user: {
        id: string;
        name: string;
    };
}

interface ExpenseDetailsProps {
    expense: any;
    onClose: () => void;
    onUpdate: () => void;
    onEdit: (expense: any) => void;
}

export default function ExpenseDetails({ expense, onClose, onUpdate, onEdit }: ExpenseDetailsProps) {
    // const { user } = useAuth();
    const [newComment, setNewComment] = useState('');
    const [comments, setComments] = useState<Comment[]>(expense.comments || []);

    const handleAddComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        try {
            const response = await axios.post(`http://localhost:3001/api/expenses/${expense.id}/comments`, {
                text: newComment
            });
            setComments([...comments, response.data]);
            setNewComment('');
        } catch (error) {
            console.error('Failed to add comment', error);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    };

    // Calculate breakdown
    const payer = expense.shares.find((s: any) => s.paidAmount > 0);
    const borrowers = expense.shares.filter((s: any) => s.owedAmount > 0 && s.userId !== payer?.userId);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto flex flex-col">
                {/* Header */}
                <div className="p-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
                        <X size={20} className="text-gray-500" />
                    </button>
                    <h2 className="text-lg font-semibold">Details</h2>
                    <div className="flex gap-2">
                        <button
                            onClick={async () => {
                                if (window.confirm('Are you sure you want to delete this expense?')) {
                                    try {
                                        await axios.delete(`http://localhost:3001/api/expenses/${expense.id}`);
                                        onUpdate();
                                        onClose();
                                    } catch (error) {
                                        console.error('Failed to delete expense', error);
                                        alert('Failed to delete expense');
                                    }
                                }
                            }}
                            className="p-2 hover:bg-red-50 text-gray-500 hover:text-red-600 rounded-full transition-colors"
                        >
                            <Trash2 size={20} />
                        </button>
                        <button
                            onClick={() => onEdit(expense)}
                            className="p-2 hover:bg-gray-100 rounded-full text-gray-500"
                        >
                            <Edit2 size={20} />
                        </button>
                    </div>
                </div>

                <div className="p-6">
                    {/* Expense Info */}
                    <div className="flex items-start gap-4 mb-6">
                        <div className="h-12 w-12 bg-gray-100 rounded-lg flex items-center justify-center text-2xl">
                            {/* Placeholder icon based on category if available */}
                            🧾
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-gray-900">{expense.description}</h3>
                            <p className="text-3xl font-bold text-gray-900 mt-1">
                                ${expense.amount.toFixed(2)}
                            </p>
                            <p className="text-sm text-gray-500 mt-1">
                                Added by {payer?.user.name} on {formatDate(expense.date)}
                            </p>
                        </div>
                    </div>

                    {/* Breakdown */}
                    <div className="space-y-4 mb-8">
                        <div className="flex items-center gap-3">
                            <div className="h-8 w-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 text-xs font-bold">
                                {payer?.user.name.charAt(0)}
                            </div>
                            <div className="flex-1">
                                <p className="text-gray-900">
                                    <span className="font-medium">{payer?.user.name}</span> paid ${expense.amount.toFixed(2)}
                                </p>
                            </div>
                        </div>

                        {borrowers.map((share: any) => (
                            <div key={share.id} className="flex items-center gap-3 pl-4 border-l-2 border-gray-100 ml-4">
                                <div className="h-8 w-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 text-xs font-bold">
                                    {share.user.name.charAt(0)}
                                </div>
                                <div className="flex-1">
                                    <p className="text-gray-600">
                                        <span className="font-medium">{share.user.name}</span> owes ${share.owedAmount.toFixed(2)}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Chart Placeholder */}
                    <div className="mb-8">
                        <h4 className="text-sm font-semibold text-gray-900 mb-2">Spending trends</h4>
                        <div className="bg-gray-50 p-4 rounded-lg text-center text-gray-500 text-sm">
                            Chart placeholder
                        </div>
                        <button className="w-full mt-2 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">
                            View more charts
                        </button>
                    </div>

                    {/* Comments */}
                    <div>
                        <h4 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <MessageSquare size={16} />
                            Comments
                        </h4>

                        <div className="space-y-4 mb-4">
                            {comments.length === 0 ? (
                                <p className="text-sm text-gray-400 italic">No comments yet.</p>
                            ) : (
                                comments.map((comment) => (
                                    <div key={comment.id} className="flex gap-3">
                                        <div className="h-8 w-8 bg-gray-200 rounded-full flex items-center justify-center text-xs font-bold text-gray-600 flex-shrink-0">
                                            {comment.user.name.charAt(0)}
                                        </div>
                                        <div className="bg-gray-50 p-3 rounded-lg rounded-tl-none flex-1">
                                            <p className="text-xs font-medium text-gray-900 mb-1">
                                                {comment.user.name}
                                                <span className="text-gray-400 font-normal ml-2">
                                                    {new Date(comment.createdAt).toLocaleDateString()}
                                                </span>
                                            </p>
                                            <p className="text-sm text-gray-700">{comment.text}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <form onSubmit={handleAddComment} className="relative">
                            <input
                                type="text"
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder="Add a comment..."
                                className="w-full pl-4 pr-10 py-3 border border-gray-200 rounded-full focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm"
                            />
                            <button
                                type="submit"
                                disabled={!newComment.trim()}
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-full disabled:text-gray-300 disabled:hover:bg-transparent transition-colors"
                            >
                                <Send size={18} />
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

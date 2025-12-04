import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Plus } from 'lucide-react';

interface Member {
    id: string;
    userId: string;
    role: string;
    joinedAt: string;
    user: {
        id: string;
        name: string;
        email: string;
    };
}

export default function GroupSettings() {
    const { selectedHousehold, user } = useAuth();
    const [members, setMembers] = useState<Member[]>([]);
    const [newMemberEmail, setNewMemberEmail] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const fetchMembers = async () => {
        if (!selectedHousehold) return;
        try {
            const response = await axios.get(`http://localhost:3001/api/households/${selectedHousehold.id}/members`);
            setMembers(response.data);
        } catch (err) {
            console.error('Failed to fetch members', err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchMembers();
    }, [selectedHousehold]);

    const handleAddMember = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            await axios.post(`http://localhost:3001/api/households/${selectedHousehold?.id}/members`, {
                email: newMemberEmail
            });
            setSuccess('Member added successfully');
            setNewMemberEmail('');
            fetchMembers();
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to add member');
        }
    };

    const handlePromote = async (_memberId: string, userId: string) => {
        try {
            await axios.patch(`http://localhost:3001/api/households/${selectedHousehold?.id}/members/${userId}`, {
                role: 'ADMIN'
            });
            fetchMembers();
        } catch (err) {
            console.error('Failed to promote member', err);
        }
    };

    // Check if current user is admin of this group
    const isAdmin = members.find(m => m.user.id === user?.id)?.role === 'ADMIN';

    if (isLoading) return <div>Loading...</div>;

    return (
        <div className="space-y-6">
            <div className="bg-white shadow px-4 py-5 sm:rounded-lg sm:p-6">
                <div className="md:grid md:grid-cols-3 md:gap-6">
                    <div className="md:col-span-1">
                        <h3 className="text-lg font-medium leading-6 text-gray-900">Group Members</h3>
                        <p className="mt-1 text-sm text-gray-500">
                            Manage who has access to this household.
                        </p>
                    </div>
                    <div className="mt-5 md:mt-0 md:col-span-2 space-y-6">
                        {/* Add Member Form */}
                        {isAdmin && (
                            <form onSubmit={handleAddMember} className="flex gap-2">
                                <input
                                    type="email"
                                    required
                                    value={newMemberEmail}
                                    onChange={(e) => setNewMemberEmail(e.target.value)}
                                    placeholder="Enter email address"
                                    className="flex-1 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md p-2 border"
                                />
                                <button
                                    type="submit"
                                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                >
                                    <Plus size={16} className="mr-2" />
                                    Add Member
                                </button>
                            </form>
                        )}

                        {error && <p className="text-red-600 text-sm">{error}</p>}
                        {success && <p className="text-green-600 text-sm">{success}</p>}

                        {/* Members List */}
                        <div className="flow-root mt-6">
                            <ul className="-my-5 divide-y divide-gray-200">
                                {members.map((member) => (
                                    <li key={member.id} className="py-4">
                                        <div className="flex items-center space-x-4">
                                            <div className="flex-shrink-0">
                                                <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold">
                                                    {member.user.name.charAt(0).toUpperCase()}
                                                </div>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-gray-900 truncate">
                                                    {member.user.name}
                                                </p>
                                                <p className="text-sm text-gray-500 truncate">
                                                    {member.user.email}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${member.role === 'ADMIN' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                    {member.role}
                                                </span>

                                                {isAdmin && member.role !== 'ADMIN' && (
                                                    <button
                                                        onClick={() => handlePromote(member.id, member.user.id)}
                                                        className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
                                                        title="Promote to Admin"
                                                    >
                                                        Make Admin
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

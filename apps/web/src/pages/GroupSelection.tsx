import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Plus, Users, ArrowRight, LogOut } from 'lucide-react';
import axios from 'axios';

export default function GroupSelection() {
    const { households, selectHousehold, refreshHouseholds, logout } = useAuth();
    const navigate = useNavigate();
    const [isCreating, setIsCreating] = useState(false);
    const [newGroupName, setNewGroupName] = useState('');
    const [error, setError] = useState('');

    const handleSelect = (household: any) => {
        console.log('GroupSelection: handleSelect called for', household);
        selectHousehold(household);
        console.log('GroupSelection: navigating to /');
        navigate('/');
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            await axios.post('http://localhost:3001/api/households', {
                name: newGroupName
            });
            await refreshHouseholds();
            setIsCreating(false);
            setNewGroupName('');
        } catch (err) {
            setError('Failed to create group');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative">
            <div className="absolute top-4 right-4">
                <button
                    onClick={logout}
                    className="flex items-center gap-2 text-gray-600 hover:text-red-600 transition-colors"
                >
                    <LogOut size={20} />
                    Sign Out
                </button>
            </div>
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                    Select a Group
                </h2>
                <p className="mt-2 text-center text-sm text-gray-600">
                    Choose a household to manage or create a new one.
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 space-y-4">
                    {households.map((household) => (
                        <button
                            key={household.id}
                            onClick={() => handleSelect(household)}
                            className="w-full flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-indigo-50 hover:border-indigo-200 transition-all group"
                        >
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
                                    <Users size={20} />
                                </div>
                                <div className="text-left">
                                    <p className="font-medium text-gray-900">{household.name}</p>
                                    <p className="text-xs text-gray-500">{household.role}</p>
                                </div>
                            </div>
                            <ArrowRight size={20} className="text-gray-400 group-hover:text-indigo-600" />
                        </button>
                    ))}

                    {households.length === 0 && !isCreating && (
                        <div className="text-center py-4 text-gray-500">
                            You are not part of any groups yet.
                        </div>
                    )}

                    {!isCreating ? (
                        <button
                            onClick={() => setIsCreating(true)}
                            className="w-full flex items-center justify-center gap-2 p-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-indigo-500 hover:text-indigo-600 transition-all"
                        >
                            <Plus size={20} />
                            Create New Group
                        </button>
                    ) : (
                        <form onSubmit={handleCreate} className="mt-4 space-y-4">
                            <div>
                                <label htmlFor="groupName" className="block text-sm font-medium text-gray-700">
                                    Group Name
                                </label>
                                <input
                                    type="text"
                                    id="groupName"
                                    value={newGroupName}
                                    onChange={(e) => setNewGroupName(e.target.value)}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                    placeholder="e.g. Our Apartment"
                                    required
                                />
                            </div>
                            {error && <p className="text-red-600 text-sm">{error}</p>}
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setIsCreating(false)}
                                    className="flex-1 py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
                                >
                                    Create
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}

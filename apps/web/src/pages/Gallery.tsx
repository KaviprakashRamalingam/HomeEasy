import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Image as ImageIcon, Upload } from 'lucide-react';

interface Album {
    id: string;
    name: string;
    description?: string;
    photos: { fileUrl: string }[];
}

export default function Gallery() {
    const [albums, setAlbums] = useState<Album[]>([]);
    const [isAlbumModalOpen, setIsAlbumModalOpen] = useState(false);
    const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
    const [_selectedAlbumId, _setSelectedAlbumId] = useState('');

    const [albumForm, setAlbumForm] = useState({ name: '', description: '' });
    const [photoForm, setPhotoForm] = useState({ albumId: '', fileUrl: '', caption: '' });

    useEffect(() => {
        fetchAlbums();
    }, []);

    const fetchAlbums = async () => {
        try {
            const response = await axios.get('http://localhost:3001/api/gallery/albums');
            setAlbums(response.data);
        } catch (error) {
            console.error('Error fetching albums:', error);
        }
    };

    const handleCreateAlbum = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:3001/api/gallery/albums', albumForm);
            setIsAlbumModalOpen(false);
            setAlbumForm({ name: '', description: '' });
            fetchAlbums();
        } catch (error) {
            console.error('Error creating album:', error);
        }
    };

    const handleUploadPhoto = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:3001/api/gallery/photos', photoForm);
            setIsPhotoModalOpen(false);
            setPhotoForm({ albumId: '', fileUrl: '', caption: '' });
            fetchAlbums(); // Refresh to show new preview
        } catch (error) {
            console.error('Error uploading photo:', error);
        }
    };

    const openUploadModal = (albumId: string) => {
        setPhotoForm({ ...photoForm, albumId });
        setIsPhotoModalOpen(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900">Photo Gallery</h1>
                <button
                    onClick={() => setIsAlbumModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                    <Plus size={20} />
                    Create Album
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {albums.map((album) => (
                    <div key={album.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden group">
                        <div className="h-48 bg-gray-100 relative">
                            {album.photos.length > 0 ? (
                                <img
                                    src={album.photos[0].fileUrl}
                                    alt={album.name}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-400">
                                    <ImageIcon size={48} />
                                </div>
                            )}
                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                                <button
                                    onClick={() => openUploadModal(album.id)}
                                    className="bg-white text-gray-900 px-4 py-2 rounded-lg font-medium flex items-center gap-2"
                                >
                                    <Upload size={16} /> Upload Photo
                                </button>
                            </div>
                        </div>
                        <div className="p-4">
                            <h3 className="font-bold text-lg text-gray-900">{album.name}</h3>
                            <p className="text-sm text-gray-500">{album.description || 'No description'}</p>
                        </div>
                    </div>
                ))}
                {albums.length === 0 && (
                    <div className="col-span-full text-center py-12 bg-white rounded-xl border border-gray-100 text-gray-500">
                        No albums created yet.
                    </div>
                )}
            </div>

            {/* Create Album Modal */}
            {isAlbumModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4">Create New Album</h2>
                        <form onSubmit={handleCreateAlbum} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Album Name</label>
                                <input
                                    type="text"
                                    required
                                    value={albumForm.name}
                                    onChange={(e) => setAlbumForm({ ...albumForm, name: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Description</label>
                                <textarea
                                    value={albumForm.description}
                                    onChange={(e) => setAlbumForm({ ...albumForm, description: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                    rows={3}
                                />
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setIsAlbumModalOpen(false)}
                                    className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                                >
                                    Create Album
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Upload Photo Modal */}
            {isPhotoModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4">Upload Photo</h2>
                        <form onSubmit={handleUploadPhoto} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Photo URL</label>
                                <input
                                    type="url"
                                    required
                                    value={photoForm.fileUrl}
                                    onChange={(e) => setPhotoForm({ ...photoForm, fileUrl: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                    placeholder="https://..."
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Caption</label>
                                <input
                                    type="text"
                                    value={photoForm.caption}
                                    onChange={(e) => setPhotoForm({ ...photoForm, caption: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                />
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setIsPhotoModalOpen(false)}
                                    className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                                >
                                    Upload
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

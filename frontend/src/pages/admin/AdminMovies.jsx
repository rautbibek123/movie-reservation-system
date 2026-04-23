import React, { useEffect, useState } from 'react';
import { adminService } from '../../services';

const AdminMovies = () => {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [editingMovie, setEditingMovie] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        genre: '',
        duration: '',
        rating: '',
        releaseDate: '',
        posterUrl: ''
    });

    const fetchMovies = async () => {
        setLoading(true);
        try {
            const data = await (adminService.getAllMovies ? adminService.getAllMovies() : adminService.getMovies());
            setMovies(data.movies || []);
        } catch (err) {
            setError('Failed to load movies');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMovies();
    }, []);

    const openModal = (movie = null) => {
        setEditingMovie(movie);
        if (movie) {
            setFormData({
                title: movie.title || '',
                description: movie.description || '',
                genre: movie.genre || '',
                duration: movie.duration || '',
                rating: movie.rating || '',
                releaseDate: movie.releaseDate ? movie.releaseDate.split('T')[0] : '',
                posterUrl: movie.posterUrl || ''
            });
        } else {
            setFormData({
                title: '',
                description: '',
                genre: '',
                duration: '',
                rating: '',
                releaseDate: '',
                posterUrl: ''
            });
        }
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingMovie(null);
    };

    const handleChange = e => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        try {
            if (editingMovie) {
                await adminService.updateMovie(editingMovie._id, formData);
            } else {
                await adminService.createMovie(formData);
            }
            await fetchMovies();
            closeModal();
        } catch (err) {
            setError('Failed to save movie');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async id => {
        if (!window.confirm('Delete this movie?')) return;
        setLoading(true);
        try {
            await adminService.deleteMovie(id);
            await fetchMovies();
        } catch (err) {
            setError('Failed to delete movie');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-4">Admin - Movies Management</h1>
            {error && <p className="text-red-500 mb-2">{error}</p>}
            <button className="btn-primary mb-4" onClick={() => openModal()}>Add New Movie</button>
            {loading ? (
                <p>Loading...</p>
            ) : (
                <table className="admin-table w-full text-left">
                    <thead className="bg-gray-800">
                        <tr>
                            <th className="p-2">Title</th>
                            <th className="p-2">Genre</th>
                            <th className="p-2">Release</th>
                            <th className="p-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {movies.map(movie => (
                            <tr key={movie._id} className="border-b border-gray-700">
                                <td className="p-2">{movie.title}</td>
                                <td className="p-2">{movie.genre}</td>
                                <td className="p-2">{movie.releaseDate?.split('T')[0]}</td>
                                <td className="p-2 space-x-2">
                                    <button className="btn-secondary" onClick={() => openModal(movie)}>Edit</button>
                                    <button className="btn-danger" onClick={() => handleDelete(movie._id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
            {showModal && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50 p-4">
                    <div className="bg-gray-900 rounded-lg w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl border border-gray-700">
                        <div className="p-6 border-b border-gray-700">
                            <h2 className="text-xl font-semibold">{editingMovie ? 'Edit Movie' : 'Add New Movie'}</h2>
                        </div>

                        <div className="p-6 overflow-y-auto flex-1">
                            <form id="movieForm" onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Title</label>
                                        <input name="title" placeholder="Movie Title" value={formData.title} onChange={handleChange} className="input-field w-full" required />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Genre</label>
                                        <input name="genre" placeholder="Action, Drama, etc." value={formData.genre} onChange={handleChange} className="input-field w-full" required />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Release Date</label>
                                        <input name="releaseDate" type="date" value={formData.releaseDate} onChange={handleChange} className="input-field w-full" required />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Duration (min)</label>
                                        <input name="duration" type="number" placeholder="120" value={formData.duration} onChange={handleChange} className="input-field w-full" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Rating</label>
                                        <input name="rating" placeholder="PG-13" value={formData.rating} onChange={handleChange} className="input-field w-full" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm text-gray-400">Description</label>
                                    <textarea name="description" placeholder="Movie synopsis..." value={formData.description} onChange={handleChange} className="input-field w-full" rows={4} />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm text-gray-400">Poster URL</label>
                                    <input name="posterUrl" placeholder="https://example.com/poster.jpg" value={formData.posterUrl} onChange={handleChange} className="input-field w-full" />
                                </div>
                            </form>
                        </div>

                        <div className="p-6 border-t border-gray-700 bg-gray-900 flex justify-end space-x-3 rounded-b-lg">
                            <button type="button" className="btn-secondary" onClick={closeModal}>Cancel</button>
                            <button type="submit" form="movieForm" className="btn-primary px-6">{editingMovie ? 'Update Movie' : 'Create Movie'}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminMovies;

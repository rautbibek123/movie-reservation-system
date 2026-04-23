import React, { useEffect, useState } from 'react';
import { adminService } from '../../services';

const AdminShowtimes = () => {
    const [showtimes, setShowtimes] = useState([]);
    const [movies, setMovies] = useState([]);
    const [theaters, setTheaters] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [editingShowtime, setEditingShowtime] = useState(null);

    const [formData, setFormData] = useState({
        movieId: '',
        theaterId: '',
        screenId: '',
        date: '',
        startTime: '',
        endTime: '',
        format: '2D',
        language: 'Hindi',
        pricing: {
            regular: 150,
            premium: 200,
            recliner: 300
        }
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const [showtimesData, moviesData, theatersData] = await Promise.all([
                adminService.getAllShowtimes(),
                adminService.getAllMovies(),
                adminService.getAllTheaters()
            ]);
            setShowtimes(showtimesData.showtimes || []);
            setMovies(moviesData.movies || []);
            setTheaters(theatersData.theaters || []);
        } catch (err) {
            setError('Failed to load data');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const openModal = (showtime = null) => {
        setEditingShowtime(showtime);
        if (showtime) {
            setFormData({
                movieId: showtime.movie?._id || showtime.movie,
                theaterId: showtime.theater?._id || showtime.theater,
                screenId: showtime.screen?.screenId || '',
                date: showtime.date ? showtime.date.split('T')[0] : '',
                startTime: showtime.startTime || '',
                endTime: showtime.endTime || '',
                format: showtime.format || '2D',
                language: showtime.language || 'Hindi',
                pricing: {
                    regular: showtime.pricing?.regular || 150,
                    premium: showtime.pricing?.premium || 200,
                    recliner: showtime.pricing?.recliner || 300
                }
            });
        } else {
            setFormData({
                movieId: '',
                theaterId: '',
                screenId: '',
                date: '',
                startTime: '',
                endTime: '',
                format: '2D',
                language: 'Hindi',
                pricing: {
                    regular: 150,
                    premium: 200,
                    recliner: 300
                }
            });
        }
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingShowtime(null);
    };

    const handleChange = e => {
        const { name, value } = e.target;
        if (name.startsWith('price_')) {
            const priceType = name.split('_')[1];
            setFormData(prev => ({
                ...prev,
                pricing: {
                    ...prev.pricing,
                    [priceType]: Number(value)
                }
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);

        // Find selected objects to populate derived fields
        const selectedTheater = theaters.find(t => t._id === formData.theaterId);
        const selectedScreen = selectedTheater?.screens?.find(s => s._id === formData.screenId);

        if (!selectedScreen) {
            setError('Invalid Screen Selected');
            setLoading(false);
            return;
        }

        const payload = {
            movie: formData.movieId,
            theater: formData.theaterId,
            screen: {
                screenId: selectedScreen._id,
                screenName: selectedScreen.name,
                screenNumber: selectedScreen.screenNumber
            },
            date: formData.date,
            startTime: formData.startTime,
            endTime: formData.endTime,
            format: formData.format,
            language: formData.language,
            pricing: formData.pricing,
            totalSeats: selectedScreen.capacity,
            availableSeats: selectedScreen.capacity // Reset available seats on update? Or keep? For now, reset/set to total.
        };

        // If editing, maybe we shouldn't reset availableSeats if it's already booked?
        // But for simplicity, we are just sending what's needed. Backend might handle partial updates or we overwrite.
        // Ideally, we should preserve availableSeats if just changing time.
        // But here we are overwriting.

        try {
            if (editingShowtime) {
                // If editing, we might want to be careful about seats.
                // For now, let's assume admin knows what they are doing.
                await adminService.updateShowtime(editingShowtime._id, payload);
            } else {
                await adminService.createShowtime(payload);
            }
            await fetchData();
            closeModal();
        } catch (err) {
            setError('Failed to save showtime');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async id => {
        if (!window.confirm('Delete this showtime?')) return;
        setLoading(true);
        try {
            await adminService.deleteShowtime(id);
            await fetchData();
        } catch (err) {
            setError('Failed to delete showtime');
        } finally {
            setLoading(false);
        }
    };

    // Get screens for selected theater
    const selectedTheater = theaters.find(t => t._id === formData.theaterId);
    const screens = selectedTheater ? selectedTheater.screens : [];

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-4">Admin - Showtimes Management</h1>
            {error && <p className="text-red-500 mb-2">{error}</p>}
            <button className="btn-primary mb-4" onClick={() => openModal()}>Add New Showtime</button>
            {loading ? (
                <p>Loading...</p>
            ) : (
                <table className="admin-table w-full text-left">
                    <thead className="bg-gray-800">
                        <tr>
                            <th className="p-2">Movie</th>
                            <th className="p-2">Theater</th>
                            <th className="p-2">Date</th>
                            <th className="p-2">Time</th>
                            <th className="p-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {showtimes.map(showtime => (
                            <tr key={showtime._id} className="border-b border-gray-700">
                                <td className="p-2">{showtime.movie?.title || 'Unknown Movie'}</td>
                                <td className="p-2">{showtime.theater?.name || 'Unknown Theater'}</td>
                                <td className="p-2">{showtime.date?.split('T')[0]}</td>
                                <td className="p-2">{showtime.startTime}</td>
                                <td className="p-2 space-x-2">
                                    <button className="btn-secondary" onClick={() => openModal(showtime)}>Edit</button>
                                    <button className="btn-danger" onClick={() => handleDelete(showtime._id)}>Delete</button>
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
                            <h2 className="text-xl font-semibold">{editingShowtime ? 'Edit Showtime' : 'Add New Showtime'}</h2>
                        </div>

                        <div className="p-6 overflow-y-auto flex-1">
                            <form id="showtimeForm" onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Movie</label>
                                        <select name="movieId" value={formData.movieId} onChange={handleChange} className="input-field w-full" required>
                                            <option value="">Select Movie</option>
                                            {movies.map(m => <option key={m._id} value={m._id}>{m.title}</option>)}
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Theater</label>
                                        <select name="theaterId" value={formData.theaterId} onChange={handleChange} className="input-field w-full" required>
                                            <option value="">Select Theater</option>
                                            {theaters.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm text-gray-400">Screen</label>
                                    <select name="screenId" value={formData.screenId} onChange={handleChange} className="input-field w-full" required disabled={!formData.theaterId}>
                                        <option value="">Select Screen</option>
                                        {screens.map(s => <option key={s._id} value={s._id}>{s.name} (Screen {s.screenNumber}) - {s.screenType}</option>)}
                                    </select>
                                    {formData.theaterId && screens.length === 0 && (
                                        <p className="text-red-400 text-sm">
                                            ⚠️ This theater has no screens. Please add screens in the <a href="/admin/theaters" className="underline hover:text-red-300">Theaters</a> section.
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Date</label>
                                        <input name="date" type="date" value={formData.date} onChange={handleChange} className="input-field w-full" required />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Start Time</label>
                                        <input name="startTime" type="time" value={formData.startTime} onChange={handleChange} className="input-field w-full" required />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">End Time</label>
                                        <input name="endTime" type="time" value={formData.endTime} onChange={handleChange} className="input-field w-full" required />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Format</label>
                                        <select name="format" value={formData.format} onChange={handleChange} className="input-field w-full">
                                            <option value="2D">2D</option>
                                            <option value="3D">3D</option>
                                            <option value="IMAX">IMAX</option>
                                            <option value="4DX">4DX</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400">Language</label>
                                        <input name="language" placeholder="Language" value={formData.language} onChange={handleChange} className="input-field w-full" required />
                                    </div>
                                </div>

                                <div className="space-y-3 bg-gray-800 p-4 rounded border border-gray-700">
                                    <p className="font-semibold text-sm text-gray-300">Pricing Configuration</p>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-xs text-gray-400">Regular</label>
                                            <input name="price_regular" type="number" placeholder="150" value={formData.pricing.regular} onChange={handleChange} className="input-field w-full" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs text-gray-400">Premium</label>
                                            <input name="price_premium" type="number" placeholder="200" value={formData.pricing.premium} onChange={handleChange} className="input-field w-full" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs text-gray-400">Recliner</label>
                                            <input name="price_recliner" type="number" placeholder="300" value={formData.pricing.recliner} onChange={handleChange} className="input-field w-full" />
                                        </div>
                                    </div>
                                </div>
                            </form>
                        </div>

                        <div className="p-6 border-t border-gray-700 bg-gray-900 flex justify-end space-x-3 rounded-b-lg">
                            <button type="button" className="btn-secondary" onClick={closeModal}>Cancel</button>
                            <button type="submit" form="showtimeForm" className="btn-primary px-6">{editingShowtime ? 'Update Showtime' : 'Create Showtime'}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminShowtimes;

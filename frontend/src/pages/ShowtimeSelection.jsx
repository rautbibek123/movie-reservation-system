import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { showtimeService } from '../services';
import BackButton from '../components/common/BackButton';

import { useDispatch } from 'react-redux';
import { setShowtime, setTheater, setMovie } from '../store/bookingSlice';

const ShowtimeSelection = () => {
    const { movieId } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    // All hooks must be called before any conditional returns
    const [selectedDate, setSelectedDate] = useState(null);
    const [selectedTheater, setSelectedTheater] = useState('All Theaters');

    const { data: showtimes, isLoading, error } = useQuery({
        queryKey: ['showtimes', movieId],
        queryFn: () => showtimeService.getShowtimes({ movie: movieId })
    });

    // Extract unique dates and theaters
    const dates = React.useMemo(() => {
        if (!showtimes?.showtimes) return [];
        return [...new Set(showtimes.showtimes.map(st => new Date(st.date).toDateString()))]
            .sort((a, b) => new Date(a) - new Date(b));
    }, [showtimes]);

    const theaters = React.useMemo(() => {
        if (!showtimes?.showtimes) return ['All Theaters'];
        return ['All Theaters', ...new Set(showtimes.showtimes.map(st => st.theater.name))];
    }, [showtimes]);

    // Set default date when data loads
    React.useEffect(() => {
        if (!selectedDate && dates.length > 0) {
            setSelectedDate(dates[0]);
        }
    }, [dates, selectedDate]);

    // Filter showtimes
    const filteredShowtimes = React.useMemo(() => {
        return showtimes?.showtimes?.filter(st => {
            const dateMatch = !selectedDate || new Date(st.date).toDateString() === selectedDate;
            const theaterMatch = selectedTheater === 'All Theaters' || st.theater.name === selectedTheater;
            return dateMatch && theaterMatch;
        });
    }, [showtimes, selectedDate, selectedTheater]);

    // Group by theater for display
    const grouped = React.useMemo(() => {
        const groups = {};
        filteredShowtimes?.forEach((st) => {
            if (!groups[st.theater.name]) groups[st.theater.name] = [];
            groups[st.theater.name].push(st);
        });
        return groups;
    }, [filteredShowtimes]);

    const formatTime = (timeString) => {
        const [hours, minutes] = timeString.split(':');
        const time = new Date();
        time.setHours(hours);
        time.setMinutes(minutes);
        return time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const formatDateDisplay = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
    };

    // NOW we can do conditional returns AFTER all hooks
    if (isLoading) return <div className="text-center py-12">Loading showtimes...</div>;
    if (error) return <div className="text-center py-12 text-red-500">Failed to load showtimes.</div>;

    return (
        <div className="container mx-auto px-4 py-12">
            <BackButton />
            <h1 className="text-4xl font-bold gradient-text mb-8">Select Showtime</h1>

            {/* Date Filter */}
            {dates.length > 0 && (
                <div className="flex overflow-x-auto gap-4 mb-8 pb-2 scrollbar-hide">
                    {dates.map((date) => (
                        <button
                            key={date}
                            onClick={() => setSelectedDate(date)}
                            className={`px-6 py-3 rounded-full whitespace-nowrap transition-all ${selectedDate === date
                                    ? 'bg-red-600 text-white shadow-lg scale-105'
                                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                                }`}
                        >
                            {formatDateDisplay(date)}
                        </button>
                    ))}
                </div>
            )}

            {/* Theater Filter */}
            {theaters.length > 1 && (
                <div className="mb-8">
                    <select
                        value={selectedTheater}
                        onChange={(e) => setSelectedTheater(e.target.value)}
                        className="bg-gray-800 text-white px-4 py-2 rounded-lg border border-gray-700 focus:outline-none focus:border-red-500"
                    >
                        {theaters.map(t => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                    </select>
                </div>
            )}

            {/* Showtimes */}
            {Object.entries(grouped).map(([theaterName, times]) => (
                <div key={theaterName} className="mb-8 bg-gray-900/50 p-6 rounded-xl border border-white/5">
                    <h2 className="text-xl font-semibold mb-4 text-red-400">{theaterName}</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                        {times.map((st) => (
                            <button
                                key={st._id}
                                className="btn-primary py-2 text-sm"
                                onClick={() => {
                                    dispatch(setShowtime(st));
                                    dispatch(setTheater(st.theater));
                                    if (st.movie) dispatch(setMovie(st.movie));
                                    navigate(`/seats/${st._id}`);
                                }}
                            >
                                {formatTime(st.startTime)}
                            </button>
                        ))}
                    </div>
                </div>
            ))}

            {(!showtimes?.showtimes || showtimes.showtimes.length === 0) ? (
                <div className="text-center py-12">
                    <p className="text-xl text-gray-400 mb-4">No showtimes found for this movie.</p>
                    <p className="text-gray-500">Please go back and select another movie.</p>
                </div>
            ) : filteredShowtimes?.length === 0 && (
                <div className="text-center text-gray-500 py-12">
                    No showtimes available for the selected date and theater.
                </div>
            )}
        </div>
    );
};

export default ShowtimeSelection;

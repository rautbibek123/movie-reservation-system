import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Star, Clock, Calendar, Globe, Film as FilmIcon, Users, ArrowRight } from 'lucide-react';
import { movieService } from '../services';
import { format } from 'date-fns';

const MovieDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const { data: movie, isLoading } = useQuery({
        queryKey: ['movie', id],
        queryFn: () => movieService.getMovieById(id)
    });

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="spinner" />
            </div>
        );
    }

    if (!movie) {
        return (
            <div className="container mx-auto px-4 py-20 text-center">
                <h1 className="text-4xl font-bold mb-4">Movie Not Found</h1>
                <button onClick={() => navigate('/movies')} className="btn-primary">
                    Back to Movies
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen">
            {/* Hero Section with Backdrop */}
            <div className="relative h-[500px] overflow-hidden">
                <div className="absolute inset-0">
                    <img
                        src={movie.posterUrl}
                        alt={movie.title}
                        className="w-full h-full object-cover blur-2xl scale-110 opacity-30"
                    />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/50" />

                <div className="container mx-auto px-4 h-full relative z-10">
                    <div className="flex flex-col md:flex-row items-center md:items-end h-full pb-8 gap-8">
                        {/* Poster */}
                        <div className="w-64 flex-shrink-0">
                            <img
                                src={movie.posterUrl}
                                alt={movie.title}
                                className="w-full rounded-xl shadow-2xl hover-lift"
                            />
                        </div>

                        {/* Movie Info */}
                        <div className="flex-1 text-center md:text-left">
                            <h1 className="text-5xl font-bold mb-4 gradient-text">{movie.title}</h1>

                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-4 text-gray-300">
                                <div className="flex items-center space-x-2">
                                    <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                                    <span className="text-xl font-semibold">{movie.rating}/10</span>
                                </div>
                                <span>•</span>
                                <div className="flex items-center space-x-2">
                                    <Clock className="w-5 h-5" />
                                    <span>{movie.duration} minutes</span>
                                </div>
                                <span>•</span>
                                <div className="flex items-center space-x-2">
                                    <Calendar className="w-5 h-5" />
                                    <span>{format(new Date(movie.releaseDate), 'MMM dd, yyyy')}</span>
                                </div>
                                <span>•</span>
                                <span className="badge badge-gold">{movie.certification}</span>
                            </div>

                            <div className="flex flex-wrap gap-2 mb-6 justify-center md:justify-start">
                                {movie.genre.map((g) => (
                                    <span key={g} className="badge badge-premium">
                                        {g}
                                    </span>
                                ))}
                            </div>

                            <button
                                onClick={() => navigate(`/showtimes/${movie._id}`)}
                                className="btn-primary inline-flex items-center space-x-2"
                            >
                                <span>Book Tickets</span>
                                <ArrowRight className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Details Section */}
            <div className="container mx-auto px-4 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Description */}
                        <div className="card">
                            <h2 className="text-2xl font-bold mb-4 gradient-text">Synopsis</h2>
                            <p className="text-gray-300 leading-relaxed">{movie.description}</p>
                        </div>

                        {/* Trailer */}
                        {movie.trailerUrl && (
                            <div className="card">
                                <h2 className="text-2xl font-bold mb-4 gradient-text">Trailer</h2>
                                <div className="aspect-video rounded-lg overflow-hidden bg-black relative group">
                                    <iframe
                                        src={(() => {
                                            try {
                                                let videoId = '';
                                                const url = movie.trailerUrl;
                                                if (url.includes('youtu.be/')) {
                                                    videoId = url.split('youtu.be/')[1]?.split('?')[0];
                                                } else if (url.includes('watch?v=')) {
                                                    videoId = url.split('watch?v=')[1]?.split('&')[0];
                                                } else if (url.includes('embed/')) {
                                                    videoId = url.split('embed/')[1]?.split('?')[0];
                                                }

                                                if (!videoId) return '';

                                                return `https://www.youtube.com/embed/${videoId}?autoplay=0&modestbranding=1&rel=0&showinfo=0&controls=1&iv_load_policy=3&fs=1&disablekb=1`;
                                            } catch (e) {
                                                return '';
                                            }
                                        })()}
                                        className="w-full h-full"
                                        allowFullScreen
                                        title={`${movie.title} Trailer`}
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Cast */}
                        {movie.cast && movie.cast.length > 0 && (
                            <div className="card">
                                <h2 className="text-2xl font-bold mb-4 gradient-text flex items-center space-x-2">
                                    <Users className="w-6 h-6" />
                                    <span>Cast</span>
                                </h2>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {movie.cast.map((actor, index) => (
                                        <div key={index} className="text-center">
                                            <div className="w-20 h-20 mx-auto mb-2 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center">
                                                <Users className="w-10 h-10 text-black" />
                                            </div>
                                            <p className="font-semibold text-white">{actor.name}</p>
                                            <p className="text-sm text-gray-400">{actor.role}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Movie Info */}
                        <div className="card">
                            <h3 className="text-xl font-bold mb-4 gradient-text">Movie Info</h3>
                            <div className="space-y-3">
                                <div>
                                    <div className="flex items-center space-x-2 text-gray-400 mb-1">
                                        <Globe className="w-4 h-4" />
                                        <span className="text-sm">Languages</span>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {movie.language.map((lang) => (
                                            <span key={lang} className="badge badge-silver text-xs">
                                                {lang}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <div className="flex items-center space-x-2 text-gray-400 mb-1">
                                        <FilmIcon className="w-4 h-4" />
                                        <span className="text-sm">Formats</span>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {movie.format.map((fmt) => (
                                            <span key={fmt} className="badge badge-gold text-xs">
                                                {fmt}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <div className="text-gray-400 text-sm mb-1">Status</div>
                                    <span className={`badge ${movie.status === 'nowShowing' ? 'badge-gold' : 'badge-silver'}`}>
                                        {movie.status === 'nowShowing' ? 'Now Showing' : 'Coming Soon'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Crew */}
                        {movie.crew && movie.crew.length > 0 && (
                            <div className="card">
                                <h3 className="text-xl font-bold mb-4 gradient-text">Crew</h3>
                                <div className="space-y-2">
                                    {movie.crew.map((member, index) => (
                                        <div key={index}>
                                            <p className="text-sm text-gray-400">{member.role}</p>
                                            <p className="font-semibold text-white">{member.name}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Book Now CTA */}
                        <div className="card bg-gradient-to-br from-yellow-400/10 to-yellow-600/10 border-yellow-400/30 text-center">
                            <h3 className="text-xl font-bold mb-3 gradient-text">Ready to Watch?</h3>
                            <p className="text-gray-300 mb-4 text-sm">
                                Book your tickets now and enjoy the best cinema experience
                            </p>
                            <button
                                onClick={() => navigate(`/showtimes/${movie._id}`)}
                                className="btn-primary w-full"
                            >
                                Select Showtime
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MovieDetails;

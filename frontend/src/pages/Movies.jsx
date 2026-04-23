import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Star, Clock, Filter } from 'lucide-react';
import { movieService } from '../services';

const Movies = () => {
    const [filters, setFilters] = useState({
        genre: '',
        language: '',
        format: '',
        status: 'nowShowing'
    });

    const { data, isLoading } = useQuery({
        queryKey: ['movies', filters],
        queryFn: () => movieService.getMovies(filters)
    });

    const genres = ['Action', 'Comedy', 'Drama', 'Horror', 'Romance', 'Sci-Fi', 'Thriller', 'Animation', 'Crime'];
    const languages = ['English', 'Hindi', 'Tamil', 'Telugu'];
    const formats = ['2D', '3D', 'IMAX', '4DX'];

    return (
        <div className="container mx-auto px-4 py-12">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-4xl font-bold gradient-text mb-2">
                    {filters.status === 'nowShowing' ? 'Now Showing' : 'Coming Soon'}
                </h1>
                <p className="text-gray-400">Discover your next favorite movie</p>
            </div>

            {/* Filters */}
            <div className="card mb-8">
                <div className="flex items-center space-x-2 mb-4">
                    <Filter className="w-5 h-5 text-yellow-400" />
                    <h2 className="text-xl font-semibold">Filters</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Status Filter */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
                        <select
                            className="input-field"
                            value={filters.status}
                            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                        >
                            <option value="nowShowing">Now Showing</option>
                            <option value="comingSoon">Coming Soon</option>
                        </select>
                    </div>

                    {/* Genre Filter */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Genre</label>
                        <select
                            className="input-field"
                            value={filters.genre}
                            onChange={(e) => setFilters({ ...filters, genre: e.target.value })}
                        >
                            <option value="">All Genres</option>
                            {genres.map((genre) => (
                                <option key={genre} value={genre}>{genre}</option>
                            ))}
                        </select>
                    </div>

                    {/* Language Filter */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Language</label>
                        <select
                            className="input-field"
                            value={filters.language}
                            onChange={(e) => setFilters({ ...filters, language: e.target.value })}
                        >
                            <option value="">All Languages</option>
                            {languages.map((lang) => (
                                <option key={lang} value={lang}>{lang}</option>
                            ))}
                        </select>
                    </div>

                    {/* Format Filter */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Format</label>
                        <select
                            className="input-field"
                            value={filters.format}
                            onChange={(e) => setFilters({ ...filters, format: e.target.value })}
                        >
                            <option value="">All Formats</option>
                            {formats.map((format) => (
                                <option key={format} value={format}>{format}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Movies Grid */}
            {isLoading ? (
                <div className="flex justify-center py-20">
                    <div className="spinner" />
                </div>
            ) : data?.movies?.length === 0 ? (
                <div className="card text-center py-20">
                    <p className="text-gray-400 text-lg">No movies found matching your filters</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {data?.movies?.map((movie) => (
                        <Link
                            key={movie._id}
                            to={`/movies/${movie._id}`}
                            className="movie-card group"
                        >
                            <div className="relative aspect-[2/3] rounded-xl overflow-hidden mb-3">
                                <img
                                    src={movie.posterUrl}
                                    alt={movie.title}
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80&w=800';
                                    }}
                                    className="w-full h-full object-cover"
                                />

                                {/* Overlay on hover */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                                    <div className="flex items-center space-x-2 text-sm text-gray-300 mb-2">
                                        <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                        <span>{movie.rating}/10</span>
                                        <span>•</span>
                                        <Clock className="w-4 h-4" />
                                        <span>{movie.duration}m</span>
                                    </div>
                                    <p className="text-sm text-gray-300 line-clamp-2">{movie.description}</p>
                                </div>

                                {/* Rating Badge */}
                                <div className="absolute top-2 right-2 bg-black/80 backdrop-blur-sm px-2 py-1 rounded-lg flex items-center space-x-1">
                                    <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                                    <span className="text-sm font-semibold">{movie.rating}</span>
                                </div>
                            </div>

                            <div>
                                <h3 className="font-semibold text-white mb-1 line-clamp-1 group-hover:text-yellow-400 transition-colors">
                                    {movie.title}
                                </h3>
                                <div className="flex flex-wrap gap-1 mb-2">
                                    {movie.genre.slice(0, 2).map((g) => (
                                        <span key={g} className="text-xs text-gray-400">
                                            {g}
                                        </span>
                                    ))}
                                </div>
                                <div className="flex flex-wrap gap-1">
                                    {movie.format.slice(0, 3).map((f) => (
                                        <span key={f} className="badge badge-silver text-xs">
                                            {f}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Movies;

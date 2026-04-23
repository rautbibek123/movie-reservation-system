import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Film, ArrowRight, Star, Clock, Calendar } from 'lucide-react';
import { movieService } from '../services';

const Home = () => {
    const { data, isLoading } = useQuery({
        queryKey: ['movies', 'nowShowing'],
        queryFn: () => movieService.getMovies({ status: 'nowShowing' })
    });

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent z-10" />
                <div className="absolute inset-0">
                    <img
                        src="https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1920&h=1080&fit=crop"
                        alt="Cinema"
                        className="w-full h-full object-cover opacity-40"
                    />
                </div>

                <div className="container mx-auto px-4 z-20 text-center">
                    <h1 className="text-6xl md:text-7xl font-bold mb-6 animate-fade-in">
                        Welcome to <span className="gradient-text">CineBook</span>
                    </h1>
                    <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-2xl mx-auto">
                        Book your favorite movies with ease. Premium seats, real-time selection, and instant confirmation.
                    </p>
                    <Link to="/movies" className="btn-primary inline-flex items-center space-x-2 text-lg">
                        <Film className="w-6 h-6" />
                        <span>Browse Movies</span>
                        <ArrowRight className="w-6 h-6" />
                    </Link>
                </div>
            </section>

            {/* Features Section */}
            <section className="container mx-auto px-4 py-16">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="card text-center hover-lift">
                        <div className="text-5xl mb-4">🎬</div>
                        <h3 className="text-2xl font-semibold mb-3 gradient-text">Latest Movies</h3>
                        <p className="text-gray-400">
                            Browse the latest blockbusters and indie films. New releases every week.
                        </p>
                    </div>

                    <div className="card text-center hover-lift">
                        <div className="text-5xl mb-4">💺</div>
                        <h3 className="text-2xl font-semibold mb-3 gradient-text">Choose Your Seats</h3>
                        <p className="text-gray-400">
                            Select your perfect seats with real-time updates. See what's available instantly.
                        </p>
                    </div>

                    <div className="card text-center hover-lift">
                        <div className="text-5xl mb-4">🎫</div>
                        <h3 className="text-2xl font-semibold mb-3 gradient-text">Digital Tickets</h3>
                        <p className="text-gray-400">
                            Get instant digital tickets with QR codes. No printing required.
                        </p>
                    </div>
                </div>
            </section>

            {/* Now Showing Section */}
            <section className="container mx-auto px-4 py-16">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-4xl font-bold gradient-text">Now Showing</h2>
                    <Link to="/movies" className="text-yellow-400 hover:text-yellow-300 flex items-center space-x-2">
                        <span>View All</span>
                        <ArrowRight className="w-5 h-5" />
                    </Link>
                </div>

                {isLoading ? (
                    <div className="flex justify-center py-12">
                        <div className="spinner" />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {data?.movies?.slice(0, 4).map((movie) => (
                            <Link
                                key={movie._id}
                                to={`/movies/${movie._id}`}
                                className="movie-card group"
                            >
                                <div className="relative aspect-[2/3] rounded-xl overflow-hidden">
                                    <img
                                        src={movie.posterUrl}
                                        alt={movie.title}
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80&w=800';
                                        }}
                                        className="w-full h-full object-cover"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                                    <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                                        <h3 className="text-xl font-bold text-white mb-2">{movie.title}</h3>
                                        <div className="flex items-center space-x-4 text-sm text-gray-300">
                                            <div className="flex items-center space-x-1">
                                                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                                <span>{movie.rating}</span>
                                            </div>
                                            <div className="flex items-center space-x-1">
                                                <Clock className="w-4 h-4" />
                                                <span>{movie.duration} min</span>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {movie.genre.slice(0, 2).map((g) => (
                                                <span key={g} className="badge badge-gold text-xs">
                                                    {g}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>

            {/* CTA Section */}
            <section className="container mx-auto px-4 py-16">
                <div className="card text-center py-12 bg-gradient-to-r from-yellow-400/10 to-yellow-600/10 border-yellow-400/30">
                    <h2 className="text-4xl font-bold mb-4 gradient-text">Ready to Book?</h2>
                    <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
                        Join thousands of movie lovers who trust CineBook for their cinema experience
                    </p>
                    <Link to="/movies" className="btn-primary inline-flex items-center space-x-2">
                        <Calendar className="w-5 h-5" />
                        <span>Book Your Tickets Now</span>
                    </Link>
                </div>
            </section>
        </div>
    );
};

export default Home;

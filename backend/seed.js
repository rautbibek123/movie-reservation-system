require('dotenv').config();
const mongoose = require('mongoose');
const Movie = require('./models/Movie');
const Theater = require('./models/Theater');
const User = require('./models/User');
const FoodItem = require('./models/FoodItem');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cinebook');
        console.log('✅ MongoDB connected');
    } catch (error) {
        console.error('❌ MongoDB connection error:', error);
        process.exit(1);
    }
};

const seedData = async () => {
    try {
        await connectDB();

        // Clear existing data
        await Movie.deleteMany({});
        await Theater.deleteMany({});
        await User.deleteMany({});
        await FoodItem.deleteMany({});

        console.log('🗑️  Cleared existing data');

        // Create admin user
        await User.create({
            name: 'Admin User',
            email: 'admin@cinebook.com',
            password: process.env.ADMIN_PASSWORD || 'admin123',
            role: 'admin',
            emailVerified: true
        });

        // Create regular user
        await User.create({
            name: 'John Doe',
            email: 'user@cinebook.com',
            password: 'user123',
            role: 'user',
            emailVerified: true
        });

        console.log('👤 Created users');

        // Create movies
        await Movie.create({
            title: 'Inception',
            description: 'A thief who steals corporate secrets through the use of dream-sharing technology.',
            duration: 148,
            releaseDate: new Date('2010-07-16'),
            posterUrl: 'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg',
            genre: ['Sci-Fi', 'Thriller', 'Action'],
            language: ['English', 'Hindi'],
            format: ['2D', '3D', 'IMAX'],
            certification: 'PG-13',
            rating: 8.8,
            status: 'nowShowing'
        });

        await Movie.create({
            title: 'The Dark Knight',
            description: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham.',
            duration: 152,
            releaseDate: new Date('2008-07-18'),
            posterUrl: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
            genre: ['Action', 'Crime', 'Drama'],
            language: ['English', 'Hindi'],
            format: ['2D', 'IMAX'],
            certification: 'PG-13',
            rating: 9.0,
            status: 'nowShowing'
        });

        console.log('🎬 Created 2 movies');

        // Create theater
        await Theater.create({
            name: 'PVR Cinemas - Phoenix Mall',
            address: {
                street: 'Phoenix Marketcity',
                city: 'Mumbai',
                state: 'Maharashtra',
                zipCode: '400013',
                country: 'India'
            },
            location: {
                type: 'Point',
                coordinates: [72.8777, 19.0760]
            },
            phone: '+91-22-12345678',
            email: 'phoenix@pvr.com',
            amenities: {
                parking: true,
                foodCourt: true,
                wheelchairAccess: true,
                reclinerSeats: true
            },
            screens: [
                {
                    name: 'Audi 1',
                    screenNumber: 1,
                    capacity: 60,
                    screenType: 'IMAX',
                    seatLayout: {
                        rows: 6,
                        columns: 10,
                        categories: [
                            { name: 'Regular', rows: ['A', 'B'], price: 200 },
                            { name: 'Premium', rows: ['C', 'D'], price: 300 },
                            { name: 'Recliner', rows: ['E', 'F'], price: 500 }
                        ]
                    }
                }
            ],
            status: 'active'
        });

        console.log('🎭 Created 1 theater');

        // Create showtimes
        const movies = await Movie.find();
        const theater = await Theater.findOne();
        const screen = theater.screens[0];

        // Create seats for the showtime
        const createSeats = async (showtimeId, price) => {
            const seats = [];
            const categories = screen.seatLayout.categories;

            for (const category of categories) {
                for (const row of category.rows) {
                    for (let num = 1; num <= screen.seatLayout.columns; num++) {
                        seats.push({
                            showtime: showtimeId,
                            row,
                            number: num,
                            category: category.name.toLowerCase(),
                            price: price[category.name.toLowerCase()] || category.price,
                            status: 'available'
                        });
                    }
                }
            }
            await require('./models/Seat').insertMany(seats);
        };

        // Create showtimes for today and tomorrow
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const Showtime = require('./models/Showtime');

        const calculateEndTime = (startTime, duration) => {
            const [hours, minutes] = startTime.split(':').map(Number);
            const date = new Date();
            date.setHours(hours, minutes + duration + 20, 0); // Add duration + 20 mins cleaning
            return date.toTimeString().slice(0, 5);
        };

        for (const movie of movies) {
            // Morning show
            const startTime1 = '10:00';
            const showtime1 = await Showtime.create({
                movie: movie._id,
                theater: theater._id,
                screen: {
                    screenId: screen._id,
                    screenName: screen.name,
                    screenNumber: screen.screenNumber
                },
                date: today,
                startTime: startTime1,
                endTime: calculateEndTime(startTime1, movie.duration),
                format: '2D',
                language: 'English',
                totalSeats: screen.capacity,
                availableSeats: screen.capacity,
                pricing: {
                    regular: 200,
                    premium: 300,
                    recliner: 500
                },
                status: 'active'
            });
            await createSeats(showtime1._id, showtime1.pricing);

            // Evening show
            const startTime2 = '19:00';
            const showtime2 = await Showtime.create({
                movie: movie._id,
                theater: theater._id,
                screen: {
                    screenId: screen._id,
                    screenName: screen.name,
                    screenNumber: screen.screenNumber
                },
                date: today,
                startTime: startTime2,
                endTime: calculateEndTime(startTime2, movie.duration),
                format: 'IMAX',
                language: 'English',
                totalSeats: screen.capacity,
                availableSeats: screen.capacity,
                pricing: {
                    regular: 300,
                    premium: 450,
                    recliner: 700
                },
                status: 'active'
            });
            await createSeats(showtime2._id, showtime2.pricing);

            // Mark some random seats as booked for demonstration
            const randomSeatsToBook = await require('./models/Seat').find({ showtime: showtime2._id }).limit(8);
            const seatIdsToBook = randomSeatsToBook.map(s => s._id);
            await require('./models/Seat').updateMany(
                { _id: { $in: seatIdsToBook } },
                { $set: { status: 'booked' } }
            );
        }

        console.log('📅 Created showtimes');

        // Create food items
        await FoodItem.create({
            name: 'Classic Popcorn (Medium)',
            description: 'Freshly popped buttery popcorn',
            category: 'popcorn',
            price: 150,
            isCombo: false,
            imageUrl: 'https://via.placeholder.com/200x200?text=Popcorn',
            isAvailable: true,
            dietary: { vegetarian: true, vegan: false, glutenFree: true }
        });

        await FoodItem.create({
            name: 'Coca Cola (Regular)',
            description: 'Chilled Coca Cola',
            category: 'drinks',
            price: 100,
            isCombo: false,
            imageUrl: 'https://via.placeholder.com/200x200?text=Coke',
            isAvailable: true,
            dietary: { vegetarian: true, vegan: true, glutenFree: true }
        });

        console.log('🍿 Created 2 food items');

        console.log('\n✅ Database seeded successfully!');
        console.log('\n📝 Login Credentials:');
        console.log('Admin: admin@cinebook.com / admin123');
        console.log('User: user@cinebook.com / user123');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seed error:', error);
        process.exit(1);
    }
};

seedData();

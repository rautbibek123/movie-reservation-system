require('dotenv').config();
const mongoose = require('mongoose');
const Movie = require('./models/Movie');
const Theater = require('./models/Theater');
const User = require('./models/User');
const FoodItem = require('./models/FoodItem');
const Coupon = require('./models/Coupon');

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

        console.log('🌱 Starting enhanced seeding (preserving existing data)...\n');

        // Create users if they don't exist
        const adminExists = await User.findOne({ email: 'admin@cinebook.com' });
        if (!adminExists) {
            await User.create({
                name: 'Admin User',
                email: 'admin@cinebook.com',
                password: process.env.ADMIN_PASSWORD || 'admin123',
                role: 'admin',
                emailVerified: true
            });
            console.log('👤 Created admin user');
        }

        const userExists = await User.findOne({ email: 'user@cinebook.com' });
        if (!userExists) {
            await User.create({
                name: 'John Doe',
                email: 'user@cinebook.com',
                password: 'user123',
                role: 'user',
                emailVerified: true
            });
            console.log('👤 Created regular user');
        }

        // Add more movies
        const newMovies = [
            {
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
            },
            {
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
            },
            {
                title: 'Interstellar',
                description: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.',
                duration: 169,
                releaseDate: new Date('2014-11-07'),
                posterUrl: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
                genre: ['Sci-Fi', 'Drama', 'Adventure'],
                language: ['English', 'Hindi'],
                format: ['2D', '3D', 'IMAX'],
                certification: 'PG-13',
                rating: 8.6,
                status: 'nowShowing'
            },
            {
                title: 'Avengers: Endgame',
                description: 'After the devastating events of Infinity War, the Avengers assemble once more to reverse Thanos\' actions.',
                duration: 181,
                releaseDate: new Date('2019-04-26'),
                posterUrl: 'https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg',
                genre: ['Action', 'Adventure', 'Sci-Fi'],
                language: ['English', 'Hindi', 'Tamil'],
                format: ['2D', '3D', 'IMAX'],
                certification: 'PG-13',
                rating: 8.4,
                status: 'nowShowing'
            },
            {
                title: 'The Shawshank Redemption',
                description: 'Two imprisoned men bond over a number of years, finding solace and eventual redemption.',
                duration: 142,
                releaseDate: new Date('1994-09-23'),
                posterUrl: 'https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg',
                genre: ['Drama'],
                language: ['English', 'Hindi'],
                format: ['2D'],
                certification: 'R',
                rating: 9.3,
                status: 'nowShowing'
            },
            {
                title: 'Pulp Fiction',
                description: 'The lives of two mob hitmen, a boxer, a gangster and his wife intertwine in four tales of violence.',
                duration: 154,
                releaseDate: new Date('1994-10-14'),
                posterUrl: 'https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg',
                genre: ['Crime', 'Drama'],
                language: ['English'],
                format: ['2D'],
                certification: 'R',
                rating: 8.9,
                status: 'nowShowing'
            },
            {
                title: 'The Matrix',
                description: 'A computer hacker learns from mysterious rebels about the true nature of his reality.',
                duration: 136,
                releaseDate: new Date('1999-03-31'),
                posterUrl: 'https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg',
                genre: ['Sci-Fi', 'Action'],
                language: ['English', 'Hindi'],
                format: ['2D', '3D'],
                certification: 'R',
                rating: 8.7,
                status: 'nowShowing'
            },
            {
                title: 'Forrest Gump',
                description: 'The presidencies of Kennedy and Johnson unfold through the perspective of an Alabama man.',
                duration: 142,
                releaseDate: new Date('1994-07-06'),
                posterUrl: 'https://image.tmdb.org/t/p/w500/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg',
                genre: ['Drama', 'Romance'],
                language: ['English', 'Hindi'],
                format: ['2D'],
                certification: 'PG-13',
                rating: 8.8,
                status: 'nowShowing'
            },
            {
                title: 'Dune: Part Two',
                description: 'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators.',
                duration: 166,
                releaseDate: new Date('2024-03-01'),
                posterUrl: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
                genre: ['Sci-Fi', 'Adventure', 'Action'],
                language: ['English', 'Hindi'],
                format: ['2D', '3D', 'IMAX'],
                certification: 'PG-13',
                rating: 8.7,
                status: 'comingSoon'
            },
            {
                title: 'Oppenheimer',
                description: 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.',
                duration: 180,
                releaseDate: new Date('2023-07-21'),
                posterUrl: 'https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
                genre: ['Biography', 'Drama', 'History'],
                language: ['English', 'Hindi'],
                format: ['2D', 'IMAX'],
                certification: 'R',
                rating: 8.5,
                status: 'nowShowing'
            }
        ];

        let moviesAdded = 0;
        for (const movieData of newMovies) {
            const exists = await Movie.findOne({ title: movieData.title });
            if (!exists) {
                await Movie.create(movieData);
                moviesAdded++;
            }
        }
        console.log(`🎬 Added ${moviesAdded} new movies (${newMovies.length - moviesAdded} already existed)`);

        // Create theater if it doesn't exist
        const theaterExists = await Theater.findOne({ name: 'PVR Cinemas - Phoenix Mall' });
        if (!theaterExists) {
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
            console.log('🎭 Created theater');
        }

        // Add more food items with better images
        const newFoodItems = [
            {
                name: 'Classic Popcorn (Medium)',
                description: 'Freshly popped buttery popcorn',
                category: 'popcorn',
                price: 150,
                isCombo: false,
                imageUrl: 'https://images.unsplash.com/photo-1585647347384-2593bc35786b?w=400',
                isAvailable: true,
                dietary: { vegetarian: true, vegan: false, glutenFree: true }
            },
            {
                name: 'Caramel Popcorn (Large)',
                description: 'Sweet caramel-coated popcorn',
                category: 'popcorn',
                price: 200,
                isCombo: false,
                imageUrl: 'https://images.unsplash.com/photo-1578849278619-e73505e9610f?w=400',
                isAvailable: true,
                dietary: { vegetarian: true, vegan: false, glutenFree: true }
            },
            {
                name: 'Cheese Nachos',
                description: 'Crispy nachos with melted cheese sauce',
                category: 'snacks',
                price: 180,
                isCombo: false,
                imageUrl: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=400',
                isAvailable: true,
                dietary: { vegetarian: true, vegan: false, glutenFree: false }
            },
            {
                name: 'Hot Dog',
                description: 'Classic hot dog with mustard and ketchup',
                category: 'snacks',
                price: 120,
                isCombo: false,
                imageUrl: 'https://images.unsplash.com/photo-1612392062798-2dbaa2c2c993?w=400',
                isAvailable: true,
                dietary: { vegetarian: false, vegan: false, glutenFree: false }
            },
            {
                name: 'French Fries',
                description: 'Crispy golden french fries',
                category: 'snacks',
                price: 100,
                isCombo: false,
                imageUrl: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400',
                isAvailable: true,
                dietary: { vegetarian: true, vegan: true, glutenFree: true }
            },
            {
                name: 'Coca Cola (Regular)',
                description: 'Chilled Coca Cola',
                category: 'drinks',
                price: 100,
                isCombo: false,
                imageUrl: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400',
                isAvailable: true,
                dietary: { vegetarian: true, vegan: true, glutenFree: true }
            },
            {
                name: 'Pepsi (Regular)',
                description: 'Chilled Pepsi',
                category: 'drinks',
                price: 100,
                isCombo: false,
                imageUrl: 'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=400',
                isAvailable: true,
                dietary: { vegetarian: true, vegan: true, glutenFree: true }
            },
            {
                name: 'Lemonade',
                description: 'Fresh lemonade',
                category: 'drinks',
                price: 80,
                isCombo: false,
                imageUrl: 'https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9d?w=400',
                isAvailable: true,
                dietary: { vegetarian: true, vegan: true, glutenFree: true }
            },
            {
                name: 'Combo 1: Popcorn + Coke',
                description: 'Medium popcorn and regular coke',
                category: 'combo',
                price: 220,
                isCombo: true,
                imageUrl: 'https://images.unsplash.com/photo-1585647347483-22b66260dfff?w=400',
                isAvailable: true,
                dietary: { vegetarian: true, vegan: false, glutenFree: true }
            },
            {
                name: 'Combo 2: Nachos + Pepsi',
                description: 'Cheese nachos and regular pepsi',
                category: 'combo',
                price: 250,
                isCombo: true,
                imageUrl: 'https://images.unsplash.com/photo-1613514785940-daed07799d9b?w=400',
                isAvailable: true,
                dietary: { vegetarian: true, vegan: false, glutenFree: false }
            },
            {
                name: 'Family Combo',
                description: 'Large popcorn, 2 cokes, nachos',
                category: 'combo',
                price: 450,
                isCombo: true,
                imageUrl: 'https://images.unsplash.com/photo-1578849278619-e73505e9610f?w=400',
                isAvailable: true,
                dietary: { vegetarian: true, vegan: false, glutenFree: false }
            }
        ];

        let foodItemsAdded = 0;
        for (const foodData of newFoodItems) {
            const exists = await FoodItem.findOne({ name: foodData.name });
            if (!exists) {
                await FoodItem.create(foodData);
                foodItemsAdded++;
            }
        }
        console.log(`🍿 Added ${foodItemsAdded} new food items (${newFoodItems.length - foodItemsAdded} already existed)`);

        // Add coupons
        const newCoupons = [
            {
                code: 'FIRST50',
                description: 'Get 50 rupees off on your first booking',
                discountType: 'fixed',
                discountValue: 50,
                minAmount: 200,
                maxDiscount: 50,
                validFrom: new Date(),
                validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
                usageLimit: 1000,
                usedCount: 0,
                status: 'active',
                applicableOn: ['tickets']
            },
            {
                code: 'WEEKEND20',
                description: 'Get 20% off on weekend bookings',
                discountType: 'percentage',
                discountValue: 20,
                minAmount: 300,
                maxDiscount: 200,
                validFrom: new Date(),
                validUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days
                usageLimit: 500,
                usedCount: 0,
                status: 'active',
                applicableOn: ['tickets']
            },
            {
                code: 'FOOD100',
                description: 'Get 100 rupees off on food orders above 500',
                discountType: 'fixed',
                discountValue: 100,
                minAmount: 500,
                maxDiscount: 100,
                validFrom: new Date(),
                validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
                usageLimit: 200,
                usedCount: 0,
                status: 'active',
                applicableOn: ['food']
            },
            {
                code: 'COMBO15',
                description: 'Get 15% off on combo meals',
                discountType: 'percentage',
                discountValue: 15,
                minAmount: 200,
                maxDiscount: 150,
                validFrom: new Date(),
                validUntil: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 days
                usageLimit: 300,
                usedCount: 0,
                status: 'active',
                applicableOn: ['food']
            },
            {
                code: 'SAVE200',
                description: 'Get 200 rupees off on bookings above 1000',
                discountType: 'fixed',
                discountValue: 200,
                minAmount: 1000,
                maxDiscount: 200,
                validFrom: new Date(),
                validUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days
                usageLimit: 100,
                usedCount: 0,
                status: 'active',
                applicableOn: ['tickets', 'food']
            }
        ];

        let couponsAdded = 0;
        for (const couponData of newCoupons) {
            const exists = await Coupon.findOne({ code: couponData.code });
            if (!exists) {
                await Coupon.create(couponData);
                couponsAdded++;
            }
        }
        console.log(`🎟️  Added ${couponsAdded} new coupons (${newCoupons.length - couponsAdded} already existed)`);

        console.log('\n✅ Enhanced seeding completed successfully!');
        console.log('\n📝 Login Credentials:');
        console.log('Admin: admin@cinebook.com / admin123');
        console.log('User: user@cinebook.com / user123');
        console.log('\n🎟️  Available Coupons:');
        console.log('FIRST50 - ₹50 off on first booking');
        console.log('WEEKEND20 - 20% off on weekends');
        console.log('FOOD100 - ₹100 off on food above ₹500');
        console.log('COMBO15 - 15% off on combo meals');
        console.log('SAVE200 - ₹200 off on bookings above ₹1000');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seed error:', error);
        process.exit(1);
    }
};

seedData();

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Showtime = require('./models/Showtime');
const Theater = require('./models/Theater');
const Seat = require('./models/Seat');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const fixSeats = async () => {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error('MONGODB_URI is not defined in .env');
        }
        console.log('Using MONGODB_URI:', process.env.MONGODB_URI.substring(0, 20) + '...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        const showtimes = await Showtime.find();
        console.log(`Found ${showtimes.length} showtimes`);

        for (const showtime of showtimes) {
            const seatCount = await Seat.countDocuments({ showtime: showtime._id });

            if (seatCount === 0) {
                console.log(`Generating seats for showtime: ${showtime._id} (${showtime.movie})`);

                const theater = await Theater.findById(showtime.theater);
                if (!theater) {
                    console.log(`❌ Theater not found for showtime ${showtime._id}`);
                    continue;
                }

                const screen = theater.screens.id(showtime.screen.screenId);
                if (!screen) {
                    console.log(`❌ Screen not found for showtime ${showtime._id}`);
                    continue;
                }

                const seats = [];
                const rows = Math.ceil(screen.capacity / 10);
                const rowLabels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

                for (let i = 0; i < rows; i++) {
                    const rowLabel = rowLabels[i] || `R${i + 1}`;
                    const isPremium = i >= rows - 2;
                    const category = isPremium ? 'premium' : 'regular';
                    const price = showtime.pricing[category] || showtime.pricing.regular;

                    for (let j = 1; j <= 10; j++) {
                        if (seats.length >= screen.capacity) break;

                        seats.push({
                            showtime: showtime._id,
                            row: rowLabel,
                            number: j,
                            category,
                            price,
                            status: 'available'
                        });
                    }
                }

                await Seat.insertMany(seats);
                console.log(`✅ Generated ${seats.length} seats for showtime ${showtime._id}`);
            } else {
                console.log(`Showtime ${showtime._id} already has ${seatCount} seats`);
            }
        }

        console.log('🎉 All showtimes processed');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error Name:', error.name);
        console.error('❌ Error Message:', error.message);
        console.error('❌ Stack:', error.stack);
        process.exit(1);
    }
};

fixSeats();

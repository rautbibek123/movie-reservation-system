require('dotenv').config();
const mongoose = require('mongoose');
const Movie = require('./models/Movie');

const trailerUrls = {
    'Inception': 'https://www.youtube.com/watch?v=YoHD9XEInc0',
    'The Dark Knight': 'https://www.youtube.com/watch?v=EXeTwQWrcwY',
    'Interstellar': 'https://www.youtube.com/watch?v=zSWdZVtXT7E',
    'Avengers: Endgame': 'https://www.youtube.com/watch?v=TcMBFSGVi1c',
    'The Shawshank Redemption': 'https://www.youtube.com/watch?v=6hB3S9bIaco',
    'Pulp Fiction': 'https://www.youtube.com/watch?v=s7EdQ4FqbhY',
    'The Matrix': 'https://www.youtube.com/watch?v=vKQi3bBA1y8',
    'Forrest Gump': 'https://www.youtube.com/watch?v=bLvqoHBptjg',
    'Dune: Part Two': 'https://www.youtube.com/watch?v=Way9Dexny3w',
    'Oppenheimer': 'https://www.youtube.com/watch?v=uYPbbksJxIg'
};

const addTrailers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cinebook');
        console.log('✅ MongoDB connected');

        let updated = 0;
        for (const [title, trailerUrl] of Object.entries(trailerUrls)) {
            const result = await Movie.updateOne(
                { title },
                { $set: { trailerUrl } }
            );
            if (result.modifiedCount > 0) {
                console.log(`✅ Added trailer for: ${title}`);
                updated++;
            }
        }

        console.log(`\n🎬 Updated ${updated} movies with trailer URLs`);
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};

addTrailers();

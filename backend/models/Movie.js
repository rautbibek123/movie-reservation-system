const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    duration: {
        type: Number,
        required: true
    },
    releaseDate: {
        type: Date,
        required: true
    },
    posterUrl: {
        type: String,
        required: true
    },
    trailerUrl: String,
    images: [String],
    genre: [{
        type: String,
        enum: ['Action', 'Comedy', 'Drama', 'Horror', 'Romance', 'Sci-Fi', 'Thriller', 'Animation', 'Documentary', 'Fantasy', 'Adventure', 'Crime', 'Biography', 'History']
    }],
    language: [{
        type: String,
        enum: ['English', 'Hindi', 'Tamil', 'Telugu', 'Malayalam', 'Kannada', 'Bengali', 'Marathi']
    }],
    format: [{
        type: String,
        enum: ['2D', '3D', 'IMAX', '4DX', 'Dolby Atmos']
    }],
    certification: {
        type: String,
        enum: ['U', 'UA', 'A', 'S', 'G', 'PG', 'PG-13', 'R'],
        required: true
    },
    rating: {
        type: Number,
        min: 0,
        max: 10,
        default: 0
    },
    cast: [{
        name: String,
        role: String,
        image: String
    }],
    crew: [{
        name: String,
        role: String
    }],
    status: {
        type: String,
        enum: ['nowShowing', 'comingSoon', 'archived'],
        default: 'nowShowing'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Movie', movieSchema);

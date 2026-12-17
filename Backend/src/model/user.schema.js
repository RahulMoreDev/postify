const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({

    image: String,
    caption: { type: String, trim: true, maxlength: 500, required: true },
    status: {
        type: String,
        enum: ['published', 'draft', 'scheduled'],
        default: 'published',
    },
    scheduledAt: Date,
}, { timestamps: true })

userSchema.index({ status: 1, scheduledAt: 1 }, { name: 'scheduled_posts_due' });

const usermodel
 = mongoose.model('User', userSchema);

module.exports = usermodel;
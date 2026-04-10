import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['Trainer', 'Trainee'],
        default: 'Trainer'
    },
    // Trainee specific fields
    trainerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: function() { return this.role === 'Trainee'; }
    },
    score: {
        type: Number,
        default: 0
    },
    performanceRole: {
        type: String,
        default: 'Trainee'
    },
    joiningDate: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Hash password before saving — use pure async, no 'next' callback in Mongoose async hooks
userSchema.pre('save', async function() {
    if (!this.isModified('password')) return; // ← return prevents falling through to hash
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Method to verify password
userSchema.methods.matchPassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;

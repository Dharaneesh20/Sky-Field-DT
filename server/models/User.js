const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, trim: true },
  village: { type: String, trim: true },
  district: { type: String, trim: true },
  state: { type: String, trim: true, default: 'Tamil Nadu' },
  landSize: { type: Number, min: 0 }, // in acres
  soilType: {
    type: String,
    enum: ['Clay', 'Sandy', 'Loamy', 'Black Soil', 'Red Soil', ''],
    default: '',
  },
  preferredLanguage: { type: String, enum: ['en', 'ta'], default: 'en' },
  passwordHash: { type: String, required: true },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();
  const salt = await bcrypt.genSalt(12);
  this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.passwordHash);
};

userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  return obj;
};

module.exports = mongoose.model('User', userSchema);

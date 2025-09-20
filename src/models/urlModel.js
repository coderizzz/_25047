const mongoose = require('mongoose');

const clickSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  referrer: String,
  country: String,
  city: String
}, { _id: false });

const urlSchema = new mongoose.Schema({
  originalUrl: { 
    type: String, 
    required: true 
},
  shortcode: { 
    type: String, 
    required: true, 
    unique: true 
},
  expiry: { 
    type: Date, 
    required: true 
},
  clicks: { 
    type: Number, 
    default: 0 
},
  clickData: [clickSchema],
  createdAt: { 
    type: Date, 
    default: Date.now 
}
});

module.exports = mongoose.model('Url', urlSchema);

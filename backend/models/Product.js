const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  nameFr: String,
  nameRw: String,
  description: {
    type: String,
    required: true
  },
  descriptionFr: String,
  descriptionRw: String,
  price: {
    type: Number,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['computer', 'accessory', 'service', 'part', 'gaming', 'office']
  },
  stock: {
    type: Number,
    required: true,
    default: 0
  },
  images: [{
    type: String,
    default: []
  }],
  isService: {
    type: Boolean,
    default: false
  },
  salesCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  // In models/Product.js
isService: {
  type: Boolean,
  default: false
}
});

// Add text index for search
productSchema.index({ 
  name: 'text', 
  description: 'text', 
  nameFr: 'text', 
  nameRw: 'text' 
});

module.exports = mongoose.model('Product', productSchema);
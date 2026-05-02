const mongoose = require('mongoose');
const Category = require('../models/Category');
require('dotenv').config();

const defaultCategories = [
  { name: 'Gaming PCs', nameFr: 'PC Gamer', nameRw: 'Mudasobwa yumukino', image: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400', order: 1, active: true },
  { name: 'Components', nameFr: 'Composants', nameRw: 'Ibice', image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400', order: 2, active: true },
  { name: 'Repair Services', nameFr: 'Services de réparation', nameRw: 'Serivisi zo gusana', image: 'https://images.unsplash.com/photo-1581091226033-d5c48150dbaa?w=400', order: 3, active: true },
  { name: 'Data Recovery', nameFr: 'Récupération de données', nameRw: 'Kugarura amakuru', image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400', order: 4, active: true },
  { name: 'Accessories', nameFr: 'Accessoires', nameRw: 'Ibikoresho', image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400', order: 5, active: true },
  { name: 'Software', nameFr: 'Logiciel', nameRw: 'Software', image: 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=400', order: 6, active: true }
];

async function seedCategories() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/absolute_computer');
    console.log('Connected to MongoDB');
    
    // Delete existing categories
    await Category.deleteMany({});
    console.log('Deleted existing categories');
    
    // Insert default categories
    await Category.insertMany(defaultCategories);
    console.log(`Added ${defaultCategories.length} categories to database`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding categories:', error);
    process.exit(1);
  }
}

seedCategories();
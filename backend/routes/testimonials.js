const express = require('express');
const router = express.Router();
const Testimonial = require('../models/Testimonial');
const auth = require('../middleware/auth');

// Get all approved testimonials (public)
router.get('/', async (req, res) => {
  try {
    const testimonials = await Testimonial.find({ isApproved: true })
      .sort({ createdAt: -1 })
      .limit(10);
    res.json(testimonials);
  } catch (err) {
    console.error('Error fetching testimonials:', err);
    res.status(500).json({ message: err.message });
  }
});

// Get all testimonials (admin only)
router.get('/all', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    const testimonials = await Testimonial.find().sort({ createdAt: -1 });
    res.json(testimonials);
  } catch (err) {
    console.error('Error fetching all testimonials:', err);
    res.status(500).json({ message: err.message });
  }
});

// Create new testimonial
router.post('/', auth, async (req, res) => {
  try {
    const { name, location, rating, comment, isApproved } = req.body;
    
    if (!name || !location || !rating || !comment) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    
    const testimonial = new Testimonial({
      userId: req.user.id,
      userName: req.user.username,
      name: name,
      location: location,
      rating: rating,
      comment: comment,
      isApproved: isApproved !== undefined ? isApproved : true
    });
    
    await testimonial.save();
    console.log('Testimonial created:', testimonial._id);
    res.status(201).json(testimonial);
  } catch (err) {
    console.error('Error creating testimonial:', err);
    res.status(500).json({ message: err.message });
  }
});

// Update testimonial (admin only)
router.put('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const { name, location, rating, comment, isApproved } = req.body;
    const testimonial = await Testimonial.findByIdAndUpdate(
      req.params.id,
      { name, location, rating, comment, isApproved },
      { new: true }
    );
    
    if (!testimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }
    res.json(testimonial);
  } catch (err) {
    console.error('Error updating testimonial:', err);
    res.status(500).json({ message: err.message });
  }
});

// Delete testimonial (admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const testimonial = await Testimonial.findByIdAndDelete(req.params.id);
    if (!testimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }
    res.json({ message: 'Testimonial deleted successfully' });
  } catch (err) {
    console.error('Error deleting testimonial:', err);
    res.status(500).json({ message: err.message });
  }
});

// Approve/unapprove testimonial (admin only)
router.put('/:id/approve', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const { isApproved } = req.body;
    const testimonial = await Testimonial.findByIdAndUpdate(
      req.params.id,
      { isApproved: isApproved },
      { new: true }
    );
    
    if (!testimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }
    res.json(testimonial);
  } catch (err) {
    console.error('Error updating testimonial approval:', err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
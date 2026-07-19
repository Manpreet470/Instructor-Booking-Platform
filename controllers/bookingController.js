const Booking = require('../models/Booking');
const Availability = require('../models/Availability');

exports.createBooking = async (req, res) => {
  try {
    const { instructorId, availabilityId, service } = req.body;
    const slot = await Availability.findById(availabilityId);
    
    if (!slot || slot.status !== 'available') {
      return res.status(400).json({ message: 'Slot not available' });
    }

    const booking = await Booking.create({
      studentId: req.user._id,
      instructorId,
      availabilityId,
      service
    });

    slot.status = 'booked';
    await slot.save();

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'student') query.studentId = req.user._id;
    if (req.user.role === 'instructor') query.instructorId = req.user._id;

    const bookings = await Booking.find(query)
      .populate('instructorId', 'name email')
      .populate('studentId', 'name email')
      .populate('availabilityId', 'date startTime endTime mode');
    
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    
    if (req.user.role === 'instructor' && booking.instructorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    booking.status = status;
    await booking.save();

    if (status === 'cancelled') {
      await Availability.findByIdAndUpdate(booking.availabilityId, { status: 'available' });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


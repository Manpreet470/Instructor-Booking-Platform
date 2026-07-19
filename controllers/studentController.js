const InstructorProfile = require('../models/InstructorProfile');
const Availability = require('../models/Availability');
const User = require('../models/User');

exports.getInstructors = async (req, res) => {
  try {
    const queryStr = req.query.category || '';
    let query = {};
    
    if (queryStr) {
      const regex = new RegExp(queryStr, 'i');
      const matchedUsers = await User.find({ name: regex, role: 'instructor' }).select('_id');
      const userIds = matchedUsers.map(u => u._id);
      
      query = {
        $or: [
          { 'services.name': regex },
          { userId: { $in: userIds } }
        ]
      };
    }
    
    const instructors = await InstructorProfile.find(query).populate('userId', 'name email');
    res.json(instructors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getInstructorById = async (req, res) => {
  try {
    const instructor = await InstructorProfile.findOne({ userId: req.params.id }).populate('userId', 'name email');
    if (!instructor) return res.status(404).json({ message: 'Instructor not found' });
    res.json(instructor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getInstructorAvailability = async (req, res) => {
  try {
    const slots = await Availability.find({ instructorId: req.params.id, status: 'available' }).sort({ date: 1, startTime: 1 });
    res.json(slots);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

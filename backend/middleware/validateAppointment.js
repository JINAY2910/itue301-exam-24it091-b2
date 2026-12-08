const mongoose = require('mongoose');
const { ALLOWED_TIME_SLOTS } = require('../models/Appointment');

const ALLOWED_VISIT_TYPES = ['in-person', 'video'];

function parseUtcMidnight(dateInput) {
  if (!dateInput) return null;

  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
    const [year, month, day] = dateInput.trim().split('-').map(Number);
    const utcMs = Date.UTC(year, month - 1, day);
    const d = new Date(utcMs);
    if (
      d.getUTCFullYear() !== year ||
      d.getUTCMonth() !== month - 1 ||
      d.getUTCDate() !== day
    ) {
      return null;
    }
    return d;
  }

  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return null;

  return new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate())
  );
}

const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body || {};

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'Valid doctorId is required'
    });
  }

  const normalizedDate = parseUtcMidnight(date);
  if (!normalizedDate) {
    return res.status(400).json({
      success: false,
      message: 'Valid appointment date is required'
    });
  }

  const now = new Date();
  const todayUtcMidnight = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  if (normalizedDate.getTime() < todayUtcMidnight) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date cannot be in the past'
    });
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `timeSlot must be one of: ${ALLOWED_TIME_SLOTS.join(', ')}`
    });
  }

  if (visitType !== undefined && !ALLOWED_VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: 'visitType must be in-person or video'
    });
  }

  req.normalizedDate = normalizedDate;
  next();
};

module.exports = validateAppointment;


const STATUS_COLOR_MAP = {
  booked: { backgroundColor: '#dbeafe', color: '#1d4ed8' },
  'checked-in': { backgroundColor: '#ccfbf1', color: '#0f766e' },
  'in-consultation': { backgroundColor: '#ffedd5', color: '#c2410c' },
  completed: { backgroundColor: '#dcfce7', color: '#15803d' },
  cancelled: { backgroundColor: '#f1f5f9', color: '#475569' }
};

function formatDateDDMMYYYY(dateValue) {
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return String(dateValue);
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel
}) {
  const badgeStyle = STATUS_COLOR_MAP[status] || {
    backgroundColor: '#f1f5f9',
    color: '#475569'
  };

  return (
    <div className="appointment-card">
      <div className="card-header">
        <span className="appointment-no">{appointmentNo}</span>
        <div className="badges">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span className="pill-badge" style={badgeStyle}>
            {status}
          </span>
        </div>
      </div>

      <div className="card-meta">
        <div>
          <strong>Doctor:</strong> {doctorName}
        </div>
        <div>
          <strong>Date:</strong> {formatDateDDMMYYYY(date)}
        </div>
        <div>
          <strong>Time Slot:</strong> {timeSlot}
        </div>
        <div>
          <strong>Visit Type:</strong> {visitType}
        </div>
        <div>
          <strong>Fee:</strong> ₹{fee}
        </div>
      </div>

      {status === 'booked' && (
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => onCancel(appointmentNo)}
        >
          Cancel
        </button>
      )}
    </div>
  );
}


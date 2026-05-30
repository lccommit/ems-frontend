import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getLeaveRequests, createLeaveRequest, updateLeaveStatus, deleteLeaveRequest } from '../services/api';

export default function LeaveRequests() {
  const [leaves, setLeaves] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ employeeId: '', startDate: '', endDate: '', reason: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const navigate = useNavigate();

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const res = await getLeaveRequests();
      setLeaves(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.employeeId) {
      newErrors.employeeId = 'Employee ID is required!';
    } else if (Number(formData.employeeId) <= 0) {
      newErrors.employeeId = 'Employee ID must be a positive number!';
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required!';
    } else if (formData.startDate < today) {
      newErrors.startDate = 'Start date cannot be a past date!';
    }

    if (!formData.endDate) {
      newErrors.endDate = 'End date is required!';
    } else if (formData.endDate < formData.startDate) {
      newErrors.endDate = 'End date must be after start date!';
    } else if (formData.endDate < today) {
      newErrors.endDate = 'End date cannot be a past date!';
    }

    if (!formData.reason.trim()) {
      newErrors.reason = 'Reason is required!';
    } else if (formData.reason.trim().length < 10) {
      newErrors.reason = 'Reason must be at least 10 characters!';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    try {
      await createLeaveRequest(formData);
      setShowForm(false);
      setFormData({ employeeId: '', startDate: '', endDate: '', reason: '' });
      setErrors({});
      fetchLeaves();
    } catch (err) {
      setServerError('Employee ID not found or something went wrong!');
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await updateLeaveStatus(id, status);
      fetchLeaves();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this leave request?')) {
      try {
        await deleteLeaveRequest(id);
        fetchLeaves();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'APPROVED': return 'bg-green-100 text-green-700';
      case 'REJECTED': return 'bg-red-100 text-red-700';
      default: return 'bg-yellow-100 text-yellow-700';
    }
  };

  const inputClass = (field) =>
    `w-full border ${errors[field] ? 'border-red-400 bg-red-50' : 'border-gray-300'} rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500 transition`;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-blue-900 text-white px-8 py-4 flex justify-between items-center shadow-lg">
        <h1 className="text-xl font-bold">📝 Leave Requests</h1>
        <button onClick={() => navigate('/dashboard')}
          className="hover:text-blue-300 transition">
          ← Back to Dashboard
        </button>
      </nav>

      <div className="p-8">
        {/* Add Button */}
        <div className="flex justify-end mb-6">
          <button onClick={() => { setShowForm(true); setErrors({}); setServerError(''); }}
            className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-2 rounded-lg transition">
            + New Leave Request
          </button>
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
              <h2 className="text-xl font-bold text-gray-800 mb-6">📝 New Leave Request</h2>

              {serverError && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-4 text-sm">
                  ⚠️ {serverError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">

                {/* Employee ID */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Employee ID <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.employeeId}
                    onChange={e => {
                      setFormData({ ...formData, employeeId: e.target.value });
                      setErrors({ ...errors, employeeId: '' });
                    }}
                    className={inputClass('employeeId')}
                    placeholder="Enter employee ID"
                    min="1"
                  />
                  {errors.employeeId && <p className="text-red-500 text-xs mt-1">⚠️ {errors.employeeId}</p>}
                </div>

                {/* Start Date */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Start Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.startDate}
                    min={today}
                    onChange={e => {
                      setFormData({ ...formData, startDate: e.target.value, endDate: '' });
                      setErrors({ ...errors, startDate: '', endDate: '' });
                    }}
                    className={inputClass('startDate')}
                  />
                  {errors.startDate && <p className="text-red-500 text-xs mt-1">⚠️ {errors.startDate}</p>}
                </div>

                {/* End Date */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    End Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.endDate}
                    min={formData.startDate || today}
                    onChange={e => {
                      setFormData({ ...formData, endDate: e.target.value });
                      setErrors({ ...errors, endDate: '' });
                    }}
                    className={inputClass('endDate')}
                  />
                  {errors.endDate && <p className="text-red-500 text-xs mt-1">⚠️ {errors.endDate}</p>}
                </div>

                {/* Reason */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Reason <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={formData.reason}
                    onChange={e => {
                      setFormData({ ...formData, reason: e.target.value });
                      setErrors({ ...errors, reason: '' });
                    }}
                    className={inputClass('reason')}
                    rows="3"
                    placeholder="Enter reason (min 10 characters)"
                  />
                  <div className="flex justify-between mt-1">
                    {errors.reason
                      ? <p className="text-red-500 text-xs">⚠️ {errors.reason}</p>
                      : <span />
                    }
                    <p className={`text-xs ${formData.reason.length < 10 ? 'text-gray-400' : 'text-green-500'}`}>
                      {formData.reason.length}/10 min
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 justify-end mt-4">
                  <button type="button" onClick={() => {
                    setShowForm(false);
                    setErrors({});
                    setFormData({ employeeId: '', startDate: '', endDate: '', reason: '' });
                  }}
                    className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                    Cancel
                  </button>
                  <button type="submit"
                    className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-2 rounded-lg transition">
                    Submit
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Leave Requests Table */}
        <div className="bg-white rounded-2xl shadow-md overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-blue-900 text-white">
              <tr>
                <th className="px-6 py-4 text-left">Employee</th>
                <th className="px-6 py-4 text-left">Start Date</th>
                <th className="px-6 py-4 text-left">End Date</th>
                <th className="px-6 py-4 text-left">Reason</th>
                <th className="px-6 py-4 text-left">Status</th>
                <th className="px-6 py-4 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {leaves.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-gray-400">No leave requests found</td>
                </tr>
              ) : (
                leaves.map((leave) => (
                  <tr key={leave.id} className="border-b hover:bg-gray-50 transition">
                    <td className="px-6 py-4 font-medium">{leave.employeeName}</td>
                    <td className="px-6 py-4">{leave.startDate}</td>
                    <td className="px-6 py-4">{leave.endDate}</td>
                    <td className="px-6 py-4 text-gray-500">{leave.reason}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(leave.status)}`}>
                        {leave.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2 flex-wrap">
                        {leave.status === 'PENDING' && (
                          <>
                            <button onClick={() => handleStatusUpdate(leave.id, 'APPROVED')}
                              className="bg-green-100 text-green-700 px-3 py-1 rounded-lg text-xs hover:bg-green-200 transition">
                              Approve
                            </button>
                            <button onClick={() => handleStatusUpdate(leave.id, 'REJECTED')}
                              className="bg-red-100 text-red-700 px-3 py-1 rounded-lg text-xs hover:bg-red-200 transition">
                              Reject
                            </button>
                          </>
                        )}
                        <button onClick={() => handleDelete(leave.id)}
                          className="bg-gray-100 text-gray-700 px-3 py-1 rounded-lg text-xs hover:bg-gray-200 transition">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createEmployee, updateEmployee, getEmployee } from '../services/api';

export default function EmployeeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    position: '',
    department: '',
    hireDate: '',
    salary: '',
    status: 'ACTIVE',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (isEdit) {
      getEmployee(id).then(res => {
        setFormData({
          ...res.data,
          hireDate: res.data.hireDate || '',
          salary: res.data.salary || '',
        });
      });
    }
  }, [id]);

  const validate = () => {
    const newErrors = {};
    const nameRegex = /^[a-zA-Z\s]{2,}$/;
    const phoneRegex = /^[0-9]{10}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required!';
    } else if (!nameRegex.test(formData.firstName)) {
      newErrors.firstName = 'Letters only, min 2 characters!';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required!';
    } else if (!nameRegex.test(formData.lastName)) {
      newErrors.lastName = 'Letters only, min 2 characters!';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required!';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Invalid email format!';
    }

    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required!';
    } else if (!phoneRegex.test(formData.phoneNumber)) {
      newErrors.phoneNumber = 'Must be exactly 10 digits!';
    }

    if (!formData.position.trim()) {
      newErrors.position = 'Position is required!';
    } else if (formData.position.trim().length < 2) {
      newErrors.position = 'Min 2 characters!';
    }

    if (!formData.department.trim()) {
      newErrors.department = 'Department is required!';
    } else if (formData.department.trim().length < 2) {
      newErrors.department = 'Min 2 characters!';
    }

    if (formData.hireDate && formData.hireDate > today) {
      newErrors.hireDate = 'Hire date cannot be a future date!';
    }

    if (formData.salary && Number(formData.salary) <= 0) {
      newErrors.salary = 'Salary must be a positive number!';
    }

    return newErrors;
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setLoading(true);
    try {
      if (isEdit) {
        await updateEmployee(id, formData);
      } else {
        await createEmployee(formData);
      }
      navigate('/employees');
    } catch (err) {
      setServerError(err.response?.data?.message || 'Something went wrong!');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `w-full border ${errors[field] ? 'border-red-400 bg-red-50' : 'border-gray-300'} rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition`;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-blue-900 text-white px-8 py-4 flex justify-between items-center shadow-lg">
        <h1 className="text-xl font-bold">
          {isEdit ? '✏️ Edit Employee' : '➕ Add Employee'}
        </h1>
        <button onClick={() => navigate('/employees')}
          className="hover:text-blue-300 transition">
          ← Back to Employees
        </button>
      </nav>

      <div className="p-8 max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl shadow-md p-8">

          {serverError && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-6 text-sm flex items-center gap-2">
              ⚠️ {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-6">

            {/* First Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                First Name <span className="text-red-500">*</span>
              </label>
              <input name="firstName" value={formData.firstName} onChange={handleChange}
                className={inputClass('firstName')}
                placeholder="Enter first name" />
              {errors.firstName && <p className="text-red-500 text-xs mt-1">⚠️ {errors.firstName}</p>}
            </div>

            {/* Last Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Last Name <span className="text-red-500">*</span>
              </label>
              <input name="lastName" value={formData.lastName} onChange={handleChange}
                className={inputClass('lastName')}
                placeholder="Enter last name" />
              {errors.lastName && <p className="text-red-500 text-xs mt-1">⚠️ {errors.lastName}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input name="email" type="email" value={formData.email} onChange={handleChange}
                className={inputClass('email')}
                placeholder="example@email.com" />
              {errors.email && <p className="text-red-500 text-xs mt-1">⚠️ {errors.email}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input name="phoneNumber" value={formData.phoneNumber} onChange={handleChange}
                className={inputClass('phoneNumber')}
                placeholder="0771234567"
                maxLength={10} />
              {errors.phoneNumber && <p className="text-red-500 text-xs mt-1">⚠️ {errors.phoneNumber}</p>}
            </div>

            {/* Position */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Position <span className="text-red-500">*</span>
              </label>
              <input name="position" value={formData.position} onChange={handleChange}
                className={inputClass('position')}
                placeholder="e.g. Software Engineer" />
              {errors.position && <p className="text-red-500 text-xs mt-1">⚠️ {errors.position}</p>}
            </div>

            {/* Department */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Department <span className="text-red-500">*</span>
              </label>
              <input name="department" value={formData.department} onChange={handleChange}
                className={inputClass('department')}
                placeholder="e.g. Engineering" />
              {errors.department && <p className="text-red-500 text-xs mt-1">⚠️ {errors.department}</p>}
            </div>

            {/* Hire Date */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Hire Date
              </label>
              <input name="hireDate" type="date" value={formData.hireDate}
                onChange={handleChange}
                max={today}
                className={inputClass('hireDate')} />
              {errors.hireDate && <p className="text-red-500 text-xs mt-1">⚠️ {errors.hireDate}</p>}
            </div>

            {/* Salary */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Salary
              </label>
              <input name="salary" type="number" value={formData.salary}
                onChange={handleChange}
                min="1"
                className={inputClass('salary')}
                placeholder="e.g. 85000" />
              {errors.salary && <p className="text-red-500 text-xs mt-1">⚠️ {errors.salary}</p>}
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Status</label>
              <select name="status" value={formData.status} onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="ON_LEAVE">On Leave</option>
              </select>
            </div>

            {/* Buttons */}
            <div className="col-span-2 flex gap-4 justify-end mt-2">
              <button type="button" onClick={() => navigate('/employees')}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                Cancel
              </button>
              <button type="submit" disabled={loading}
                className="bg-blue-700 hover:bg-blue-800 text-white px-6 py-2 rounded-lg transition flex items-center gap-2">
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Saving...
                  </>
                ) : (
                  isEdit ? '✏️ Update Employee' : '➕ Add Employee'
                )}
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}
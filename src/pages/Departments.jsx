import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDepartments, createDepartment, updateDepartment, deleteDepartment } from '../services/api';

export default function Departments() {
  const [departments, setDepartments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', managerName: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const res = await getDepartments();
      setDepartments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const validate = () => {
    const newErrors = {};
    const nameRegex = /^[a-zA-Z\s&]{2,}$/;
    const managerRegex = /^[a-zA-Z\s]{2,}$/;

    if (!formData.name.trim()) {
      newErrors.name = 'Department name is required!';
    } else if (!nameRegex.test(formData.name.trim())) {
      newErrors.name = 'Letters only, min 2 characters!';
    }

    if (formData.description && formData.description.trim().length < 5) {
      newErrors.description = 'Description must be at least 5 characters!';
    }

    if (formData.managerName && !managerRegex.test(formData.managerName.trim())) {
      newErrors.managerName = 'Letters only, min 2 characters!';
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
      if (editId) {
        await updateDepartment(editId, formData);
      } else {
        await createDepartment(formData);
      }
      setShowForm(false);
      setEditId(null);
      setFormData({ name: '', description: '', managerName: '' });
      setErrors({});
      fetchDepartments();
    } catch (err) {
      setServerError('Department name already exists or something went wrong!');
    }
  };

  const handleEdit = (dept) => {
    setEditId(dept.id);
    setFormData({
      name: dept.name,
      description: dept.description || '',
      managerName: dept.managerName || ''
    });
    setErrors({});
    setServerError('');
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this department?')) {
      try {
        await deleteDepartment(id);
        fetchDepartments();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const inputClass = (field) =>
    `w-full border ${errors[field] ? 'border-red-400 bg-red-50' : 'border-gray-300'} rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 transition`;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-blue-900 text-white px-8 py-4 flex justify-between items-center shadow-lg">
        <h1 className="text-xl font-bold">🏢 Departments</h1>
        <button onClick={() => navigate('/dashboard')}
          className="hover:text-blue-300 transition">
          ← Back to Dashboard
        </button>
      </nav>

      <div className="p-8">
        {/* Add Button */}
        <div className="flex justify-end mb-6">
          <button onClick={() => {
            setShowForm(true);
            setEditId(null);
            setFormData({ name: '', description: '', managerName: '' });
            setErrors({});
            setServerError('');
          }}
            className="bg-purple-700 hover:bg-purple-800 text-white px-6 py-2 rounded-lg transition">
            + Add Department
          </button>
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
              <h2 className="text-xl font-bold text-gray-800 mb-6">
                {editId ? '✏️ Edit Department' : '🏢 Add Department'}
              </h2>

              {serverError && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-4 text-sm">
                  ⚠️ {serverError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">

                {/* Department Name */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Department Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={formData.name}
                    onChange={e => {
                      setFormData({ ...formData, name: e.target.value });
                      setErrors({ ...errors, name: '' });
                    }}
                    className={inputClass('name')}
                    placeholder="e.g. Engineering"
                  />
                  {errors.name && <p className="text-red-500 text-xs mt-1">⚠️ {errors.name}</p>}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Description
                    <span className="text-gray-400 font-normal ml-1">(optional)</span>
                  </label>
                  <input
                    value={formData.description}
                    onChange={e => {
                      setFormData({ ...formData, description: e.target.value });
                      setErrors({ ...errors, description: '' });
                    }}
                    className={inputClass('description')}
                    placeholder="e.g. Software Development Team"
                  />
                  {errors.description && <p className="text-red-500 text-xs mt-1">⚠️ {errors.description}</p>}
                </div>

                {/* Manager Name */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Manager Name
                    <span className="text-gray-400 font-normal ml-1">(optional)</span>
                  </label>
                  <input
                    value={formData.managerName}
                    onChange={e => {
                      setFormData({ ...formData, managerName: e.target.value });
                      setErrors({ ...errors, managerName: '' });
                    }}
                    className={inputClass('managerName')}
                    placeholder="e.g. Kasun Perera"
                  />
                  {errors.managerName && <p className="text-red-500 text-xs mt-1">⚠️ {errors.managerName}</p>}
                </div>

                <div className="flex gap-4 justify-end mt-4">
                  <button type="button" onClick={() => {
                    setShowForm(false);
                    setErrors({});
                  }}
                    className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                    Cancel
                  </button>
                  <button type="submit"
                    className="bg-purple-700 hover:bg-purple-800 text-white px-6 py-2 rounded-lg transition">
                    {editId ? '✏️ Update' : '➕ Add'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Departments Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {departments.length === 0 ? (
            <div className="col-span-3 text-center py-10 text-gray-400">
              No departments found
            </div>
          ) : (
            departments.map((dept) => (
              <div key={dept.id} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-lg">
                      🏢
                    </div>
                    <h3 className="text-lg font-bold text-purple-900">{dept.name}</h3>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(dept)}
                      className="bg-blue-100 text-blue-700 px-3 py-1 rounded-lg text-xs hover:bg-blue-200 transition">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(dept.id)}
                      className="bg-red-100 text-red-700 px-3 py-1 rounded-lg text-xs hover:bg-red-200 transition">
                      Delete
                    </button>
                  </div>
                </div>
                <p className="text-gray-500 text-sm mb-3">
                  {dept.description || 'No description provided'}
                </p>
                <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2">
                  <span>👤</span>
                  <span>{dept.managerName || 'No manager assigned'}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
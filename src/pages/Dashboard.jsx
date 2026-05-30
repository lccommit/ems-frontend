import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getEmployees, getDepartments, getLeaveRequests } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const [stats, setStats] = useState({
    employees: 0,
    departments: 0,
    leaveRequests: 0,
    activeEmployees: 0,
  });
  const [recentEmployees, setRecentEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [empRes, deptRes, leaveRes] = await Promise.all([
          getEmployees(),
          getDepartments(),
          getLeaveRequests(),
        ]);
        setStats({
          employees: empRes.data.length,
          departments: deptRes.data.length,
          leaveRequests: leaveRes.data.length,
          activeEmployees: empRes.data.filter(e => e.status === 'ACTIVE').length,
        });
        setRecentEmployees(empRes.data.slice(-3).reverse());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const handleLogout = () => {
    logoutUser();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">

      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 flex flex-col shadow-lg">
        <div className="p-6 border-b border-gray-100">
          <h1 className="text-2xl font-bold text-blue-600">⚡ EMS</h1>
          <p className="text-gray-400 text-xs mt-1">Employee Management</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button onClick={() => navigate('/dashboard')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-600 text-white font-medium">
            📊 Dashboard
          </button>
          <button onClick={() => navigate('/employees')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 hover:bg-blue-50 hover:text-blue-600 transition">
            👥 Employees
          </button>
          <button onClick={() => navigate('/departments')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 hover:bg-purple-50 hover:text-purple-600 transition">
            🏢 Departments
          </button>
          <button onClick={() => navigate('/leaves')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 hover:bg-orange-50 hover:text-orange-600 transition">
            📝 Leave Requests
          </button>
          <button onClick={() => navigate('/change-password')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 hover:bg-red-50 hover:text-red-600 transition">
            🔐 Change Password
          </button>
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center font-bold text-sm text-white">
              {user?.username?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-800">{user?.username}</p>
              <p className="text-xs text-gray-400">Administrator</p>
            </div>
          </div>
          <button onClick={handleLogout}
            className="w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg text-sm transition">
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-8">

        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-800">Good Morning, {user?.username}! 👋</h2>
          <p className="text-gray-400 mt-1">Here's what's happening in your organization today.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          {[
            { title: 'Total Employees', value: stats.employees, icon: '👥', bg: 'bg-blue-50', change: 'Total registered' },
            { title: 'Active Employees', value: stats.activeEmployees, icon: '✅', bg: 'bg-green-50', change: 'Currently active' },
            { title: 'Departments', value: stats.departments, icon: '🏢', bg: 'bg-purple-50', change: 'Total teams' },
            { title: 'Leave Requests', value: stats.leaveRequests, icon: '📝', bg: 'bg-orange-50', change: 'Pending review' },
          ].map((card, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 border border-gray-200 hover:border-blue-300 shadow-sm hover:shadow-md transition">
              <div className="flex justify-between items-start mb-4">
                <div className={`w-12 h-12 rounded-xl ${card.bg} flex items-center justify-center text-xl`}>
                  {card.icon}
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-800 mb-1">{card.value}</p>
              <p className="text-gray-500 text-sm">{card.title}</p>
              <p className="text-gray-400 text-xs mt-1">{card.change}</p>
            </div>
          ))}
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-3 gap-6">

          {/* Quick Actions */}
          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
            <h3 className="text-lg font-bold mb-4 text-gray-800">⚡ Quick Actions</h3>
            <div className="space-y-3">
              <button onClick={() => navigate('/employees/add')}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl text-sm font-medium transition">
                + Add New Employee
              </button>
              <button onClick={() => navigate('/departments')}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl text-sm font-medium transition">
                + Add Department
              </button>
              <button onClick={() => navigate('/leaves')}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl text-sm font-medium transition">
                + New Leave Request
              </button>
              <button onClick={() => navigate('/change-password')}
                className="w-full bg-gray-600 hover:bg-gray-700 text-white py-3 rounded-xl text-sm font-medium transition">
                🔐 Change Password
              </button>
            </div>
          </div>

          {/* Recent Employees */}
          <div className="col-span-2 bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-800">👥 Recent Employees</h3>
              <button onClick={() => navigate('/employees')}
                className="text-blue-500 text-sm hover:text-blue-600 transition">
                View All →
              </button>
            </div>
            {loading ? (
              <div className="text-center py-8 text-gray-400">Loading...</div>
            ) : recentEmployees.length === 0 ? (
              <div className="text-center py-8 text-gray-400">No employees yet</div>
            ) : (
              <div className="space-y-3">
                {recentEmployees.map((emp) => (
                  <div key={emp.id} className="flex items-center gap-4 p-3 rounded-xl bg-gray-50 hover:bg-blue-50 transition">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center font-bold text-sm text-white">
                      {emp.firstName?.charAt(0)}{emp.lastName?.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-800 text-sm">{emp.firstName} {emp.lastName}</p>
                      <p className="text-gray-400 text-xs">{emp.position} • {emp.department}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      emp.status === 'ACTIVE' ? 'bg-green-100 text-green-600' :
                      emp.status === 'INACTIVE' ? 'bg-red-100 text-red-600' :
                      'bg-yellow-100 text-yellow-600'
                    }`}>
                      {emp.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
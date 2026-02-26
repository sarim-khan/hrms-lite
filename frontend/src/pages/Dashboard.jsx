import { useEffect, useState } from "react";
import { getDashboard, getEmployees } from "../services/api";
import Loader from "../components/Loader";
import ErrorState from "../components/ErrorState";
import { Users, Building2, UserCheck, UserX } from "lucide-react";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [dashRes, empRes] = await Promise.all([
        getDashboard(),
        getEmployees(),
      ]);
      setData(dashRes.data);
      setEmployees(empRes.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={fetchData} />;

  const stats = [
    {
      label: "Total Employees",
      value: data.total_employees,
      icon: Users,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Departments",
      value: data.total_departments,
      icon: Building2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Present Today",
      value: data.present_today,
      icon: UserCheck,
      color: "bg-green-50 text-green-600",
    },
    {
      label: "Absent Today",
      value: data.absent_today,
      icon: UserX,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
      <p className="mt-1 text-sm text-gray-500">
        Overview of your HR management system.
      </p>

      {/* Stat Cards */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4"
          >
            <div className={`p-3 rounded-lg ${color}`}>
              <Icon size={22} />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Departments List */}
      {data.departments?.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-gray-900">Departments</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {data.departments.map(dept => (
              <span
                key={dept}
                className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-full text-sm font-medium"
              >
                {dept}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Recent Employees Table */}
      {employees.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-gray-900">
            Employee Directory
          </h3>
          <div className="mt-3 bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left px-5 py-3 font-semibold text-gray-600">
                      Employee ID
                    </th>
                    <th className="text-left px-5 py-3 font-semibold text-gray-600">
                      Full Name
                    </th>
                    <th className="text-left px-5 py-3 font-semibold text-gray-600">
                      Email
                    </th>
                    <th className="text-left px-5 py-3 font-semibold text-gray-600">
                      Department
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map(emp => (
                    <tr
                      key={emp.employee_id}
                      className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                    >
                      <td className="px-5 py-3 font-mono text-gray-700">
                        {emp.employee_id}
                      </td>
                      <td className="px-5 py-3 text-gray-900 font-medium">
                        {emp.full_name}
                      </td>
                      <td className="px-5 py-3 text-gray-500">{emp.email}</td>
                      <td className="px-5 py-3">
                        <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-medium">
                          {emp.department}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

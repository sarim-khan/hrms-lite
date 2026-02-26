import { useEffect, useState } from "react";
import {
  getEmployees,
  getAttendance,
  markAttendance,
  getAttendanceSummary,
} from "../services/api";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import toast from "react-hot-toast";
import {
  CalendarCheck,
  Filter,
  UserCheck,
  UserX,
  CalendarDays,
} from "lucide-react";

export default function Attendance() {
  const [employees, setEmployees] = useState([]);
  const [selectedEmp, setSelectedEmp] = useState("");
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filterDate, setFilterDate] = useState("");

  // Mark attendance form
  const [markDate, setMarkDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [markStatus, setMarkStatus] = useState("Present");
  const [submitting, setSubmitting] = useState(false);

  const fetchEmployees = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getEmployees();
      setEmployees(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load employees.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchRecords = async (empId, date) => {
    if (!empId) return;
    setRecordsLoading(true);
    try {
      const [recRes, sumRes] = await Promise.all([
        getAttendance(empId, date || undefined),
        getAttendanceSummary(empId),
      ]);
      setRecords(recRes.data);
      setSummary(sumRes.data);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to load attendance.");
    } finally {
      setRecordsLoading(false);
    }
  };

  useEffect(() => {
    if (selectedEmp) {
      fetchRecords(selectedEmp, filterDate);
    } else {
      setRecords([]);
      setSummary(null);
    }
  }, [selectedEmp, filterDate]);

  const handleMarkAttendance = async e => {
    e.preventDefault();
    if (!selectedEmp) {
      toast.error("Please select an employee first.");
      return;
    }
    setSubmitting(true);
    try {
      await markAttendance({
        employee_id: selectedEmp,
        date: markDate,
        status: markStatus,
      });
      toast.success("Attendance marked successfully!");
      fetchRecords(selectedEmp, filterDate);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to mark attendance.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={fetchEmployees} />;

  if (employees.length === 0) {
    return (
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Attendance</h2>
        <p className="mt-1 text-sm text-gray-500">
          Track daily attendance of employees.
        </p>
        <div className="mt-6">
          <EmptyState message="No employees found. Add employees first to track attendance." />
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900">Attendance</h2>
      <p className="mt-1 text-sm text-gray-500">
        Track daily attendance of employees.
      </p>

      {/* Employee Selector */}
      <div className="mt-6 bg-white rounded-xl border border-gray-200 p-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Employee
        </label>
        <select
          value={selectedEmp}
          onChange={e => setSelectedEmp(e.target.value)}
          className="w-full max-w-md px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
        >
          <option value="">-- Choose an employee --</option>
          {employees.map(emp => (
            <option key={emp.employee_id} value={emp.employee_id}>
              {emp.employee_id} — {emp.full_name} ({emp.department})
            </option>
          ))}
        </select>
      </div>

      {selectedEmp && (
        <>
          {/* Summary Cards (Bonus) */}
          {summary && (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
                <div className="p-3 rounded-lg bg-green-50 text-green-600">
                  <UserCheck size={22} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {summary.total_present}
                  </p>
                  <p className="text-xs text-gray-500">Total Present Days</p>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
                <div className="p-3 rounded-lg bg-red-50 text-red-600">
                  <UserX size={22} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {summary.total_absent}
                  </p>
                  <p className="text-xs text-gray-500">Total Absent Days</p>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
                <div className="p-3 rounded-lg bg-indigo-50 text-indigo-600">
                  <CalendarDays size={22} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {summary.total_records}
                  </p>
                  <p className="text-xs text-gray-500">Total Records</p>
                </div>
              </div>
            </div>
          )}

          {/* Mark Attendance Form */}
          <form
            onSubmit={handleMarkAttendance}
            className="mt-6 bg-white rounded-xl border border-gray-200 p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <CalendarCheck size={20} />
              Mark Attendance
            </h3>
            <div className="flex flex-wrap gap-4 items-end">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={markDate}
                  onChange={e => setMarkDate(e.target.value)}
                  required
                  className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status <span className="text-red-500">*</span>
                </label>
                <select
                  value={markStatus}
                  onChange={e => setMarkStatus(e.target.value)}
                  className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
                >
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {submitting ? "Marking..." : "Mark Attendance"}
              </button>
            </div>
          </form>

          {/* Filter by Date (Bonus) */}
          <div className="mt-6 bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Filter size={20} />
              Attendance Records
            </h3>
            <div className="flex flex-wrap gap-3 items-end mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Filter by Date
                </label>
                <input
                  type="date"
                  value={filterDate}
                  onChange={e => setFilterDate(e.target.value)}
                  className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              {filterDate && (
                <button
                  onClick={() => setFilterDate("")}
                  className="px-4 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Clear Filter
                </button>
              )}
            </div>

            {recordsLoading ? (
              <Loader />
            ) : records.length === 0 ? (
              <EmptyState message="No attendance records found." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="text-left px-5 py-3 font-semibold text-gray-600">
                        Date
                      </th>
                      <th className="text-left px-5 py-3 font-semibold text-gray-600">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map(rec => (
                      <tr
                        key={rec.date}
                        className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                      >
                        <td className="px-5 py-3 text-gray-700">{rec.date}</td>
                        <td className="px-5 py-3">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                              rec.status === "Present"
                                ? "bg-green-50 text-green-700"
                                : "bg-red-50 text-red-700"
                            }`}
                          >
                            {rec.status === "Present" ? (
                              <UserCheck size={14} />
                            ) : (
                              <UserX size={14} />
                            )}
                            {rec.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

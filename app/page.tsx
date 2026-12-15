"use client";

import { useEffect, useState } from "react";

type Employee = {
  id: number;
  name: string;
  email: string;
  department: string;
  role: string;
  salary: number;
};

type LeaveRequest = {
  id: number;
  name: string;
  type: string;
  days: number;
  status: string;
};

type Log = {
  id: number;
  action: string;
  date: string;
};

const initialEmployees: Employee[] = [
  {
    id: 1,
    name: "Rahul Kumar",
    email: "rahul@peoplecore.com",
    department: "IT",
    role: "Developer",
    salary: 45000,
  },
  {
    id: 2,
    name: "Priya Sharma",
    email: "priya@peoplecore.com",
    department: "HR",
    role: "HR Manager",
    salary: 55000,
  },
  {
    id: 3,
    name: "Amit Singh",
    email: "amit@peoplecore.com",
    department: "Finance",
    role: "Accountant",
    salary: 40000,
  },
];

const departments = ["IT", "HR", "Finance", "Marketing"];

export default function Home() {
  const [section, setSection] = useState("Dashboard");
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([
    {
      id: 1,
      name: "Rahul Kumar",
      type: "Casual Leave",
      days: 2,
      status: "Pending",
    },
  ]);
  const [attendance, setAttendance] = useState<number[]>([1, 2]);
  const [logs, setLogs] = useState<Log[]>([]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [department, setDepartment] = useState("IT");
  const [salary, setSalary] = useState("30000");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [leaveName, setLeaveName] = useState("");
  const [leaveType, setLeaveType] = useState("Casual Leave");
  const [leaveDays, setLeaveDays] = useState("1");

  useEffect(() => {
    try {
      const e = localStorage.getItem("pc_employees");
      const l = localStorage.getItem("pc_leaves");
      const a = localStorage.getItem("pc_attendance");
      const g = localStorage.getItem("pc_logs");

      if (e) setEmployees(JSON.parse(e));
      if (l) setLeaves(JSON.parse(l));
      if (a) setAttendance(JSON.parse(a));
      if (g) setLogs(JSON.parse(g));
    } catch {
      console.error("Could not load saved data");
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("pc_employees", JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem("pc_leaves", JSON.stringify(leaves));
  }, [leaves]);

  useEffect(() => {
    localStorage.setItem("pc_attendance", JSON.stringify(attendance));
  }, [attendance]);

  useEffect(() => {
    localStorage.setItem("pc_logs", JSON.stringify(logs));
  }, [logs]);

  const menu = [
    "Dashboard",
    "Employees",
    "Attendance",
    "Leave",
    "Departments",
    "Shifts",
    "Payroll",
    "Performance",
    "Audit Logs",
  ];

  function addLog(action: string) {
    const entry: Log = {
      id: Date.now(),
      action,
      date: new Date().toLocaleString(),
    };
    setLogs((old) => [entry, ...old]);
  }

  function resetForm() {
    setName("");
    setEmail("");
    setRole("");
    setDepartment("IT");
    setSalary("30000");
    setEditingId(null);
    setShowForm(false);
  }

  function saveEmployee(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (editingId !== null) {
      setEmployees((old) =>
        old.map((employee) =>
          employee.id === editingId
            ? {
                ...employee,
                name,
                email,
                role,
                department,
                salary: Number(salary),
              }
            : employee,
        ),
      );
      addLog("Updated employee: " + name);
    } else {
      setEmployees((old) => [
        ...old,
        {
          id: Date.now(),
          name,
          email,
          role,
          department,
          salary: Number(salary),
        },
      ]);
      addLog("Added employee: " + name);
    }

    resetForm();
  }

  function editEmployee(employee: Employee) {
    setName(employee.name);
    setEmail(employee.email);
    setRole(employee.role);
    setDepartment(employee.department);
    setSalary(String(employee.salary));
    setEditingId(employee.id);
    setShowForm(true);
  }

  function deleteEmployee(employee: Employee) {
    if (!window.confirm("Delete " + employee.name + "?")) return;

    setEmployees((old) => old.filter((item) => item.id !== employee.id));
    setAttendance((old) => old.filter((id) => id !== employee.id));
    addLog("Deleted employee: " + employee.name);
  }

  function toggleAttendance(id: number) {
    const wasPresent = attendance.includes(id);

    setAttendance((old) =>
      wasPresent ? old.filter((item) => item !== id) : [...old, id],
    );

    const employee = employees.find((item) => item.id === id);
    addLog(
      (wasPresent ? "Marked absent: " : "Marked present: ") +
        (employee?.name || "Employee"),
    );
  }

  function applyLeave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLeaves((old) => [
      ...old,
      {
        id: Date.now(),
        name: leaveName,
        type: leaveType,
        days: Number(leaveDays),
        status: "Pending",
      },
    ]);

    addLog("Leave application submitted by: " + leaveName);
    setLeaveName("");
    setLeaveDays("1");
  }

  function updateLeave(id: number, status: string) {
    const leave = leaves.find((item) => item.id === id);
    setLeaves((old) =>
      old.map((item) => (item.id === id ? { ...item, status } : item)),
    );
    addLog(status + " leave request: " + (leave?.name || ""));
  }

  const totalSalary = employees.reduce(
    (sum, employee) => sum + employee.salary,
    0,
  );

  const filteredEmployees = employees.filter((employee) =>
    (
      employee.name +
      " " +
      employee.email +
      " " +
      employee.department +
      " " +
      employee.role
    )
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const presentCount = attendance.filter((id) =>
    employees.some((employee) => employee.id === id),
  ).length;

  function heading(title: string, subtitle: string) {
    return (
      <div className="mb-6">
        <h3 className="text-xl font-bold">{title}</h3>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900 md:flex">
      <aside className="bg-slate-950 p-6 text-white md:min-h-screen md:w-64">
        <h1 className="text-2xl font-bold">PeopleCore</h1>
        <p className="mb-8 mt-2 text-sm text-slate-400">HR Management System</p>

        {menu.map((item) => (
          <button
            key={item}
            onClick={() => {
              setSection(item);
              setShowForm(false);
            }}
            className={`mb-2 block w-full rounded-lg px-4 py-3 text-left ${
              section === item ? "bg-blue-600" : "hover:bg-slate-800"
            }`}
          >
            {item}
          </button>
        ))}
      </aside>

      <section className="min-w-0 flex-1 p-6 md:p-8">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-3xl font-bold">{section}</h2>
            <p className="mt-2 text-slate-500">
              PeopleCore Workforce Management
            </p>
          </div>
          <span className="rounded-lg bg-white px-4 py-3 shadow-sm">
            Administrator
          </span>
        </header>

        {section === "Dashboard" && (
          <>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["Total Employees", employees.length],
                ["Present Today", presentCount],
                [
                  "Pending Leaves",
                  leaves.filter((l) => l.status === "Pending").length,
                ],
                ["Departments", departments.length],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-white p-6 shadow-sm">
                  <p className="text-sm text-slate-500">{label}</p>
                  <h3 className="mt-3 text-3xl font-bold">{value}</h3>
                </div>
              ))}
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <div className="rounded-xl bg-white p-6 shadow-sm">
                {heading("Recent Employees", "Latest employee records")}
                {employees.slice(-5).map((employee) => (
                  <div key={employee.id} className="border-b py-3">
                    <p className="font-semibold">{employee.name}</p>
                    <p className="text-sm text-slate-500">
                      {employee.role} · {employee.department}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-white p-6 shadow-sm">
                {heading("Attendance Summary", "Today's attendance")}
                <p className="text-4xl font-bold text-green-600">
                  {presentCount}/{employees.length}
                </p>
              </div>
            </div>
          </>
        )}

        {section === "Employees" && (
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {heading(
                "Employee Directory",
                "Add, edit, search and remove employees",
              )}
              <button
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                }}
                className="rounded-lg bg-blue-600 px-5 py-3 text-white"
              >
                + Add Employee
              </button>
            </div>

            {showForm && (
              <form
                onSubmit={saveEmployee}
                className="mb-8 grid gap-4 sm:grid-cols-2"
              >
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="rounded-lg border p-3"
                />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  className="rounded-lg border p-3"
                />
                <input
                  required
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="Job Role"
                  className="rounded-lg border p-3"
                />
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="rounded-lg border p-3"
                >
                  {departments.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
                <input
                  required
                  type="number"
                  min="0"
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  placeholder="Monthly Salary"
                  className="rounded-lg border p-3"
                />
                <div className="flex gap-2">
                  <button className="flex-1 rounded-lg bg-green-600 p-3 text-white">
                    {editingId !== null ? "Update Employee" : "Save Employee"}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-lg bg-slate-200 px-4"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employee, department, role or email..."
              className="mb-5 w-full rounded-lg border p-3"
            />

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b text-sm text-slate-500">
                    <th className="p-3">Name</th>
                    <th className="p-3">Department</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Salary</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map((employee) => (
                    <tr key={employee.id} className="border-b">
                      <td className="p-3">
                        <p className="font-semibold">{employee.name}</p>
                        <p className="text-xs text-slate-500">
                          {employee.email}
                        </p>
                      </td>
                      <td className="p-3">{employee.department}</td>
                      <td className="p-3">{employee.role}</td>
                      <td className="p-3">
                        ₹{employee.salary.toLocaleString("en-IN")}
                      </td>
                      <td className="p-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => editEmployee(employee)}
                            className="rounded bg-blue-100 px-3 py-2 text-blue-700"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteEmployee(employee)}
                            className="rounded bg-red-100 px-3 py-2 text-red-700"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredEmployees.length === 0 && (
                <p className="p-5 text-center text-slate-500">
                  No employees found.
                </p>
              )}
            </div>
          </div>
        )}

        {section === "Attendance" && (
          <div className="rounded-xl bg-white p-6 shadow-sm">
            {heading("Daily Attendance", "Mark employees present or absent")}
            {employees.map((employee) => (
              <div
                key={employee.id}
                className="flex justify-between gap-3 border-b py-4"
              >
                <div>
                  <p className="font-semibold">{employee.name}</p>
                  <p className="text-sm text-slate-500">
                    {employee.department}
                  </p>
                </div>
                <button
                  onClick={() => toggleAttendance(employee.id)}
                  className={`rounded-lg px-4 py-2 text-white ${attendance.includes(employee.id) ? "bg-green-600" : "bg-blue-600"}`}
                >
                  {attendance.includes(employee.id)
                    ? "Present ✓"
                    : "Mark Present"}
                </button>
              </div>
            ))}
          </div>
        )}

        {section === "Leave" && (
          <div className="rounded-xl bg-white p-6 shadow-sm">
            {heading("Leave Management", "Submit and review leave requests")}
            <form
              onSubmit={applyLeave}
              className="mb-8 grid gap-3 sm:grid-cols-2"
            >
              <input
                required
                value={leaveName}
                onChange={(e) => setLeaveName(e.target.value)}
                placeholder="Employee name"
                className="rounded-lg border p-3"
              />
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value)}
                className="rounded-lg border p-3"
              >
                <option>Casual Leave</option>
                <option>Sick Leave</option>
                <option>Annual Leave</option>
              </select>
              <input
                required
                type="number"
                min="1"
                value={leaveDays}
                onChange={(e) => setLeaveDays(e.target.value)}
                className="rounded-lg border p-3"
              />
              <button className="rounded-lg bg-blue-600 p-3 text-white">
                Submit Leave Request
              </button>
            </form>

            {leaves.map((leave) => (
              <div
                key={leave.id}
                className="flex flex-wrap items-center justify-between gap-3 border-b py-4"
              >
                <div>
                  <p className="font-semibold">{leave.name}</p>
                  <p className="text-sm text-slate-500">
                    {leave.type} · {leave.days} day(s)
                  </p>
                  <p className="font-semibold">{leave.status}</p>
                </div>
                {leave.status === "Pending" && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => updateLeave(leave.id, "Approved")}
                      className="rounded-lg bg-green-600 px-3 py-2 text-white"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => updateLeave(leave.id, "Rejected")}
                      className="rounded-lg bg-red-600 px-3 py-2 text-white"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {section === "Departments" && (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {departments.map((d) => (
              <div key={d} className="rounded-xl bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold">{d}</h3>
                <p className="mt-3 text-slate-500">
                  {employees.filter((e) => e.department === d).length} employees
                </p>
              </div>
            ))}
          </div>
        )}

        {section === "Shifts" && (
          <div className="rounded-xl bg-white p-6 shadow-sm">
            {heading("Shift Management", "Example shift schedules")}
            {[
              ["Morning Shift", "09:00 AM – 05:00 PM"],
              ["Evening Shift", "02:00 PM – 10:00 PM"],
              ["Night Shift", "10:00 PM – 06:00 AM"],
            ].map(([shift, time]) => (
              <div key={shift} className="flex justify-between border-b py-4">
                <span className="font-semibold">{shift}</span>
                <span className="text-slate-500">{time}</span>
              </div>
            ))}
          </div>
        )}

        {section === "Payroll" && (
          <div className="rounded-xl bg-white p-6 shadow-sm">
            {heading("Payroll Overview", "Basic monthly salary summary")}
            <p className="text-4xl font-bold text-green-600">
              ₹{totalSalary.toLocaleString("en-IN")}
            </p>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b text-slate-500">
                    <th className="p-3">Employee</th>
                    <th className="p-3">Department</th>
                    <th className="p-3">Monthly Salary</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((e) => (
                    <tr key={e.id} className="border-b">
                      <td className="p-3">{e.name}</td>
                      <td className="p-3">{e.department}</td>
                      <td className="p-3">
                        ₹{e.salary.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-sm text-slate-500">
              Basic salary overview only; statutory payroll calculations are not
              implemented.
            </p>
          </div>
        )}

        {section === "Performance" && (
          <div className="rounded-xl bg-white p-6 shadow-sm">
            {heading("Performance Reviews", "Employee review tracking")}
            {employees.map((employee) => (
              <div key={employee.id} className="border-b py-4">
                <p className="font-semibold">{employee.name}</p>
                <p className="text-sm text-slate-500">
                  {employee.role} · {employee.department}
                </p>
                <span className="mt-2 inline-block rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700">
                  Review Pending
                </span>
              </div>
            ))}
          </div>
        )}

        {section === "Audit Logs" && (
          <div className="rounded-xl bg-white p-6 shadow-sm">
            {heading("Audit Logs", "Recent actions recorded in this browser")}
            {logs.length === 0 ? (
              <p className="text-slate-500">
                No actions recorded yet. Add or update an employee to begin.
              </p>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="border-b py-4">
                  <p className="font-semibold">{log.action}</p>
                  <p className="mt-1 text-sm text-slate-500">{log.date}</p>
                </div>
              ))
            )}
          </div>
        )}

        <footer className="mt-8 text-center text-sm text-slate-400">
          PeopleCore HRMS · Workforce Management Platform
        </footer>
      </section>
    </main>
  );
}

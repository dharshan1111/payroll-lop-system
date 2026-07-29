import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";
import AppLayout from "../../components/AppLayout";
import { useToast } from "../../context/ToastContext";
import { useConfirm } from "../../context/ConfirmContext";

const emptyEmployee = {
    name: "",
    email: "",
    pass: "",
    role: "",
    department: "",
    salary: "",
};

function Employee() {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const navigate = useNavigate();
    const toast = useToast();
    const confirm = useConfirm();

    const [employee, setEmployee] = useState(emptyEmployee);
    const [isEdit, setIsEdit] = useState(false);
    const [editId, setEditId] = useState(null);
    const [saving, setSaving] = useState(false);

    const loadEmployees = async () => {
        setLoading(true);
        try {
            const response = await api.get("/api/getAll");
            setEmployees(response.data);
        } catch (error) {
            console.log(error);
            toast.error("Unable to load employees");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        loadEmployees();
    }, []);

    const handleChange = (e) => {
        setEmployee({
            ...employee,
            [e.target.name]: e.target.value,
        });
    };

    const resetForm = () => {
        setEmployee(emptyEmployee);
        setIsEdit(false);
        setEditId(null);
    };

    const validate = () => {
        if (!employee.name || !employee.email || !employee.department || !employee.role || !employee.salary) {
            toast.warning("Please fill in every field");
            return false;
        }
        if (!isEdit && !employee.pass) {
            toast.warning("Set a password for the new employee");
            return false;
        }
        return true;
    };

    const addEmployee = async () => {
        if (!validate()) return;
        setSaving(true);
        try {
            await api.post("/api/insert", employee);
            toast.success("Employee added successfully");
            loadEmployees();
            resetForm();
            document.getElementById("employeeModalClose")?.click();
        } catch (error) {
            console.log(error);
            toast.error("Unable to add employee");
        } finally {
            setSaving(false);
        }
    };

    const deleteEmployee = async (id, name) => {
        const ok = await confirm({
            title: "Delete employee?",
            message: `${name || "This employee"} will be permanently removed from the system.`,
            confirmLabel: "Delete",
        });
        if (!ok) return;

        try {
            await api.delete(`/api/delete/${id}`);
            toast.success("Employee deleted");
            loadEmployees();
        } catch (error) {
             console.log("Full Error:", error);
        console.log("Response:", error.response);
        console.log("Status:", error.response?.status);
        console.log("Data:", error.response?.data);
        console.log("Headers:", error.response?.headers);

        toast.error("Unable to delete employee");
        }
    };

    const editEmployee = (emp) => {
        setIsEdit(true);
        setEditId(emp.id);

        setEmployee({
            name: emp.name,
            email: emp.email,
            pass: "",
            role: emp.role,
            department: emp.department,
            salary: emp.salary,
        });
    };

    const updateEmployee = async () => {
        if (!validate()) return;
        setSaving(true);
        try {
            await api.put(`/api/update/${editId}`, employee);
            toast.success("Employee updated");
            loadEmployees();
            resetForm();
            document.getElementById("employeeModalClose")?.click();
        } catch (error) {
            console.log(error);
            toast.error("Unable to update employee");
        } finally {
            setSaving(false);
        }
    };

    const filtered = useMemo(() => {
        const q = search.toLowerCase();
        return employees.filter(
            (e) =>
                e.name?.toLowerCase().includes(q) ||
                e.email?.toLowerCase().includes(q) ||
                e.department?.toLowerCase().includes(q)
        );
    }, [employees, search]);

    return (
        <AppLayout
            title="Employees"
            subtitle={`${employees.length} employee${employees.length === 1 ? "" : "s"} on record`}
            actions={
                <button
                    className="btn btn-primary"
                    data-bs-toggle="modal"
                    data-bs-target="#employeeModal"
                    onClick={resetForm}
                >
                    <i className="bi bi-person-plus-fill me-2"></i>
                    Add Employee
                </button>
            }
        >
            <div className="surface surface-pad mb-3">
                <div className="row g-3 align-items-end">
                    <div className="col-md-5">
                        <label className="form-label">Search</label>
                        <div className="search-box">
                            <i className="bi bi-search"></i>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search by name, email, or department"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="table-wrap">
                {loading ? (
                    <div className="loading-block">
                        <span className="spinner-dot"></span> Loading employees…
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="empty-state">
                        <i className="bi bi-people"></i>
                        <div className="empty-title">No employees found</div>
                        <div className="empty-sub">
                            {search ? "Try a different search term." : "Add your first employee to get started."}
                        </div>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Department</th>
                                    <th>Salary</th>
                                    <th>Role</th>
                                    <th style={{ textAlign: "right" }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((emp) => (
                                    <tr key={emp.id}>
                                        <td className="num-cell">#{emp.id}</td>
                                        <td className="fw-semibold text-dark">{emp.name}</td>
                                        <td>{emp.email}</td>
                                        <td>{emp.department}</td>
                                        <td className="num-cell">₹ {Number(emp.salary).toLocaleString("en-IN")}</td>
                                        <td>
                                            <span className={`pill ${emp.role === "Admin" ? "pill-info" : "pill-neutral"}`}>
                                                {emp.role}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="d-flex justify-content-end gap-2">
                                                <button
                                                    className="icon-btn"
                                                    title="View"
                                                    onClick={() => navigate(`/employee/${emp.id}`)}
                                                >
                                                    <i className="bi bi-eye"></i>
                                                </button>
                                                <button
                                                    className="icon-btn"
                                                    title="Edit"
                                                    data-bs-toggle="modal"
                                                    data-bs-target="#employeeModal"
                                                    onClick={() => editEmployee(emp)}
                                                >
                                                    <i className="bi bi-pencil"></i>
                                                </button>
                                                <button
                                                    className="icon-btn"
                                                    title="Delete"
                                                    style={{ color: "var(--danger)" }}
                                                    onClick={() => deleteEmployee(emp.id, emp.name)}
                                                >
                                                    <i className="bi bi-trash"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal */}
            <div className="modal fade" id="employeeModal" tabIndex="-1">
                <div className="modal-dialog">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title">
                                {isEdit ? "Update Employee" : "Add Employee"}
                            </h5>
                            <button
                                id="employeeModalClose"
                                className="btn-close"
                                data-bs-dismiss="modal"
                            ></button>
                        </div>

                        <div className="modal-body">
                            <div className="mb-3">
                                <label className="form-label">Full name</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Jane Doe"
                                    name="name"
                                    value={employee.name}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Email</label>
                                <input
                                    type="email"
                                    className="form-control"
                                    placeholder="jane@company.com"
                                    name="email"
                                    value={employee.email}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">
                                    Password {isEdit && <span className="text-muted fw-normal">(leave blank to keep current)</span>}
                                </label>
                                <input
                                    type="password"
                                    className="form-control"
                                    placeholder={isEdit ? "••••••••" : "Set a password"}
                                    name="pass"
                                    value={employee.pass}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Department</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Engineering"
                                    name="department"
                                    value={employee.department}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="row">
                                <div className="col-6 mb-3">
                                    <label className="form-label">Role</label>
                                    <select
                                        className="form-select"
                                        name="role"
                                        value={employee.role}
                                        onChange={handleChange}
                                    >
                                        <option value="">Select Role</option>
                                        <option value="Admin">Admin</option>
                                        <option value="User">User</option>
                                    </select>
                                </div>

                                <div className="col-6 mb-3">
                                    <label className="form-label">Monthly salary</label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        placeholder="50000"
                                        name="salary"
                                        value={employee.salary}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn btn-light"
                                data-bs-dismiss="modal"
                                onClick={resetForm}
                            >
                                Cancel
                            </button>

                            <button
                                className="btn btn-primary"
                                onClick={isEdit ? updateEmployee : addEmployee}
                                disabled={saving}
                            >
                                {saving ? "Saving…" : isEdit ? "Update Employee" : "Save Employee"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

export default Employee;

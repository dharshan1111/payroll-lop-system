import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import AppLayout from "../../components/AppLayout";
import { useToast } from "../../context/ToastContext";

const MONTHS = [
    { value: "", label: "All months" },
    { value: "01", label: "January" },
    { value: "02", label: "February" },
    { value: "03", label: "March" },
    { value: "04", label: "April" },
    { value: "05", label: "May" },
    { value: "06", label: "June" },
    { value: "07", label: "July" },
    { value: "08", label: "August" },
    { value: "09", label: "September" },
    { value: "10", label: "October" },
    { value: "11", label: "November" },
    { value: "12", label: "December" },
];

function statusPill(status) {
    const s = (status || "").toLowerCase();
    if (s === "approved") return "pill-success";
    if (s === "pending") return "pill-warning";
    if (s === "rejected") return "pill-danger";
    return "pill-neutral";
}

const emptyLeave = { leaveDate: "", reason: "" };

function Leave() {
    const role = localStorage.getItem("role");
    const toast = useToast();

    const [leave, setLeave] = useState(emptyLeave);
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState(false);
    const [actingId, setActingId] = useState(null);
    const [monthFilter, setMonthFilter] = useState("");

    const loadMyLeaves = async () => {
        setLoading(true);
        try {
            const response = await api.get("/leave/my");
            setLeaves(response.data);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    const loadAllLeaves = async () => {
        setLoading(true);
        try {
            const response = await api.get("/leave/all");
            setLeaves(response.data);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (role === "Admin") {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            loadAllLeaves();
        } else {
            loadMyLeaves();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleChange = (e) => {
        setLeave({ ...leave, [e.target.name]: e.target.value });
    };

    const applyLeave = async () => {
        if (!leave.leaveDate || !leave.reason) {
            toast.warning("Pick a date and add a reason");
            return;
        }
        setApplying(true);
        try {
            const response = await api.post("/leave/apply", leave);
            toast.success(response.data);
            loadMyLeaves();
            setLeave(emptyLeave);
        } catch (error) {
            console.log(error);
            toast.error("Unable to apply for leave");
        } finally {
            setApplying(false);
        }
    };

    const approveLeave = async (id) => {
        setActingId(id);
        try {
            await api.put(`/leave/approve/${id}`);
            toast.success("Leave approved");
            loadAllLeaves();
        } catch (error) {
            console.log(error);
            toast.error("Unable to approve leave");
        } finally {
            setActingId(null);
        }
    };

    const rejectLeave = async (id) => {
        setActingId(id);
        try {
            await api.put(`/leave/reject/${id}`);
            toast.success("Leave rejected");
            loadAllLeaves();
        } catch (error) {
            console.log(error);
            toast.error("Unable to reject leave");
        } finally {
            setActingId(null);
        }
    };

    const filteredLeaves = useMemo(
        () =>
            monthFilter
                ? leaves.filter((item) => item.leaveDate?.slice(5, 7) === monthFilter)
                : leaves,
        [leaves, monthFilter]
    );

    return (
        <AppLayout
            title="Leave"
            subtitle={role === "Admin" ? "Review and action leave requests" : "Apply for leave and track your requests"}
        >
            {role !== "Admin" && (
                <div className="surface surface-pad mb-4">
                    <div className="section-title">Apply for leave</div>
                    <div className="section-sub">Submit a request for admin approval.</div>

                    <div className="row g-3">
                        <div className="col-md-4">
                            <label className="form-label">Leave date</label>
                            <input
                                type="date"
                                className="form-control"
                                name="leaveDate"
                                value={leave.leaveDate}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="col-md-6">
                            <label className="form-label">Reason</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="e.g. Family function"
                                name="reason"
                                value={leave.reason}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="col-md-2 d-flex align-items-end">
                            <button
                                className="btn btn-primary w-100"
                                onClick={applyLeave}
                                disabled={applying}
                            >
                                {applying ? "Sending…" : "Apply"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="table-wrap">
                <div
                    className="p-3 px-4 d-flex align-items-center justify-content-between flex-wrap gap-2"
                    style={{ borderBottom: "1px solid var(--slate-100)" }}
                >
                    <div className="section-title mb-0">
                        {role === "Admin" ? "All leave requests" : "My leave history"}
                    </div>
                    <div className="d-flex align-items-center gap-2">
                        <label className="form-label mb-0 text-muted" style={{ fontSize: 12.5 }}>
                            Filter by month
                        </label>
                        <select
                            className="form-select form-select-sm"
                            style={{ width: 150 }}
                            value={monthFilter}
                            onChange={(e) => setMonthFilter(e.target.value)}
                        >
                            {MONTHS.map((m) => (
                                <option key={m.value} value={m.value}>
                                    {m.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="loading-block">
                        <span className="spinner-dot"></span> Loading leave records…
                    </div>
                ) : leaves.length === 0 ? (
                    <div className="empty-state">
                        <i className="bi bi-file-earmark-text"></i>
                        <div className="empty-title">No leave records</div>
                        <div className="empty-sub">
                            {role === "Admin" ? "No requests have been submitted yet." : "Apply for leave using the form above."}
                        </div>
                    </div>
                ) : filteredLeaves.length === 0 ? (
                    <div className="empty-state">
                        <i className="bi bi-file-earmark-text"></i>
                        <div className="empty-title">No leave records in {MONTHS.find((m) => m.value === monthFilter)?.label}</div>
                        <div className="empty-sub">Try a different month, or clear the filter.</div>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    {role === "Admin" && <th>Employee</th>}
                                    <th>Date</th>
                                    <th>Reason</th>
                                    <th>Status</th>
                                    {role === "Admin" && <th style={{ textAlign: "right" }}>Action</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {filteredLeaves.map((item) => (
                                    <tr key={item.id}>
                                        {role === "Admin" && <td>{item.employee?.name}</td>}
                                        <td>{item.leaveDate}</td>
                                        <td>{item.reason}</td>
                                        <td>
                                            <span className={`pill ${statusPill(item.status)}`}>
                                                {item.status}
                                            </span>
                                        </td>
                                        {role === "Admin" && (
                                            <td>
                                                {item.status === "Pending" ? (
                                                    <div className="d-flex justify-content-end gap-2">
                                                        <button
                                                            className="btn btn-soft-success btn-sm"
                                                            onClick={() => approveLeave(item.id)}
                                                            disabled={actingId === item.id}
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            className="btn btn-soft-danger btn-sm"
                                                            onClick={() => rejectLeave(item.id)}
                                                            disabled={actingId === item.id}
                                                        >
                                                            Reject
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="text-end text-muted">—</div>
                                                )}
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

export default Leave;
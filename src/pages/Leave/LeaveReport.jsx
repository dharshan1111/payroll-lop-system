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
    const s = (status || "").trim().toLowerCase();
    if (s === "approved") return "pill-success";
    if (s === "pending") return "pill-warning";
    if (s === "rejected") return "pill-danger";
    return "pill-neutral";
}

function LeaveReport() {
    const [leaves, setLeaves] = useState([]);
    const [search, setSearch] = useState("");
    const [monthFilter, setMonthFilter] = useState("");
    const [loading, setLoading] = useState(true);
    const toast = useToast();

    const loadLeaves = async () => {
        setLoading(true);
        try {
            const response = await api.get("/leave/all");
            setLeaves(response.data);
        } catch (error) {
            console.log(error);
            toast.error("Unable to load leave records");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        loadLeaves();
    }, []);

    const filtered = useMemo(
        () =>
            leaves.filter((leave) =>
                leave.employee?.name?.toLowerCase().includes(search.toLowerCase())
            ),
        [leaves, search]
    );

    const filteredByMonth = useMemo(
        () =>
            monthFilter
                ? filtered.filter((leave) => leave.leaveDate?.slice(5, 7) === monthFilter)
                : filtered,
        [filtered, monthFilter]
    );

    const approved = filteredByMonth.filter((l) => l.status?.toLowerCase() === "approved").length;
    const pending = filteredByMonth.filter((l) => l.status?.toLowerCase() === "pending").length;
    const rejected = filteredByMonth.filter((l) => l.status?.toLowerCase() === "rejected").length;

    return (
        <AppLayout title="Leave Report" subtitle="All leave requests across the organization">
            <div className="kpi-grid">
                <div className="kpi-card">
                    <div className="kpi-icon blue">
                        <i className="bi bi-list-check"></i>
                    </div>
                    <div>
                        <div className="kpi-label">Total Records</div>
                        <div className="kpi-value">{filteredByMonth.length}</div>
                    </div>
                </div>
                <div className="kpi-card">
                    <div className="kpi-icon green">
                        <i className="bi bi-check-circle"></i>
                    </div>
                    <div>
                        <div className="kpi-label">Approved</div>
                        <div className="kpi-value">{approved}</div>
                    </div>
                </div>
                <div className="kpi-card">
                    <div className="kpi-icon amber">
                        <i className="bi bi-hourglass-split"></i>
                    </div>
                    <div>
                        <div className="kpi-label">Pending</div>
                        <div className="kpi-value">{pending}</div>
                    </div>
                </div>
                <div className="kpi-card">
                    <div className="kpi-icon navy">
                        <i className="bi bi-x-circle"></i>
                    </div>
                    <div>
                        <div className="kpi-label">Rejected</div>
                        <div className="kpi-value">{rejected}</div>
                    </div>
                </div>
            </div>

            <div className="surface surface-pad mb-3">
                <div className="row g-3">
                    <div className="col-md-4">
                        <label className="form-label">Search employee</label>
                        <div className="search-box">
                            <i className="bi bi-search"></i>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search by employee name…"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="col-md-3">
                        <label className="form-label">Filter by month</label>
                        <select
                            className="form-select"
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
            </div>

            <div className="table-wrap">
                {loading ? (
                    <div className="loading-block">
                        <span className="spinner-dot"></span> Loading leave records…
                    </div>
                ) : filteredByMonth.length === 0 ? (
                    <div className="empty-state">
                        <i className="bi bi-file-earmark-text"></i>
                        <div className="empty-title">No leave records found</div>
                        <div className="empty-sub">
                            {search || monthFilter
                                ? "Try a different search term or month."
                                : "No leave requests have been submitted yet."}
                        </div>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Employee</th>
                                    <th>Leave Date</th>
                                    <th>Reason</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredByMonth.map((leave) => (
                                    <tr key={leave.id}>
                                        <td className="num-cell">#{leave.id}</td>
                                        <td className="fw-semibold text-dark">{leave.employee?.name}</td>
                                        <td>{leave.leaveDate}</td>
                                        <td>{leave.reason}</td>
                                        <td>
                                            <span className={`pill ${statusPill(leave.status)}`}>
                                                {leave.status}
                                            </span>
                                        </td>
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

export default LeaveReport;
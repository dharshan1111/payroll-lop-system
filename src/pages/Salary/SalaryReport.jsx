import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import AppLayout from "../../components/AppLayout";
import { useToast } from "../../context/ToastContext";
import { downloadPayslip } from "../../utils/payslip";

const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

function inr(n) {
    return Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
}

// A month is only "completed" (and therefore has a valid salary report)
// if it fully occurred before the current month.
function isCompletedMonth(m, y) {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1; // JS months are 0-indexed
    return y < currentYear || (y === currentYear && m < currentMonth);
}

function SalaryReport() {
    const [salaryList, setSalaryList] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [unavailable, setUnavailable] = useState(false);
    const toast = useToast();

    const loadSalary = async () => {
        setLoading(true);

        // Don't even call the API for the current/future month — it will
        // always be rejected by the backend. Handle it up front so the UI
        // never shows stale data from a previous successful load.
        if (!isCompletedMonth(month, year)) {
            setSalaryList([]);
            setUnavailable(true);
            setLoading(false);
            return;
        }

        setUnavailable(false);

        try {
            const response = await api.get(`/salary/all?month=${month}&year=${year}`);
            setSalaryList(response.data);
        } catch (error) {
            console.log(error);
            // IMPORTANT: clear stale data on failure so the table doesn't
            // keep showing a previously loaded month's numbers under the
            // newly selected month/year.
            setSalaryList([]);
            toast.error(
                error?.response?.data?.message ||
                "Unable to load salary report"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        loadSalary();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const filteredSalary = useMemo(
        () =>
            salaryList.filter((salary) =>
                salary.employeeName?.toLowerCase().includes(search.toLowerCase())
            ),
        [salaryList, search]
    );

    const totalPayout = filteredSalary.reduce((sum, s) => sum + Number(s.finalSalary || 0), 0);
    const totalLop = filteredSalary.reduce((sum, s) => sum + Number(s.lopAmount || 0), 0);
    const totalLateDeduction = filteredSalary.reduce((sum, s) => sum + Number(s.lateDeductionAmount || 0), 0);

    const exportPDF = () => {
        if (filteredSalary.length === 0) {
            toast.warning("Nothing to export for this period");
            return;
        }

        const doc = new jsPDF();

        doc.setFontSize(18);
        doc.text("Salary Report", 75, 15);

        doc.setFontSize(12);
        doc.text("Month :", 14, 30);
        doc.rect(35, 25, 30, 8);
        doc.text(MONTHS[month - 1] || String(month), 40, 30);

        doc.text("Year :", 80, 30);
        doc.rect(95, 25, 30, 8);
        doc.text(String(year), 100, 30);

        autoTable(doc, {
            startY: 40,
            head: [[
                "Employee", "Salary", "Total Days", "Holidays",
                "Working Days", "Leave Days", "Per Day Salary",
                "LOP Amount", "Half Day (Late)", "Late Deduction", "Final Salary",
            ]],
            body: filteredSalary.map((salary) => [
                salary.employeeName,
                Number(salary.salary).toFixed(2),
                salary.totalDays,
                salary.holidayCount,
                salary.workingDays,
                salary.leaveCount,
                Number(salary.perDaySalary).toFixed(2),
                Number(salary.lopAmount).toFixed(2),
                salary.halfDayLateCount || 0,
                Number(salary.lateDeductionAmount || 0).toFixed(2),
                Number(salary.finalSalary).toFixed(2),
            ]),
            headStyles: { fillColor: [16, 29, 51] },
        });

        doc.save(`Salary_Report_${month}_${year}.pdf`);
    };

    return (
        <AppLayout
            title="Salary Report"
            subtitle="Payroll summary for every employee, for the selected month"
            actions={
                <button className="btn btn-outline-primary" onClick={exportPDF}>
                    <i className="bi bi-file-earmark-pdf me-2"></i>
                    Export PDF
                </button>
            }
        >
            <div className="kpi-grid">
                <div className="kpi-card">
                    <div className="kpi-icon blue">
                        <i className="bi bi-people-fill"></i>
                    </div>
                    <div>
                        <div className="kpi-label">Employees</div>
                        <div className="kpi-value">{filteredSalary.length}</div>
                    </div>
                </div>
                <div className="kpi-card">
                    <div className="kpi-icon green">
                        <i className="bi bi-wallet2"></i>
                    </div>
                    <div>
                        <div className="kpi-label">Total Payout</div>
                        <div className="kpi-value" style={{ fontSize: 19 }}>₹ {inr(totalPayout)}</div>
                    </div>
                </div>
                <div className="kpi-card">
                    <div className="kpi-icon amber">
                        <i className="bi bi-dash-circle"></i>
                    </div>
                    <div>
                        <div className="kpi-label">Total LOP</div>
                        <div className="kpi-value" style={{ fontSize: 19, color: "var(--danger)" }}>
                            ₹ {inr(totalLop)}
                        </div>
                    </div>
                </div>
                <div className="kpi-card">
                    <div className="kpi-icon amber">
                        <i className="bi bi-hourglass-split"></i>
                    </div>
                    <div>
                        <div className="kpi-label">Total Late Deduction</div>
                        <div className="kpi-value" style={{ fontSize: 19, color: "var(--danger)" }}>
                            ₹ {inr(totalLateDeduction)}
                        </div>
                    </div>
                </div>
            </div>

            <div className="surface surface-pad mb-3">
                <div className="row g-3 align-items-end">
                    <div className="col-md-2">
                        <label className="form-label">Month</label>
                        <select
                            className="form-select"
                            value={month}
                            onChange={(e) => setMonth(Number(e.target.value))}
                        >
                            {MONTHS.map((m, i) => {
                                const monthValue = i + 1;
                                const disabled = !isCompletedMonth(monthValue, year);
                                return (
                                    <option key={m} value={monthValue} disabled={disabled}>
                                        {m}{disabled ? "" : ""}
                                    </option>
                                );
                            })}
                        </select>
                    </div>

                    <div className="col-md-2">
                        <label className="form-label">Year</label>
                        <input
                            type="number"
                            className="form-control"
                            value={year}
                            onChange={(e) => setYear(Number(e.target.value))}
                        />
                    </div>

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

                    <div className="col-md-4">
                        <button className="btn btn-primary w-100" onClick={loadSalary} disabled={loading}>
                            {loading ? "Loading…" : (
                                <>
                                    <i className="bi bi-arrow-repeat me-2"></i>
                                    Refresh
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            <div className="table-wrap">
                {loading ? (
                    <div className="loading-block">
                        <span className="spinner-dot"></span> Loading salary report…
                    </div>
                ) : unavailable ? (
                    <div className="empty-state">
                        <i className="bi bi-hourglass-split"></i>
                        <div className="empty-title">Salary report not available yet</div>
                        <div className="empty-sub">
                            {MONTHS[month - 1]} {year} hasn't ended yet. The report will be
                            generated once the month is complete.
                        </div>
                    </div>
                ) : filteredSalary.length === 0 ? (
                    <div className="empty-state">
                        <i className="bi bi-file-earmark-excel"></i>
                        <div className="empty-title">No salary records found</div>
                        <div className="empty-sub">
                            {search ? "Try a different search term." : "Try a different month or year."}
                        </div>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Employee</th>
                                    <th>Salary</th>
                                    <th>Total Days</th>
                                    <th>Holidays</th>
                                    <th>Working Days</th>
                                    <th>Leave Days</th>
                                    <th>Per Day Salary</th>
                                    <th>LOP Amount</th>
                                    <th>Half Day (Late)</th>
                                    <th>Late Deduction</th>
                                    <th>Final Salary</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredSalary.map((salary, index) => (
                                    <tr key={index}>
                                        <td className="fw-semibold text-dark">{salary.employeeName}</td>
                                        <td className="num-cell">₹ {inr(salary.salary)}</td>
                                        <td className="num-cell">{salary.totalDays}</td>
                                        <td className="num-cell">{salary.holidayCount}</td>
                                        <td className="num-cell">{salary.workingDays}</td>
                                        <td className="num-cell">{salary.leaveCount}</td>
                                        <td className="num-cell">₹ {inr(salary.perDaySalary)}</td>
                                        <td className="num-cell" style={{ color: "var(--danger)" }}>
                                            − ₹ {inr(salary.lopAmount)}
                                        </td>
                                        <td className="num-cell">
                                            {salary.halfDayLateCount > 0 ? (
                                                <span className="pill pill-info">{salary.halfDayLateCount}</span>
                                            ) : (
                                                0
                                            )}
                                        </td>
                                        <td className="num-cell" style={{ color: "var(--danger)" }}>
                                            − ₹ {inr(salary.lateDeductionAmount)}
                                        </td>
                                        <td className="num-cell fw-bold" style={{ color: "var(--success)" }}>
                                            ₹ {inr(salary.finalSalary)}
                                        </td>
                                        <td>
                                            <button
                                                className="icon-btn"
                                                title="Download payslip"
                                                onClick={() => downloadPayslip(salary)}
                                            >
                                                <i className="bi bi-file-earmark-pdf"></i>
                                            </button>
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

export default SalaryReport;
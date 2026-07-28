import { useState } from "react";
import api from "../../api/axios";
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

function Salary() {
    const today = new Date();
    const [month, setMonth] = useState(today.getMonth() + 1);
    const [year, setYear] = useState(today.getFullYear());
    const [salary, setSalary] = useState(null);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const toast = useToast();

    const generateSalary = async () => {
        setLoading(true);
        setSearched(true);
        try {
            const response = await api.get(`/salary?month=${month}&year=${year}`);
            setSalary(response.data);
        } catch (error) {
            console.log(error);
            setSalary(null);
            toast.error("Unable to generate salary for that period");
        } finally {
            setLoading(false);
        }
    };

    const lopShare = salary && salary.salary ? (salary.lopAmount / salary.salary) * 100 : 0;

    return (
        <AppLayout title="Salary" subtitle="Generate your loss-of-pay adjusted salary for a given month">
            <div className="surface surface-pad mb-4">
                <div className="section-title">Select period</div>
                <div className="section-sub">Choose a month and year to calculate salary.</div>

                <div className="row g-3">
                    <div className="col-md-4">
                        <label className="form-label">Month</label>
                        <select
                            className="form-select"
                            value={month}
                            onChange={(e) => setMonth(Number(e.target.value))}
                        >
                            {MONTHS.map((m, i) => (
                                <option key={m} value={i + 1}>{m}</option>
                            ))}
                        </select>
                    </div>

                    <div className="col-md-4">
                        <label className="form-label">Year</label>
                        <input
                            type="number"
                            className="form-control"
                            value={year}
                            onChange={(e) => setYear(Number(e.target.value))}
                        />
                    </div>

                    <div className="col-md-4 d-flex align-items-end">
                        <button className="btn btn-primary w-100" onClick={generateSalary} disabled={loading}>
                            {loading ? "Calculating…" : (
                                <>
                                    <i className="bi bi-calculator me-2"></i>
                                    View Salary
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="loading-block">
                    <span className="spinner-dot"></span> Calculating salary…
                </div>
            ) : salary ? (
                <>
                    <div className="d-flex justify-content-end mb-3">
                        <button
                            className="btn btn-outline-primary"
                            onClick={() => downloadPayslip(salary)}
                        >
                            <i className="bi bi-file-earmark-pdf me-2"></i>
                            Download Payslip
                        </button>
                    </div>

                    <div className="kpi-grid">
                        <div className="kpi-card">
                            <div className="kpi-icon blue">
                                <i className="bi bi-cash-stack"></i>
                            </div>
                            <div>
                                <div className="kpi-label">Base Salary</div>
                                <div className="kpi-value">₹ {inr(salary.salary)}</div>
                            </div>
                        </div>

                        <div className="kpi-card">
                            <div className="kpi-icon amber">
                                <i className="bi bi-dash-circle"></i>
                            </div>
                            <div>
                                <div className="kpi-label">LOP Deduction</div>
                                <div className="kpi-value" style={{ color: "var(--danger)" }}>
                                    − ₹ {inr(salary.lopAmount)}
                                </div>
                            </div>
                        </div>

                        <div className="kpi-card">
                            <div className="kpi-icon green">
                                <i className="bi bi-wallet2"></i>
                            </div>
                            <div>
                                <div className="kpi-label">Final Salary</div>
                                <div className="kpi-value" style={{ color: "var(--success)" }}>
                                    ₹ {inr(salary.finalSalary)}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="row g-4">
                        <div className="col-lg-7">
                            <div className="table-wrap">
                                <div className="p-3 px-4" style={{ borderBottom: "1px solid var(--slate-100)" }}>
                                    <div className="section-title mb-0">Breakdown</div>
                                </div>
                                <table className="data-table">
                                    <tbody>
                                        <tr>
                                            <td className="fw-semibold text-dark">Employee</td>
                                            <td className="text-end">{salary.employeeName}</td>
                                        </tr>
                                        <tr>
                                            <td className="fw-semibold text-dark">Total days in month</td>
                                            <td className="text-end num-cell">{salary.totalDays}</td>
                                        </tr>
                                        <tr>
                                            <td className="fw-semibold text-dark">Holidays</td>
                                            <td className="text-end num-cell">{salary.holidayCount}</td>
                                        </tr>
                                        <tr>
                                            <td className="fw-semibold text-dark">Working days</td>
                                            <td className="text-end num-cell">{salary.workingDays}</td>
                                        </tr>
                                        <tr>
                                            <td className="fw-semibold text-dark">Approved leave (unpaid)</td>
                                            <td className="text-end num-cell">{salary.leaveCount}</td>
                                        </tr>
                                        <tr>
                                            <td className="fw-semibold text-dark">Per-day salary</td>
                                            <td className="text-end num-cell">₹ {inr(salary.perDaySalary)}</td>
                                        </tr>
                                        <tr>
                                            <td className="fw-semibold" style={{ color: "var(--danger)" }}>LOP amount</td>
                                            <td className="text-end num-cell" style={{ color: "var(--danger)" }}>
                                                − ₹ {inr(salary.lopAmount)}
                                            </td>
                                        </tr>
                                        <tr style={{ background: "var(--success-bg)" }}>
                                            <td className="fw-bold">Final salary</td>
                                            <td className="text-end num-cell fw-bold" style={{ color: "var(--success)" }}>
                                                ₹ {inr(salary.finalSalary)}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="col-lg-5">
                            <div className="surface surface-pad h-100">
                                <div className="section-title">Pay retained</div>
                                <div className="section-sub">Share of base salary kept after LOP deduction.</div>

                                <div className="d-flex align-items-baseline gap-2 mb-2">
                                    <div className="num" style={{ fontSize: 30, fontWeight: 700 }}>
                                        {(100 - lopShare).toFixed(1)}%
                                    </div>
                                    <div className="text-muted" style={{ fontSize: 12.5 }}>of base salary</div>
                                </div>

                                <div
                                    style={{
                                        height: 10,
                                        borderRadius: 999,
                                        background: "var(--danger-bg)",
                                        overflow: "hidden",
                                    }}
                                >
                                    <div
                                        style={{
                                            height: "100%",
                                            width: `${100 - lopShare}%`,
                                            background: "var(--success)",
                                            borderRadius: 999,
                                        }}
                                    ></div>
                                </div>

                                <div className="d-flex justify-content-between mt-2" style={{ fontSize: 12 }}>
                                    <span className="text-muted">
                                        <span style={{ color: "var(--success)" }}>●</span> Retained
                                    </span>
                                    <span className="text-muted">
                                        <span style={{ color: "var(--danger)" }}>●</span> LOP ({lopShare.toFixed(1)}%)
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            ) : searched ? (
                <div className="surface">
                    <div className="empty-state">
                        <i className="bi bi-file-earmark-excel"></i>
                        <div className="empty-title">No salary data for that period</div>
                        <div className="empty-sub">Try a different month or year.</div>
                    </div>
                </div>
            ) : (
                <div className="surface">
                    <div className="empty-state">
                        <i className="bi bi-cash-coin"></i>
                        <div className="empty-title">No salary generated yet</div>
                        <div className="empty-sub">Choose a month and year, then generate salary.</div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}

export default Salary;

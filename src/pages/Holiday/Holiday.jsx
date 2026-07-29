import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import AppLayout from "../../components/AppLayout";
import { useToast } from "../../context/ToastContext";
import { useConfirm } from "../../context/ConfirmContext";

const emptyHoliday = { reason: "", date: "" };

function Holiday() {
    const role = localStorage.getItem("role");
    const isAdmin = role === "Admin";

    const [holiday, setHoliday] = useState(emptyHoliday);
    const [holidays, setHolidays] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [yearFilter, setYearFilter] = useState("");

    const toast = useToast();
    const confirm = useConfirm();

    const loadHolidays = async () => {
        setLoading(true);
        try {
            const response = await api.get("/holiday/get");
            setHolidays(
                [...response.data].sort((a, b) =>
                    a.date > b.date ? 1 : -1
                )
            );
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadHolidays();
    }, []);

    const handleChange = (e) => {
        setHoliday({
            ...holiday,
            [e.target.name]: e.target.value,
        });
    };

    const addHoliday = async () => {
        if (!holiday.reason || !holiday.date) {
            toast.warning("Add a reason and a date");
            return;
        }

        setSaving(true);

        try {
            const response = await api.post("/holiday/add", holiday);
            toast.success(response.data);
            loadHolidays();
            setHoliday(emptyHoliday);
        } catch (error) {
            console.log(error);
            toast.error("Unable to add holiday");
        } finally {
            setSaving(false);
        }
    };

    const deleteHoliday = async (id, reason) => {
        const ok = await confirm({
            title: "Delete holiday?",
            message: `"${reason}" will be removed from the holiday calendar.`,
            confirmLabel: "Delete",
        });

        if (!ok) return;

        try {
            const response = await api.delete(`/holiday/delete/${id}`);
            toast.success(response.data);
            loadHolidays();
        } catch (error) {
            console.log(error);
            toast.error("Unable to delete holiday");
        }
    };

    const upcoming = holidays.filter(
        (h) => new Date(h.date) >= new Date(new Date().toDateString())
    );

    const yearOptions = useMemo(() => {
        const years = [
            ...new Set(
                holidays
                    .map((h) => h.date?.slice(0, 4))
                    .filter(Boolean)
            ),
        ];
        return years.sort();
    }, [holidays]);

    const filteredHolidays = useMemo(
        () =>
            yearFilter
                ? holidays.filter((h) => h.date?.startsWith(yearFilter))
                : holidays,
        [holidays, yearFilter]
    );

    return (
        <AppLayout
            title="Holidays"
            subtitle={`${upcoming.length} upcoming · ${holidays.length} total on the calendar`}
        >
            <div className="row g-4">

                {/* Admin Only Form */}
                {isAdmin && (
                    <div className="col-lg-4">
                        <div className="surface surface-pad">
                            <div className="section-title">
                                Add a holiday
                            </div>

                            <div className="section-sub">
                                Holidays reduce working days for payroll.
                            </div>

                            <div className="mb-3">
                                <label className="form-label">
                                    Reason
                                </label>

                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="e.g. Independence Day"
                                    name="reason"
                                    value={holiday.reason}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">
                                    Date
                                </label>

                                <input
                                    type="date"
                                    className="form-control"
                                    name="date"
                                    value={holiday.date}
                                    onChange={handleChange}
                                />
                            </div>

                            <button
                                className="btn btn-primary w-100"
                                onClick={addHoliday}
                                disabled={saving}
                            >
                                {saving ? (
                                    "Saving..."
                                ) : (
                                    <>
                                        <i className="bi bi-plus-lg me-2"></i>
                                        Add Holiday
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                )}

                {/* Holiday Table */}
                <div className={isAdmin ? "col-lg-8" : "col-lg-12"}>
                    <div className="table-wrap">

                        <div
                            className="p-3 px-4 d-flex justify-content-between align-items-center flex-wrap gap-2"
                            style={{
                                borderBottom:
                                    "1px solid var(--slate-100)",
                            }}
                        >
                            <div className="section-title mb-0">
                                Holiday Calendar
                            </div>

                            <div className="d-flex align-items-center gap-2">
                                <label
                                    className="form-label mb-0 text-muted"
                                    style={{ fontSize: 12 }}
                                >
                                    Filter by year
                                </label>

                                <select
                                    className="form-select form-select-sm"
                                    style={{ width: 140 }}
                                    value={yearFilter}
                                    onChange={(e) =>
                                        setYearFilter(e.target.value)
                                    }
                                >
                                    <option value="">
                                        All years
                                    </option>

                                    {yearOptions.map((y) => (
                                        <option key={y} value={y}>
                                            {y}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {loading ? (
                            <div className="loading-block">
                                Loading Holidays...
                            </div>
                        ) : filteredHolidays.length === 0 ? (
                            <div className="empty-state">
                                <i className="bi bi-calendar2-heart"></i>

                                <div className="empty-title">
                                    No Holidays Found
                                </div>
                            </div>
                        ) : (
                            <div className="table-responsive">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>Reason</th>
                                            <th>Date</th>

                                            {isAdmin && (
                                                <th
                                                    style={{
                                                        textAlign:
                                                            "right",
                                                    }}
                                                >
                                                    Action
                                                </th>
                                            )}
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filteredHolidays.map((item) => (
                                            <tr key={item.id}>
                                                <td className="fw-semibold text-dark">
                                                    {item.reason}
                                                </td>

                                                <td>{item.date}</td>

                                                {isAdmin && (
                                                    <td>
                                                        <div className="d-flex justify-content-end">
                                                            <button
                                                                className="icon-btn"
                                                                style={{
                                                                    color:
                                                                        "var(--danger)",
                                                                }}
                                                                onClick={() =>
                                                                    deleteHoliday(
                                                                        item.id,
                                                                        item.reason
                                                                    )
                                                                }
                                                            >
                                                                <i className="bi bi-trash"></i>
                                                            </button>
                                                        </div>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                    </div>
                </div>

            </div>
        </AppLayout>
    );
}

export default Holiday;
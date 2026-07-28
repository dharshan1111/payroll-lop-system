import { createContext, useCallback, useContext, useRef, useState } from "react";

const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
    const [state, setState] = useState(null);
    const resolver = useRef(null);

    const confirm = useCallback((options) => {
        const {
            title = "Are you sure?",
            message = "This action cannot be undone.",
            confirmLabel = "Confirm",
            cancelLabel = "Cancel",
            tone = "danger",
        } = typeof options === "string" ? { message: options } : options;

        setState({ title, message, confirmLabel, cancelLabel, tone });

        return new Promise((resolve) => {
            resolver.current = resolve;
        });
    }, []);

    const handle = (result) => {
        setState(null);
        if (resolver.current) {
            resolver.current(result);
            resolver.current = null;
        }
    };

    return (
        <ConfirmContext.Provider value={confirm}>
            {children}

            {state && (
                <div
                    className="modal d-block"
                    tabIndex="-1"
                    style={{ background: "rgba(15, 23, 42, 0.45)" }}
                    onClick={() => handle(false)}
                >
                    <div
                        className="modal-dialog modal-dialog-centered"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-content">
                            <div className="modal-body pt-4">
                                <div className="d-flex gap-3">
                                    <div
                                        className="kpi-icon amber flex-shrink-0"
                                        style={{ width: 42, height: 42 }}
                                    >
                                        <i className="bi bi-exclamation-triangle-fill"></i>
                                    </div>
                                    <div>
                                        <h5 className="mb-1">{state.title}</h5>
                                        <p className="text-muted mb-0" style={{ fontSize: 13.5 }}>
                                            {state.message}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button
                                    className="btn btn-light"
                                    onClick={() => handle(false)}
                                >
                                    {state.cancelLabel}
                                </button>
                                <button
                                    className={`btn btn-${state.tone === "danger" ? "danger" : "primary"}`}
                                    onClick={() => handle(true)}
                                >
                                    {state.confirmLabel}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </ConfirmContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useConfirm() {
    const ctx = useContext(ConfirmContext);
    if (!ctx) {
        throw new Error("useConfirm must be used within a ConfirmProvider");
    }
    return ctx;
}

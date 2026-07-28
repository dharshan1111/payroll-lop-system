import { createContext, useCallback, useContext, useRef, useState } from "react";

const ToastContext = createContext(null);

const ICONS = {
    success: "bi-check-circle-fill",
    error: "bi-x-circle-fill",
    warning: "bi-exclamation-triangle-fill",
    info: "bi-info-circle-fill",
};

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const counter = useRef(0);

    const remove = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const push = useCallback(
        (message, type = "info", duration = 3500) => {
            const id = ++counter.current;
            setToasts((prev) => [...prev, { id, message, type }]);
            if (duration > 0) {
                setTimeout(() => remove(id), duration);
            }
            return id;
        },
        [remove]
    );

    const toast = {
        success: (msg) => push(msg, "success"),
        error: (msg) => push(msg, "error"),
        warning: (msg) => push(msg, "warning"),
        info: (msg) => push(msg, "info"),
    };

    return (
        <ToastContext.Provider value={toast}>
            {children}

            <div className="toast-stack">
                {toasts.map((t) => (
                    <div key={t.id} className={`toast-item ${t.type}`}>
                        <i className={`bi ${ICONS[t.type]}`}></i>
                        <div className="flex-grow-1">{t.message}</div>
                        <button
                            type="button"
                            className="btn-close btn-close-sm"
                            style={{ fontSize: "10px" }}
                            onClick={() => remove(t.id)}
                        ></button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) {
        throw new Error("useToast must be used within a ToastProvider");
    }
    return ctx;
}

"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, X } from "lucide-react";

interface ToastProps {
  message: string;
  type?: "success" | "error" | "info";
  duration?: number;
  onClose: () => void;
}

export function Toast({ message, type = "success", duration = 3000, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const getIcon = () => {
    switch (type) {
      case "success":
        return <CheckCircle size={20} className="text-neonGreen" />;
      case "error":
        return <X size={20} className="text-neonRed" />;
      default:
        return <CheckCircle size={20} className="text-cyan-500" />;
    }
  };

  const getBgColor = () => {
    switch (type) {
      case "success":
        return "bg-neonGreen/10 border-neonGreen/20";
      case "error":
        return "bg-neonRed/10 border-neonRed/20";
      default:
        return "bg-cyan-500/10 border-cyan-500/20";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 100 }}
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border backdrop-blur-md ${getBgColor()} shadow-lg`}
    >
      {getIcon()}
      <span className="text-sm font-medium text-gray-900 dark:text-white">{message}</span>
      <button
        onClick={onClose}
        className="ml-2 p-1 hover:bg-black/10 dark:hover:bg-white/10 rounded-full transition-colors"
      >
        <X size={14} className="text-gray-500" />
      </button>
    </motion.div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [currentToast, setCurrentToast] = useState<{ id: number; message: string; type: "success" | "error" | "info" } | null>(null);

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    const id = Date.now();
    setCurrentToast({ id, message, type });
  };

  const removeToast = () => {
    setCurrentToast(null);
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // @ts-ignore
      window.__toast = showToast;
    }
    
    return () => {
      if (typeof window !== 'undefined') {
        // @ts-ignore
        delete window.__toast;
      }
    };
  }, []);

  return (
    <>
      {children}
      <AnimatePresence>
        {currentToast && (
          <Toast
            key={currentToast.id}
            message={currentToast.message}
            type={currentToast.type}
            onClose={removeToast}
          />
        )}
      </AnimatePresence>
    </>
  );
}

export const useToast = () => {
  const [toastFunction, setToastFunction] = useState<((message: string, type?: "success" | "error" | "info") => void) | null>(null);

  useEffect(() => {
    // @ts-ignore
    if (typeof window !== 'undefined' && window.__toast) {
      // @ts-ignore
      setToastFunction(() => window.__toast);
    }
  }, []);

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    if (toastFunction) {
      toastFunction(message, type);
    } else {
      console.log("Toast:", message);
    }
  };

  return { showToast };
};
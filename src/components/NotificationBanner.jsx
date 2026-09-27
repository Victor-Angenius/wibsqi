import React, { useState, useEffect } from 'react';
import { X, Bell, AlertCircle, Calendar, CheckCircle, Zap } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import './NotificationBanner.css';

export default function NotificationBanner() {
    const { aiAlerts, localAnnouncements, dismissedAlertIds, setAiAlerts, dismissAlert } = useAppContext();
    const [visibleAlertIndex, setVisibleAlertIndex] = useState(0);
    const [autoRotateIndex, setAutoRotateIndex] = useState(0);

    // Combine both sources, deduplicate by ID, and filter by dismissed
    const allAlerts = (() => {
        const seen = new Map();
        [...aiAlerts, ...localAnnouncements].forEach(a => {
            if (a.id && !seen.has(a.id)) seen.set(a.id, a);
        });
        return [...seen.values()].filter(a => !dismissedAlertIds.includes(a.id));
    })();
    const safeIndex = allAlerts.length > 0 ? autoRotateIndex % allAlerts.length : 0;
    const currentAlert = allAlerts[safeIndex] || null;

    // Auto-rotate through alerts every 6 seconds
    useEffect(() => {
        if (allAlerts.length === 0) return;

        const timer = setInterval(() => {
            setAutoRotateIndex(prev => (prev + 1) % allAlerts.length);
        }, 6000);

        return () => clearInterval(timer);
    }, [allAlerts.length]);



    if (allAlerts.length === 0 || !currentAlert) {
        return null;
    }

    const handleDismiss = () => {
        if (!currentAlert) return;
        dismissAlert(currentAlert.id);
        // autoRotateIndex will be handled by the next render since allAlerts changes
    };

    const handleNext = () => {
        setAutoRotateIndex((prev) => (prev + 1) % allAlerts.length);
    };

    const handlePrev = () => {
        setAutoRotateIndex((prev) => (prev - 1 + allAlerts.length) % allAlerts.length);
    };

    // Determine icon based on alert type
    const getIcon = () => {
        switch (currentAlert.type) {
            case 'meeting-alert':
            case 'schedule-alert':
                return <Calendar size={20} />;
            case 'submission':
                return <CheckCircle size={20} />;
            case 'deadline-alert':
                return <AlertCircle size={20} />;
            case 'reminder':
                return <Zap size={20} />;
            default:
                return <Bell size={20} />;
        }
    };

    // Determine background color based on alert type
    const getAlertClass = () => {
        switch (currentAlert.type) {
            case 'meeting-alert':
                return 'banner-meeting';
            case 'submission':
                return 'banner-submission';
            case 'deadline-alert':
                return 'banner-deadline';
            case 'reminder':
                return 'banner-reminder';
            default:
                return 'banner-default';
        }
    };

    return (
        <div className={`notification-banner ${getAlertClass()}`}>
            <div className="banner-content">
                <div className="banner-icon">
                    {getIcon()}
                </div>
                <div className="banner-text">
                    <p className="banner-message">{currentAlert.text || currentAlert.body || 'Ada pembaruan di kelas Anda.'}</p>
                    {allAlerts.length > 1 && (
                        <div className="banner-progress">
                            {allAlerts.map((_, index) => (
                                <div
                                    key={index}
                                    className={`progress-dot ${index === autoRotateIndex ? 'active' : ''}`}
                                />
                            ))}
                        </div>
                    )}
                </div>
                <div className="banner-actions">
                    {allAlerts.length > 1 && (
                        <>
                            <button
                                className="banner-btn banner-prev"
                                onClick={handlePrev}
                                title="Notifikasi sebelumnya"
                            >
                                ‹
                            </button>
                            <button
                                className="banner-btn banner-next"
                                onClick={handleNext}
                                title="Notifikasi berikutnya"
                            >
                                ›
                            </button>
                        </>
                    )}
                    <button
                        className="banner-btn banner-close"
                        onClick={handleDismiss}
                        title="Tutup"
                    >
                        <X size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
}

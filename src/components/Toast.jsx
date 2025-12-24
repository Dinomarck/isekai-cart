import React, { useEffect } from 'react';

const Toast = ({ message, type = 'success', onClose }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, 3000);
        return () => clearTimeout(timer);
    }, [onClose]);

    const styles = {
        toast: {
            position: 'fixed',
            bottom: '2rem',
            right: '2rem',
            background: type === 'success' ? 'rgba(0, 100, 0, 0.9)' : 'rgba(100, 0, 0, 0.9)',
            color: 'white',
            padding: '1rem 2rem',
            borderRadius: '8px',
            border: `1px solid ${type === 'success' ? '#00ff00' : '#ff0000'}`,
            boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
            zIndex: 10000,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            animation: 'slideInRight 0.3s ease-out',
            fontFamily: 'var(--font-display)',
            minWidth: '300px',
        },
        icon: {
            fontSize: '1.5rem',
        }
    };

    return (
        <div style={styles.toast}>
            <span style={styles.icon}>{type === 'success' ? '✅' : '❌'}</span>
            <div>{message}</div>
        </div>
    );
};

export default Toast;

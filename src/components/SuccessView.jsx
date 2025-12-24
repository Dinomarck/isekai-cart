import React, { useEffect } from 'react';

const SuccessView = ({ onComplete }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onComplete();
        }, 4000);
        return () => clearTimeout(timer);
    }, [onComplete]);

    const styles = {
        container: {
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--bg-void)',
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            zIndex: 2000,
        },
        title: {
            fontFamily: 'var(--font-display)',
            fontSize: '4rem',
            color: 'var(--color-gold)',
            textShadow: '0 0 30px var(--color-magic)',
            marginBottom: '1rem',
            textAlign: 'center',
            animation: 'pulse 2s infinite',
        },
        message: {
            color: 'var(--color-mana)',
            fontSize: '1.5rem',
            fontFamily: 'var(--font-fantasy)',
            marginBottom: '2rem',
        },
        spinner: {
            width: '60px',
            height: '60px',
            border: '4px solid rgba(0, 240, 255, 0.1)',
            borderTop: '4px solid var(--color-mana)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            marginTop: '2rem',
        }
    };

    return (
        <div style={styles.container}>
            <style>
                {`
          @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
          @keyframes pulse { 0% { opacity: 0.8; transform: scale(1); } 50% { opacity: 1; transform: scale(1.05); } 100% { opacity: 0.8; transform: scale(1); } }
        `}
            </style>
            <h1 style={styles.title}>MISSION ACCOMPLISHED</h1>
            <p style={styles.message}>Items teleported to your inventory...</p>

            <div style={styles.spinner} />
        </div>
    );
};

export default SuccessView;

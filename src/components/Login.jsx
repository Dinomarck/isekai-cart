import React, { useState } from 'react';

const Login = ({ onLogin }) => {
    const [name, setName] = useState('');
    const [isFlashing, setIsFlashing] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name.trim()) return;

        setIsFlashing(true);

        // Play a sound effect if we had one, for now visual only
        setTimeout(() => {
            onLogin(name);
        }, 1000); // Wait for flash animation
    };

    const styles = {
        container: {
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden',
        },
        flash: {
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'white',
            opacity: isFlashing ? 1 : 0,
            pointerEvents: 'none',
            transition: 'opacity 1s ease-out',
            zIndex: 9999,
        },
        card: {
            background: 'rgba(10, 10, 18, 0.9)',
            border: '2px solid var(--color-gold)',
            boxShadow: '0 0 40px rgba(255, 215, 0, 0.2)',
            padding: '3rem',
            borderRadius: '4px', // Parchment shape
            maxWidth: '400px',
            width: '90%',
            textAlign: 'center',
            position: 'relative',
        },
        title: {
            fontFamily: 'var(--font-fantasy)',
            fontSize: '2rem',
            color: 'var(--color-gold)',
            marginBottom: '1rem',
            textTransform: 'uppercase',
            letterSpacing: '2px',
        },
        text: {
            color: 'var(--text-muted)',
            marginBottom: '2rem',
        },
        input: {
            width: '100%',
            padding: '1rem',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid var(--color-mana)',
            color: 'white',
            fontFamily: 'var(--font-display)',
            fontSize: '1.2rem',
            textAlign: 'center',
            marginBottom: '2rem',
            outline: 'none',
        },
        button: {
            background: 'var(--color-gold)',
            color: '#000',
            border: 'none',
            padding: '1rem 2rem',
            fontFamily: 'var(--font-display)',
            fontWeight: 'bold',
            fontSize: '1rem',
            letterSpacing: '1px',
            cursor: 'pointer',
            clipPath: 'polygon(10% 0, 100% 0, 100% 70%, 90% 100%, 0 100%, 0 30%)', // Sci-fi shape
            transition: 'transform 0.2s',
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.flash} />

            <div style={styles.card}>
                <h1 style={styles.title}>Adventurer's Contract</h1>
                <p style={styles.text}>Sign your name to access the Dimensional Market.</p>

                <form onSubmit={handleSubmit}>
                    <input
                        type="text"
                        placeholder="Enter Hero Name..."
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        style={styles.input}
                        autoFocus
                    />
                    <button
                        type="submit"
                        style={styles.button}
                        onMouseEnter={e => e.target.style.transform = 'scale(1.05)'}
                        onMouseLeave={e => e.target.style.transform = 'scale(1)'}
                    >
                        ACCEPT CONTRACT
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;

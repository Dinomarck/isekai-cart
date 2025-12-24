import React from 'react';

const Changelog = ({ onClose }) => {
    const styles = {
        overlay: { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.9)', zIndex: 3000, display: 'flex', justifyContent: 'center', alignItems: 'center' },
        modal: { background: '#111', border: '1px solid var(--color-mana)', borderRadius: '8px', padding: '2rem', maxWidth: '500px', width: '90%' },
        title: { color: 'var(--color-gold)', fontFamily: 'var(--font-fantasy)', marginBottom: '1rem' },
        list: { color: '#ccc', lineHeight: '1.5' },
        btn: { marginTop: '1rem', padding: '0.5rem 1rem', background: 'var(--color-mana)', border: 'none', color: 'black', cursor: 'pointer', fontWeight: 'bold' }
    };

    return (
        <div style={styles.overlay} onClick={onClose}>
            <div style={styles.modal} onClick={e => e.stopPropagation()}>
                <h2 style={styles.title}>📜 UPDATE LOG</h2>
                <ul style={styles.list}>
                    <li>✨ <strong>New Mission Mechanics</strong>: Hearts, Timers & Multi-round battles!</li>
                    <li>📚 <strong>Expanded Quiz DB</strong>: Over 60+ new Anime questions.</li>
                    <li>🛍️ <strong>Shop Update</strong>: Added filters for Weapons, Potions, and Armor.</li>
                    <li>🎁 <strong>Code System</strong>: Redeem codes in your Character Sheet! Try 'BIENVENIDA'.</li>
                    <li>⚙️ <strong>Quality of Life</strong>: Instant stat syncing and improved UI.</li>
                </ul>
                <button style={styles.btn} onClick={onClose}>AWESOME!</button>
            </div>
        </div>
    );
};

export default Changelog;

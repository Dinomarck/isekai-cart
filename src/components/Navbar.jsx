import React from 'react';

const Navbar = ({ cartCount = 0, userName, onCartClick, onLogout, onHistoryClick, onHallOfFameClick }) => {
    const styles = {
        nav: {
            position: 'sticky',
            top: 0,
            zIndex: 100,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '1rem 2rem',
            background: 'rgba(10, 10, 18, 0.8)', // Darker tint for readability
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid var(--color-mana)',
            boxShadow: '0 4px 30px rgba(0, 0, 0, 0.5)',
        },
        leftSection: {
            display: 'flex',
            alignItems: 'center',
            gap: '2rem',
        },
        logo: {
            fontFamily: 'var(--font-fantasy)',
            fontSize: '1.8rem',
            color: 'white',
            textShadow: '0 0 10px var(--color-mana)',
            letterSpacing: '2px',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
        },
        logoIcon: {
            color: 'var(--color-mana)',
        },
        userWelcome: {
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-body)',
            fontSize: '0.9rem',
            borderLeft: '1px solid rgba(255,255,255,0.2)',
            paddingLeft: '1rem',
        },
        cartContainer: {
            position: 'relative',
            cursor: 'pointer',
            color: 'var(--color-mana)',
            fontSize: '1.5rem',
            transition: 'all 0.3s ease',
        },
        badge: {
            position: 'absolute',
            top: '-8px',
            right: '-8px',
            background: 'var(--color-danger)',
            color: 'white',
            fontSize: '0.8rem',
            fontWeight: 'bold',
            padding: '2px 6px',
            borderRadius: '50%',
            border: '1px solid white',
            boxShadow: '0 0 5px var(--color-danger)',
        }
    };

    return (
        <nav style={styles.nav}>
            <div style={styles.leftSection}>
                <div style={styles.logo}>
                    <span style={styles.logoIcon}>✦</span> ISEKAI CART
                </div>
                {userName && (
                    <div style={styles.userWelcome}>
                        Welcome, Adventurer <strong>{userName}</strong>
                        <button
                            onClick={onHallOfFameClick}
                            title="Hall of Fame"
                            style={{
                                background: 'transparent',
                                border: 'none',
                                fontSize: '1.2rem',
                                marginLeft: '1rem',
                                cursor: 'pointer',
                                transition: 'transform 0.2s',
                            }}
                            onMouseEnter={e => e.target.style.transform = 'scale(1.2)'}
                            onMouseLeave={e => e.target.style.transform = 'scale(1)'}
                        >
                            🏆
                        </button>
                        <button
                            onClick={onHistoryClick}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: 'var(--color-mana)',
                                marginLeft: '1rem',
                                cursor: 'pointer',
                                fontSize: '0.9rem',
                                fontFamily: 'var(--font-display)',
                                textDecoration: 'underline',
                            }}
                        >
                            My Contracts
                        </button>
                        <button
                            onClick={onLogout}
                            style={{
                                background: 'transparent',
                                border: '1px solid rgba(255,255,255,0.3)',
                                color: 'var(--text-muted)',
                                marginLeft: '1rem',
                                padding: '2px 8px',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '0.8rem',
                                fontFamily: 'var(--font-body)',
                            }}
                            onMouseEnter={e => { e.target.style.color = 'var(--color-danger)'; e.target.style.borderColor = 'var(--color-danger)'; }}
                            onMouseLeave={e => { e.target.style.color = 'var(--text-muted)'; e.target.style.borderColor = 'rgba(255,255,255,0.3)'; }}
                        >
                            EXIT
                        </button>
                    </div>
                )}
            </div>
            <div style={styles.cartContainer} onClick={onCartClick}>
                🛒
                <span style={styles.badge}>{cartCount}</span>
            </div>
        </nav>
    );
};

export default Navbar;

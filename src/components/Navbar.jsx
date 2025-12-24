import React, { useState, useEffect } from 'react';

const Navbar = ({ cartCount = 0, userName, userStats, onCartClick, onLogout, onHistoryClick, onHallOfFameClick, onUnset, currentView, onViewChange, onRankClick, onChangelogClick, language, setLanguage, t }) => {
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const styles = {
        nav: {
            position: 'sticky',
            top: 0,
            zIndex: 100,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: isMobile ? '0.5rem 1rem' : '1rem 2rem', // Compact padding
            background: 'rgba(10, 10, 18, 0.95)', // More opaque for mobile readibility
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid var(--color-mana)',
            boxShadow: '0 4px 30px rgba(0, 0, 0, 0.5)',
        },
        leftSection: {
            display: 'flex',
            alignItems: 'center',
            gap: isMobile ? '0.5rem' : '2rem',
        },
        logo: {
            fontFamily: 'var(--font-fantasy)',
            fontSize: isMobile ? '1.5rem' : '1.8rem',
            color: 'white',
            textShadow: '0 0 10px var(--color-mana)',
            letterSpacing: '2px',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
        },
        logoText: {
            display: isMobile ? 'none' : 'inline', // Hide text on mobile
        },
        statsContainer: {
            display: 'flex',
            alignItems: 'center',
            gap: isMobile ? '0.5rem' : '1.5rem',
            marginRight: isMobile ? '0.5rem' : '2rem',
            fontFamily: 'var(--font-display)',
            fontSize: isMobile ? '0.75rem' : '0.9rem',
        },
        statItem: {
            display: 'flex',
            alignItems: 'center',
            gap: '0.3rem',
            color: 'white',
            background: 'rgba(255,255,255,0.05)',
            padding: isMobile ? '2px 8px' : '4px 12px',
            borderRadius: '20px',
            border: '1px solid rgba(255,255,255,0.1)',
        },
        gold: {
            color: 'var(--color-gold)',
            fontWeight: 'bold',
        },
        hpBar: {
            width: isMobile ? '50px' : '100px', // Smaller bar on mobile
            height: '8px',
            background: '#333',
            borderRadius: '4px',
            overflow: 'hidden',
            position: 'relative',
        },
        hpFill: {
            height: '100%',
            background: 'linear-gradient(90deg, #ff4444, #ff0000)',
            width: userStats ? `${(userStats.hp_current / userStats.hp_max) * 100}%` : '100%',
            transition: 'width 0.5s ease',
        },
        navBtn: (active) => ({
            background: 'transparent',
            border: 'none',
            color: active ? 'var(--color-gold)' : 'var(--text-muted)',
            fontFamily: 'var(--font-display)',
            cursor: 'pointer',
            fontSize: '1.2rem',
            fontWeight: active ? 'bold' : 'normal',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            gap: '0.2rem'
        }),
        iconOnly: {
            fontSize: '1.4rem'
        }
    };

    return (
        <nav style={styles.nav}>
            <div style={styles.leftSection}>
                <div style={styles.logo}>
                    <span style={{ color: 'var(--color-mana)' }}>✦</span>
                    <span style={styles.logoText}>ISEKAI CART</span>
                </div>

                {userName && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '0.5rem' : '1rem' }}>
                        {/* Navigation Buttons: Icons on Mobile */}
                        <button
                            onClick={() => onViewChange('shop')}
                            style={styles.navBtn(currentView === 'shop')}
                            title={t?.NAV_SHOP}
                        >
                            {isMobile ? '🛒' : t?.NAV_SHOP || "SHOP"}
                        </button>
                        <button
                            onClick={() => onViewChange('guild')}
                            style={styles.navBtn(currentView === 'guild')}
                            title={t?.NAV_GUILD}
                        >
                            {isMobile ? '🛡️' : t?.NAV_GUILD || "GUILD"}
                        </button>

                        {!isMobile && (
                            <div style={{
                                color: 'var(--text-muted)',
                                fontFamily: 'var(--font-body)',
                                fontSize: '0.9rem',
                                borderLeft: '1px solid rgba(255,255,255,0.2)',
                                paddingLeft: '1rem',
                                marginLeft: '1rem' // Added spacing
                            }}>
                                Welcome, <strong>{userName}</strong>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Right Section: Stats & Utility */}
            <div style={{ display: 'flex', alignItems: 'center' }}>
                {userName && userStats && (
                    <div
                        style={{ ...styles.statsContainer, cursor: 'pointer' }}
                        onClick={onRankClick}
                        title="Character Sheet"
                    >
                        {!isMobile && (
                            <div style={styles.statItem} title="Rank">
                                <span style={{ color: 'var(--color-mana)' }}>{userStats.rank}</span>
                            </div>
                        )}

                        <div style={styles.statItem} title="Health Points">
                            <span>❤️</span>
                            <div style={styles.hpBar}>
                                <div style={styles.hpFill} />
                            </div>
                            {!isMobile && <span style={{ fontSize: '0.8rem' }}>{userStats.hp_current}</span>}
                        </div>

                        <div style={styles.statItem} title="Gold">
                            <span>🪙</span>
                            <span style={styles.gold}>{userStats.gold}</span>
                        </div>
                    </div>
                )}

                {/* Utilities: History & Logout */}
                {userName && (
                    <div style={{ display: 'flex', gap: isMobile ? '0.8rem' : '1rem', alignItems: 'center' }}>
                        <button
                            onClick={onHistoryClick}
                            style={{
                                background: 'transparent',
                                border: '1px solid var(--color-mana)',
                                borderRadius: '50%',
                                width: '40px',
                                height: '40px',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                cursor: 'pointer',
                                fontSize: '1.2rem',
                                color: 'white',
                                transition: 'all 0.2s'
                            }}
                            title="History"
                        >
                            📜
                        </button>

                        <button
                            onClick={onLogout}
                            style={{
                                background: 'transparent',
                                border: '1px solid var(--color-danger)',
                                borderRadius: '50%',
                                width: '40px',
                                height: '40px',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                cursor: 'pointer',
                                fontSize: '1.2rem',
                                color: 'var(--color-danger)',
                                transition: 'all 0.2s',
                            }}
                            title="Logout"
                        >
                            🚪
                        </button>
                    </div>
                )}

                {/* Cart - Always Visible */}
                <div style={{ ...styles.cartContainer, marginLeft: '1rem' }} onClick={onCartClick}>
                    🛒
                    <span style={styles.badge}>{cartCount}</span>
                </div>
            </div>
        </nav >
    );
};

export default Navbar;

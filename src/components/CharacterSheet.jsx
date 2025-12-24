import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

const CharacterSheet = ({ isOpen, onClose, profile, onUpdateProfile, onShowToast, t }) => {
    const [activeTab, setActiveTab] = useState('stats'); // 'stats' or 'backpack'
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [code, setCode] = useState('');
    const [redeemLoading, setRedeemLoading] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handleRedeem = async () => {
        if (!code.trim()) return;
        setRedeemLoading(true);
        try {
            const { data, error } = await supabase.rpc('redeem_code', { input_code: code.trim() });
            if (error) throw error;

            if (data.success) {
                if (onShowToast) onShowToast(data.message, 'success');
                if (onUpdateProfile) {
                    onUpdateProfile({
                        gold: profile.gold + data.gold_added,
                        stat_points: profile.stat_points + data.stats_added
                    });
                }
                setCode('');
            } else {
                if (onShowToast) onShowToast(data.message, 'error');
            }
        } catch (err) {
            console.error(err);
            if (onShowToast) onShowToast("Redemption failed", 'error');
        } finally {
            setRedeemLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen && activeTab === 'backpack') {
            fetchInventory();
        }
    }, [isOpen, activeTab]);

    const fetchInventory = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('inventory')
                .select('*')
                .order('item_name');
            if (error) throw error;
            setInventory(data);
        } catch (error) {
            console.error('Error fetching inventory:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUseItem = async (item) => {
        try {
            const { data, error } = await supabase.rpc('use_item', {
                input_item_name: item.item_name
            });

            if (error) throw error;

            if (data.success) {
                // Update Inventory locally
                if (data.new_quantity <= 0) {
                    setInventory(prev => prev.filter(i => i.id !== item.id));
                } else {
                    setInventory(prev => prev.map(i => i.id === item.id ? { ...i, quantity: data.new_quantity } : i));
                }

                // Update Profile Stats if changed
                if (data.new_hp !== undefined && onUpdateProfile) {
                    onUpdateProfile({ hp_current: data.new_hp });
                }

                if (onShowToast) onShowToast(data.message || `Used ${item.item_name}`);
            }
        } catch (err) {
            console.error("Use item error:", err);
            if (onShowToast) onShowToast("Failed to use item", 'error');
        }
    };



    const handleAllocate = async (statName) => {
        try {
            const { data, error } = await supabase.rpc('allocate_stat', { stat_name: statName });
            if (error) throw error;

            if (data.success) {
                // Update local profile with new stat value and reduced points
                if (onUpdateProfile) {
                    onUpdateProfile({
                        [statName]: data.new_value,
                        stat_points: profile.stat_points - 1
                    });
                }
                if (onShowToast) onShowToast(`Upgraded ${statName.toUpperCase()}!`, 'success');
            }
        } catch (err) {
            console.error("Allocation error:", err);
            if (onShowToast) onShowToast("Failed to upgrade stat", 'error');
        }
    };

    if (!isOpen || !profile) return null;

    // Leveling Formula: 100 * (Level ^ 1.5)
    // We assume 'exp' in DB is current progress towards next level, OR cumulative?
    // Based on Phase 8 SQL: 'exp' is cumulative total? 
    // Wait, the SQL says: new_exp := new_exp - xp_for_next;
    // So 'exp' held in DB is "Current XP towards next level".
    // Threshold is:
    const xpThreshold = Math.floor(100 * Math.pow(profile.level, 1.5));
    const xpPercent = Math.min(100, Math.max(0, (profile.exp / xpThreshold) * 100));

    const styles = {
        overlay: {
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(0, 0, 0, 0.85)',
            zIndex: 2000,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backdropFilter: 'blur(5px)',
        },
        sheet: {
            background: 'var(--bg-abyss)',
            border: '2px solid var(--color-mana)',
            borderRadius: '16px',
            width: '700px',
            maxWidth: '95%',
            height: '600px', // Fixed height for content scrolling
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 0 50px rgba(0, 240, 255, 0.2)',
            position: 'relative',
        },
        closeBtn: {
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            background: 'transparent',
            border: 'none',
            color: 'var(--text-muted)',
            fontSize: '1.5rem',
            cursor: 'pointer',
            zIndex: 10,
        },
        header: {
            padding: '2rem',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            display: 'flex',
            alignItems: 'center',
            gap: '2rem',
        },
        headerInfo: {
            flex: 1,
        },
        avatarFrame: {
            width: '80px',
            height: '80px',
            border: '2px solid var(--color-gold)',
            borderRadius: '50%',
            overflow: 'hidden',
            background: '#000',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            fontSize: '2rem',
        },
        tabs: {
            display: 'flex',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            background: 'rgba(0,0,0,0.2)',
        },
        tab: (isActive) => ({
            flex: 1,
            padding: '1rem',
            background: isActive ? 'var(--color-mana)' : 'transparent',
            color: isActive ? 'black' : 'var(--text-muted)',
            border: 'none',
            cursor: 'pointer',
            fontWeight: 'bold',
            fontFamily: 'var(--font-display)',
            textTransform: 'uppercase',
            transition: 'all 0.2s',
        }),
        content: {
            flex: 1,
            padding: '2rem',
            overflowY: 'auto',
        },
        // Stats Styles
        statsGrid: {
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)',
            gap: '1.5rem',
        },
        statBox: {
            background: 'rgba(255,255,255,0.03)',
            padding: '1rem',
            borderRadius: '8px',
            border: '1px solid rgba(255,255,255,0.05)',
            position: 'relative',
        },
        statValue: {
            fontSize: '1.5rem',
            color: 'white',
            fontWeight: 'bold',
            fontFamily: 'var(--font-display)',
        },
        statLabel: {
            color: '#888',
            fontSize: '0.8rem',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            marginBottom: '0.5rem'
        },
        plusBtn: {
            position: 'absolute',
            top: '10px',
            right: '10px',
            background: 'var(--color-gold)',
            color: 'black',
            border: 'none',
            borderRadius: '50%',
            width: '32px', // V9.2: Larger touch target
            height: '32px', // V9.2: Larger touch target
            cursor: 'pointer',
            fontWeight: 'bold',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            fontSize: '1.2rem',
        },
        // Inventory Styles
        invList: {
            display: 'grid',
            gap: '1rem',
        },
        invItem: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'rgba(255,255,255,0.05)',
            padding: '1rem',
            borderRadius: '8px',
            border: '1px solid rgba(255,255,255,0.1)',
        },
        itemBadge: {
            fontSize: '0.8rem',
            background: 'rgba(0,0,0,0.5)',
            padding: '2px 8px',
            borderRadius: '12px',
            marginLeft: '0.5rem',
            color: 'var(--color-gold)',
        },
        useBtn: {
            background: 'var(--color-gold)',
            color: 'black',
            border: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '4px',
            fontWeight: 'bold',
            cursor: 'pointer',
        },
        empty: {
            textAlign: 'center',
            color: 'var(--text-muted)',
            marginTop: '2rem',
        }
    };

    return (
        <div style={styles.overlay} onClick={onClose}>
            <div style={styles.sheet} onClick={e => e.stopPropagation()}>
                <button style={styles.closeBtn} onClick={onClose}>×</button>

                <div style={styles.header}>
                    <div style={styles.avatarFrame}>🧙‍♂️</div>
                    <div style={styles.headerInfo}>
                        <h2 style={{ margin: 0, fontFamily: 'var(--font-fantasy)', color: 'white' }}>{profile.username}</h2>
                        <div style={{ color: 'var(--color-mana)' }}>Level {profile.level} {profile.rank}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ color: 'var(--color-gold)', fontSize: '1.2rem' }}>🪙 {profile.gold}</div>
                    </div>
                </div>

                <div style={styles.tabs}>
                    <button style={styles.tab(activeTab === 'stats')} onClick={() => setActiveTab('stats')}>
                        {t?.STATS || "Stats"}
                    </button>
                    <button style={styles.tab(activeTab === 'backpack')} onClick={() => setActiveTab('backpack')}>
                        {t?.BACKPACK || "Backpack"}
                    </button>
                </div>

                <div style={styles.content}>
                    {activeTab === 'stats' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            {/* XP BAR */}
                            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1rem', borderRadius: '8px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                    <span>{t?.LEVEL_PROGRESS || "Level Progress"}</span>
                                    <span>{profile.exp} / {xpThreshold} XP</span>
                                </div>
                                <div style={{ width: '100%', height: '12px', background: '#333', borderRadius: '6px', overflow: 'hidden' }}>
                                    <div style={{ width: `${xpPercent}%`, height: '100%', background: 'linear-gradient(90deg, #4caf50, #8bc34a)', transition: 'width 0.5s' }} />
                                </div>
                            </div>

                            {/* POINTS AVAILABLE */}
                            <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                                <div style={{ color: 'var(--color-gold)', fontWeight: 'bold', fontSize: '1.2rem', fontFamily: 'var(--font-display)', animation: profile.stat_points > 0 ? 'pulse 2s infinite' : 'none' }}>
                                    {t?.STAT_POINTS || "Available Points"}: {profile.stat_points}
                                </div>
                            </div>

                            {/* STATS GRID */}
                            <div style={styles.statsGrid}>
                                <div style={styles.statBox}>
                                    <div style={styles.statLabel}>{t?.STR_LABEL || "Strength (STR)"}</div>
                                    <div style={{ ...styles.statValue, color: '#ff6b6b' }}>{profile.str || 5}</div>
                                    {profile.stat_points > 0 && <button style={styles.plusBtn} onClick={() => handleAllocate('str')}>+</button>}
                                </div>
                                <div style={styles.statBox}>
                                    <div style={styles.statLabel}>{t?.AGI_LABEL || "Agility (AGI)"}</div>
                                    <div style={{ ...styles.statValue, color: '#4ecdc4' }}>{profile.agi || 5}</div>
                                    {profile.stat_points > 0 && <button style={styles.plusBtn} onClick={() => handleAllocate('agi')}>+</button>}
                                </div>
                                <div style={styles.statBox}>
                                    <div style={styles.statLabel}>{t?.INT_LABEL || "Intelligence (INT)"}</div>
                                    <div style={{ ...styles.statValue, color: '#45b7d1' }}>{profile.int || 5}</div>
                                    {profile.stat_points > 0 && <button style={styles.plusBtn} onClick={() => handleAllocate('int')}>+</button>}
                                </div>
                                <div style={styles.statBox}>
                                    <div style={styles.statLabel}>{t?.HP_LABEL || "Health Points (HP)"}</div>
                                    <div style={{ ...styles.statValue, color: '#ff5555' }}>{profile.hp_current} / {profile.hp_max}</div>
                                </div>
                            </div>

                            {/* REDEMPTION CODE */}
                            <div style={{ marginTop: '2rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1rem' }}>
                                <div style={styles.statLabel}>{t?.ENTER_CODE || "Have a Secret Code?"}</div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <input
                                        value={code}
                                        onChange={e => setCode(e.target.value.toUpperCase())}
                                        placeholder="ENTER CODE"
                                        style={{ flex: 1, padding: '0.5rem', background: 'rgba(0,0,0,0.3)', border: '1px solid #444', color: 'white', borderRadius: '4px', textAlign: 'center' }}
                                    />
                                    <button
                                        onClick={handleRedeem}
                                        disabled={redeemLoading}
                                        style={{ background: 'var(--color-mana)', border: 'none', color: 'black', fontWeight: 'bold', padding: '0 1rem', borderRadius: '4px', cursor: 'pointer' }}
                                    >
                                        {redeemLoading ? '...' : 'CLAIM'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'backpack' && (
                        loading ? <div style={{ textAlign: 'center', color: 'white' }}>{t?.RUMMAGING || "Rummaging..."}</div> :
                            inventory.length === 0 ? <div style={styles.empty}>{t?.INVENTORY_EMPTY || "Empty"}</div> :
                                <div style={styles.invList}>
                                    {inventory.map(item => (
                                        <div key={item.id} style={styles.invItem}>
                                            <div>
                                                <div style={{ color: 'white', fontWeight: 'bold' }}>
                                                    {item.item_name}
                                                    <span style={styles.itemBadge}>x{item.quantity}</span>
                                                </div>
                                                <div style={{ fontSize: '0.8rem', color: '#888' }}>{item.category}</div>
                                            </div>
                                            {item.category === 'POTION' && (
                                                <button
                                                    style={styles.useBtn}
                                                    onClick={() => handleUseItem(item)}
                                                >
                                                    DRINK 🧪
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CharacterSheet;

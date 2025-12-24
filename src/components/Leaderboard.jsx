import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

const Leaderboard = () => {
    const [heroes, setHeroes] = useState([]);
    const [sortBy, setSortBy] = useState('GOLD'); // 'GOLD' | 'LEVEL'
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchLeaderboard();
    }, [sortBy]);

    const fetchLeaderboard = async () => {
        setLoading(true);
        try {
            // Using the 'leaderboard' VIEW as requested
            let query = supabase.from('leaderboard').select('*');

            if (sortBy === 'GOLD') {
                query = query.order('gold', { ascending: false });
            } else {
                query = query.order('level', { ascending: false }).order('exp', { ascending: false });
            }

            const { data, error } = await query.limit(10);
            if (error) throw error;
            setHeroes(data || []);
        } catch (error) {
            console.error("Error loading leaderboard:", error);
        } finally {
            setLoading(false);
        }
    };

    const styles = {
        container: {
            marginTop: '4rem',
            padding: '2rem',
            background: 'rgba(10, 10, 18, 0.8)',
            borderRadius: '16px',
            border: '1px solid var(--color-gold)',
            boxShadow: '0 0 20px rgba(0,0,0,0.5)'
        },
        header: {
            textAlign: 'center',
            marginBottom: '2rem'
        },
        title: {
            fontFamily: 'var(--font-fantasy)',
            color: 'var(--color-gold)',
            fontSize: '2.5rem',
            margin: 0
        },
        tabs: {
            display: 'flex',
            justifyContent: 'center',
            gap: '1rem',
            marginBottom: '1.5rem'
        },
        tabBtn: (active) => ({
            background: active ? 'var(--color-gold)' : 'transparent',
            color: active ? 'black' : 'var(--color-gold)',
            border: '1px solid var(--color-gold)',
            padding: '0.5rem 1.5rem',
            borderRadius: '20px',
            cursor: 'pointer',
            fontWeight: 'bold',
            transition: 'all 0.3s'
        }),
        table: {
            width: '100%',
            borderCollapse: 'collapse',
            color: 'white'
        },
        th: {
            textAlign: 'left',
            padding: '1rem',
            borderBottom: '2px solid var(--color-mana)',
            color: 'var(--color-mana)',
            fontFamily: 'var(--font-display)'
        },
        td: {
            padding: '1rem',
            borderBottom: '1px solid rgba(255,255,255,0.05)'
        },
        rank: (i) => ({
            fontWeight: 'bold',
            color: i < 3 ? 'var(--color-gold)' : 'white'
        })
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h2 style={styles.title}>🏆 HALL OF FAME</h2>
                <p style={{ color: 'var(--text-muted)' }}>Top Adventurers of the Realm</p>
            </div>

            <div style={styles.tabs}>
                <button
                    style={styles.tabBtn(sortBy === 'GOLD')}
                    onClick={() => setSortBy('GOLD')}
                >
                    💰 Top Gold
                </button>
                <button
                    style={styles.tabBtn(sortBy === 'LEVEL')}
                    onClick={() => setSortBy('LEVEL')}
                >
                    ⭐ Top Level
                </button>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>Summoning records...</div>
            ) : heroes.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                    🍂 No adventurers have signed the guild register yet...
                </div>
            ) : (
                <div style={{ overflowX: 'auto' }}>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}>#</th>
                                <th style={styles.th}>Hero</th>
                                <th style={styles.th}>Level</th>
                                <th style={styles.th}>Gold</th>
                            </tr>
                        </thead>
                        <tbody>
                            {heroes.map((hero, index) => (
                                <tr key={hero.id} style={{ background: index % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent' }}>
                                    <td style={{ ...styles.td, ...styles.rank(index) }}>
                                        {index + 1} {index === 0 && '👑'}
                                    </td>
                                    <td style={styles.td}>
                                        <span style={{ fontWeight: 'bold' }}>{hero.username}</span>
                                    </td>
                                    <td style={styles.td}>
                                        <span style={{ color: 'var(--color-mana)' }}>Lvl {hero.level}</span>
                                    </td>
                                    <td style={styles.td}>
                                        <span style={{ color: 'var(--color-gold)' }}>{hero.gold.toLocaleString()} G</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default Leaderboard;

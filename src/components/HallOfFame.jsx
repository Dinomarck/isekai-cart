import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';

const HallOfFame = ({ onBack }) => {
    const [heroes, setHeroes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHallOfFame = async () => {
            try {
                const { data, error } = await supabase.from('hall_of_fame').select('*');
                if (error) throw error;
                setHeroes(data);
            } catch (error) {
                console.error('Error fetching Hall of Fame:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchHallOfFame();
    }, []);

    const getTitle = (spent) => {
        if (spent > 5000) return '👑 Legendary Merchant';
        if (spent > 2000) return '⚔️ Elite Adventurer';
        return '🪵 Novice Traveler';
    };

    const getPodiumColor = (index) => {
        if (index === 0) return 'linear-gradient(135deg, #FFD700 0%, #FDB931 100%)'; // Gold
        if (index === 1) return 'linear-gradient(135deg, #E0E0E0 0%, #BDBDBD 100%)'; // Silver
        if (index === 2) return 'linear-gradient(135deg, #CD7F32 0%, #A0522D 100%)'; // Bronze
        return 'transparent';
    };

    const styles = {
        container: {
            maxWidth: '900px',
            margin: '0 auto',
            padding: '2rem',
            textAlign: 'center',
        },
        header: {
            display: 'flex',
            justifyContent: 'flex-start',
            alignItems: 'center',
            marginBottom: '3rem',
            position: 'relative',
        },
        backButton: {
            background: 'transparent',
            border: '1px solid var(--color-mana)',
            color: 'var(--color-mana)',
            padding: '0.5rem 1rem',
            borderRadius: '4px',
            cursor: 'pointer',
            fontFamily: 'var(--font-display)',
            position: 'absolute',
            left: 0,
        },
        titleMain: {
            fontFamily: 'var(--font-display)',
            fontSize: '3rem',
            color: 'var(--color-gold)',
            textShadow: '0 0 20px var(--color-gold)',
            margin: '0 auto',
        },
        podium: {
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-end',
            gap: '1rem',
            marginBottom: '4rem',
            height: '300px',
        },
        podiumCard: {
            width: '200px',
            background: 'rgba(10, 10, 18, 0.8)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '16px',
            padding: '1rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
            position: 'relative',
        },
        podiumBar: {
            width: '100%',
            borderRadius: '8px 8px 0 0',
            marginTop: 'auto', // Pushes text up if we want, or bar down
        },
        heroName: {
            fontFamily: 'var(--font-fantasy)',
            fontSize: '1.5rem',
            color: 'white',
            marginBottom: '0.5rem',
        },
        heroTitle: {
            fontSize: '0.9rem',
            color: 'var(--text-muted)',
            marginBottom: '1rem',
        },
        spending: {
            fontFamily: 'var(--font-display)',
            color: 'var(--color-gold)',
            fontSize: '1.2rem',
            fontWeight: 'bold',
        },
        list: {
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
            textAlign: 'left',
        },
        listItem: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '1rem 2rem',
            background: 'rgba(255,255,255,0.03)',
            borderBottom: '1px solid rgba(255,255,255,0.05)',
            transition: 'background 0.2s',
        },
        rank: {
            fontFamily: 'var(--font-display)',
            color: 'var(--text-muted)',
            width: '40px',
            fontSize: '1.2rem',
        },
    };

    const topThree = heroes.slice(0, 3);
    const rest = heroes.slice(3, 10);

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <button style={styles.backButton} onClick={onBack}>← Back</button>
                <h1 style={styles.titleMain}>🏆 HALL OF FAME</h1>
            </div>

            {loading ? (
                <div style={{ color: 'var(--color-mana)', fontSize: '1.5rem' }}>Calculating Glory...</div>
            ) : heroes.length === 0 ? (
                <div style={{ color: 'var(--text-muted)' }}>The pages of history are blank.</div>
            ) : (
                <>
                    {/* The Podium */}
                    <div style={styles.podium}>
                        {[1, 0, 2].map(idx => {
                            const hero = topThree[idx];
                            if (!hero) return null;
                            const height = idx === 0 ? '100%' : idx === 1 ? '85%' : '75%';
                            const scale = idx === 0 ? '1.1' : '1';
                            const zIndex = idx === 0 ? 10 : 1;

                            return (
                                <div key={hero.hero_name} style={{ ...styles.podiumCard, height: height, transform: `scale(${scale})`, zIndex: zIndex, borderTop: `4px solid ${idx === 0 ? '#FFD700' : idx === 1 ? '#C0C0C0' : '#CD7F32'}` }}>

                                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
                                        {idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}
                                    </div>
                                    <div style={styles.heroName}>{hero.hero_name}</div>
                                    <div style={styles.heroTitle}>{getTitle(hero.total_spent)}</div>
                                    <div style={styles.spending}>🪙 {hero.total_spent}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 'auto' }}>
                                        {hero.contracts_signed} Missions
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* The Rest */}
                    <div style={styles.list}>
                        <h3 style={{ fontFamily: 'var(--font-display)', borderBottom: '1px solid var(--color-mana)', paddingBottom: '0.5rem' }}>Honorable Mentions</h3>
                        {rest.map((hero, index) => (
                            <div key={hero.hero_name} style={styles.listItem}>
                                <div style={{ display: 'flex', alignItems: 'center' }}>
                                    <span style={styles.rank}>#{index + 4}</span>
                                    <span style={{ fontFamily: 'var(--font-body)', fontSize: '1.1rem' }}>{hero.hero_name}</span>
                                </div>
                                <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                                    <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{getTitle(hero.total_spent)}</span>
                                    <span style={{ color: 'var(--color-gold)', fontWeight: 'bold' }}>🪙 {hero.total_spent}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default HallOfFame;

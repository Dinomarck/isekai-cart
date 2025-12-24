import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';

const OrderHistory = ({ heroName, onBack }) => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const { data, error } = await supabase
                    .from('orders')
                    .select('*')
                    .eq('hero_name', heroName)
                    .order('created_at', { ascending: false });

                if (error) throw error;
                setOrders(data);
            } catch (error) {
                console.error('Error fetching contracts:', error);
            } finally {
                setLoading(false);
            }
        };

        if (heroName) {
            fetchOrders();
        }
    }, [heroName]);

    const styles = {
        container: {
            maxWidth: '800px',
            margin: '0 auto',
            padding: '2rem',
        },
        header: {
            display: 'flex',
            alignItems: 'center',
            marginBottom: '2rem',
        },
        backButton: {
            background: 'transparent',
            border: '1px solid var(--color-mana)',
            color: 'var(--color-mana)',
            padding: '0.5rem 1rem',
            borderRadius: '4px',
            cursor: 'pointer',
            marginRight: '1rem',
            fontFamily: 'var(--font-display)',
        },
        title: {
            fontFamily: 'var(--font-display)',
            color: 'white',
            fontSize: '2rem',
            textShadow: '0 0 10px var(--color-magic)',
            margin: 0,
        },
        list: {
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
        },
        orderCard: {
            background: 'rgba(10, 10, 18, 0.6)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '8px',
            padding: '1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
        },
        orderInfo: {
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
        },
        date: {
            color: 'var(--text-muted)',
            fontSize: '0.9rem',
            fontFamily: 'var(--font-body)',
        },
        details: {
            color: 'var(--text-main)',
            fontSize: '1.1rem',
        },
        highlight: {
            color: 'var(--color-mana)',
            fontWeight: 'bold',
        },
        total: {
            fontFamily: 'var(--font-display)',
            color: 'var(--color-gold)',
            fontSize: '1.5rem',
            textShadow: '0 0 5px var(--color-gold)',
        },
        empty: {
            textAlign: 'center',
            color: 'var(--text-muted)',
            padding: '4rem',
            fontStyle: 'italic',
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <button style={styles.backButton} onClick={onBack}>← Back to Shop</button>
                <h2 style={styles.title}>Library of Deeds</h2>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', color: 'var(--color-mana)' }}>
                    Consulting the Archives...
                </div>
            ) : orders.length === 0 ? (
                <div style={styles.empty}>
                    No signed contracts found in the archives. Start your adventure!
                </div>
            ) : (
                <div style={styles.list}>
                    {orders.map(order => (
                        <div key={order.id} style={styles.orderCard}>
                            <div style={styles.orderInfo}>
                                <div style={styles.date}>
                                    {new Date(order.created_at).toLocaleString()}
                                </div>
                                <div style={styles.details}>
                                    Destination: <span style={styles.highlight}>{order.realm}</span>
                                </div>
                                <div style={styles.details}>
                                    Guild: <span style={styles.highlight}>{order.guild}</span>
                                </div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    Via: {order.shipping_method === 'dragon' ? '🐉 Dragon Express' : '⚡ Instant Teleport'}
                                </div>
                            </div>
                            <div style={styles.total}>
                                🪙 {order.total}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default OrderHistory;

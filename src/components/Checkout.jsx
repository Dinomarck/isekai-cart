import React, { useState } from 'react';

import { supabase } from '../supabaseClient';

const Checkout = ({ heroName, totalGold, onConfirm, onCancel, onDamage }) => {
    const [formData, setFormData] = useState({
        guild: '',
        realm: 'Capital',
        shipping: 'dragon'
    });


    const handleSubmit = async (e) => {
        e.preventDefault();



        onConfirm(formData);
    };

    const styles = {
        container: {
            padding: '2rem',
            maxWidth: '600px',
            margin: '0 auto',
            background: 'rgba(10, 10, 18, 0.8)',
            backdropFilter: 'blur(20px)',
            border: '1px solid var(--color-mana)',
            borderRadius: '16px',
            boxShadow: '0 0 40px rgba(0, 0, 0, 0.5)',
            marginTop: '2rem',
        },
        header: {
            textAlign: 'center',
            marginBottom: '2rem',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            paddingBottom: '1rem',
        },
        title: {
            fontFamily: 'var(--font-display)',
            color: 'white',
            margin: 0,
        },
        field: {
            marginBottom: '1.5rem',
        },
        label: {
            display: 'block',
            color: 'var(--color-mana)',
            marginBottom: '0.5rem',
            fontFamily: 'var(--font-fantasy)',
        },
        input: {
            width: '100%',
            padding: '1rem',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.2)',
            color: 'white',
            borderRadius: '8px',
            fontFamily: 'var(--font-body)',
            outline: 'none',
        },
        select: {
            width: '100%',
            padding: '1rem',
            background: '#0a0a12',
            border: '1px solid rgba(255,255,255,0.2)',
            color: 'white',
            borderRadius: '8px',
            fontFamily: 'var(--font-body)',
        },
        radioGroup: {
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            background: 'rgba(255,255,255,0.02)',
            padding: '1rem',
            borderRadius: '8px',
        },
        radioLabel: {
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            cursor: 'pointer',
            color: 'var(--text-main)',
        },
        total: {
            fontSize: '1.5rem',
            textAlign: 'center',
            color: 'var(--color-gold)',
            margin: '2rem 0',
            fontFamily: 'var(--font-display)',
        },
        actions: {
            display: 'flex',
            gap: '1rem',
        },
        btnConfirm: {
            flex: 1,
            padding: '1rem',
            background: 'var(--color-mana)',
            color: '#000',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 'bold',
            cursor: 'pointer',
            fontFamily: 'var(--font-display)',
            textTransform: 'uppercase',
        },
        btnCancel: {
            flex: 1,
            padding: '1rem',
            background: 'transparent',
            color: 'var(--text-muted)',
            border: '1px solid var(--text-muted)',
            borderRadius: '8px',
            cursor: 'pointer',
            fontFamily: 'var(--font-display)',
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h2 style={styles.title}>FINALIZE CONTRACT</h2>
                <p style={{ color: 'var(--text-muted)' }}>Complete payment to acquire artifacts</p>
            </div>

            <form onSubmit={handleSubmit}>
                <div style={styles.field}>
                    <label style={styles.label}>Adventurer Name</label>
                    <input
                        style={{ ...styles.input, opacity: 0.7, cursor: 'not-allowed' }}
                        value={heroName}
                        readOnly
                    />
                </div>

                <div style={styles.field}>
                    <label style={styles.label}>Guild / Party Name</label>
                    <input
                        style={styles.input}
                        placeholder="e.g. Silver Wings"
                        value={formData.guild}
                        onChange={e => setFormData({ ...formData, guild: e.target.value })}
                        required
                    />
                </div>

                <div style={styles.field}>
                    <label style={styles.label}>Destination Realm</label>
                    <select
                        style={styles.select}
                        value={formData.realm}
                        onChange={e => setFormData({ ...formData, realm: e.target.value })}
                    >
                        <option value="Capital">Royal Capital</option>
                        <option value="Forest">Forest of Whispers</option>
                        <option value="Volcano">Dragon's Maw Volcano</option>
                        <option value="Sky">Floating Isles</option>
                    </select>
                </div>

                <div style={styles.field}>
                    <label style={styles.label}>Shipping Method</label>
                    <div style={styles.radioGroup}>
                        <label style={styles.radioLabel}>
                            <input
                                type="radio"
                                name="shipping"
                                value="dragon"
                                checked={formData.shipping === 'dragon'}
                                onChange={e => setFormData({ ...formData, shipping: e.target.value })}
                            />
                            Dragon Express (2 Days) - Free
                        </label>
                        <label style={styles.radioLabel}>
                            <input
                                type="radio"
                                name="shipping"
                                value="teleport"
                                checked={formData.shipping === 'teleport'}
                                onChange={e => setFormData({ ...formData, shipping: e.target.value })}
                            />
                            Instant Teleportation (+50 Gold)
                        </label>
                    </div>
                </div>



                <div style={styles.total}>
                    Total Due: 🪙 {formData.shipping === 'teleport' ? totalGold + 50 : totalGold}
                </div>

                <div style={styles.actions}>
                    <button type="button" style={styles.btnCancel} onClick={onCancel}>
                        RETREAT
                    </button>
                    <button type="submit" style={styles.btnConfirm}>
                        CONFIRM PURCHASE
                    </button>
                </div>
            </form>
        </div>
    );
};

export default Checkout;

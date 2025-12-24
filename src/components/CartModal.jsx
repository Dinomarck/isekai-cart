import React from 'react';

const CartModal = ({ isOpen, onClose, cartItems, totalGold, onCheckout, onRemove }) => {
    if (!isOpen) return null;

    const styles = {
        overlay: {
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(0, 0, 0, 0.8)',
            zIndex: 1000,
            display: 'flex',
            justifyContent: 'flex-end',
        },
        panel: {
            width: '400px',
            maxWidth: '100%',
            height: '100%',
            background: 'var(--bg-abyss)',
            borderLeft: '2px solid var(--color-mana)',
            boxShadow: '-10px 0 40px rgba(0, 240, 255, 0.1)',
            display: 'flex',
            flexDirection: 'column',
            animation: 'slideIn 0.3s ease-out',
            cursor: 'default',
        },
        header: {
            padding: '1.5rem',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'rgba(0, 240, 255, 0.05)',
        },
        title: {
            fontFamily: 'var(--font-display)',
            color: 'var(--color-mana)',
            margin: 0,
        },
        closeBtn: {
            background: 'transparent',
            border: 'none',
            color: 'var(--text-muted)',
            fontSize: '1.5rem',
            cursor: 'pointer',
        },
        content: {
            flex: 1,
            overflowY: 'auto',
            padding: '1.5rem',
        },
        empty: {
            textAlign: 'center',
            color: 'var(--text-muted)',
            marginTop: '2rem',
        },
        item: {
            display: 'flex',
            gap: '1rem',
            marginBottom: '1rem',
            padding: '1rem',
            background: 'rgba(255,255,255,0.03)',
            borderRadius: '8px',
            border: '1px solid rgba(255,255,255,0.05)',
        },
        itemImg: {
            width: '60px',
            height: '60px',
            objectFit: 'cover',
            borderRadius: '4px',
        },
        itemInfo: {
            flex: 1,
        },
        itemName: {
            color: 'white',
            margin: '0 0 0.5rem 0',
            fontFamily: 'var(--font-body)',
        },
        itemPrice: {
            color: 'var(--color-gold)',
            fontWeight: 'bold',
        },
        footer: {
            padding: '2rem',
            borderTop: '1px solid rgba(255,255,255,0.1)',
            background: 'rgba(0, 0, 0, 0.2)',
        },
        totalRow: {
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '1.5rem',
            fontSize: '1.2rem',
            fontFamily: 'var(--font-display)',
            color: 'white',
        },
        checkoutBtn: {
            width: '100%',
            padding: '1rem',
            background: 'var(--color-mana)',
            color: '#000',
            border: 'none',
            borderRadius: '4px',
            fontWeight: 'bold',
            fontSize: '1rem',
            cursor: 'pointer',
            textTransform: 'uppercase',
        }
    };

    return (
        <div style={styles.overlay} onClick={onClose}>
            <div style={styles.panel} onClick={e => e.stopPropagation()}>
                <div style={styles.header}>
                    <h2 style={styles.title}>INVENTORY</h2>
                    <button style={styles.closeBtn} onClick={onClose}>×</button>
                </div>

                <div style={styles.content}>
                    {cartItems.length === 0 ? (
                        <div style={styles.empty}>Your inventory is empty.</div>
                    ) : (
                        cartItems.map((item, index) => (
                            <div key={`${item.id}-${index}`} style={styles.item}>
                                <img src={item.image} alt={item.name} style={styles.itemImg} />
                                <div style={styles.itemInfo}>
                                    <h4 style={styles.itemName}>{item.name}</h4>
                                    <div style={styles.itemPrice}>🪙 {item.price}</div>
                                </div>
                                <button
                                    onClick={() => onRemove(index)}
                                    style={{
                                        background: 'transparent',
                                        border: '1px solid #ff4444',
                                        color: '#ff4444',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        padding: '0 8px',
                                        marginLeft: 'auto'
                                    }}
                                >
                                    🗑️
                                </button>
                            </div>
                        ))
                    )}
                </div>

                <div style={styles.footer}>
                    <div style={styles.totalRow}>
                        <span>TOTAL WEALTH:</span>
                        <span style={{ color: 'var(--color-gold)' }}>🪙 {totalGold}</span>
                    </div>
                    <button
                        style={styles.checkoutBtn}
                        onClick={onCheckout}
                        disabled={cartItems.length === 0}
                    >
                        FINALIZAR CONTRATO
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CartModal;

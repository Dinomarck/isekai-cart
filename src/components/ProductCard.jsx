import React, { useState } from 'react';

const ProductCard = ({ product, onAddToCart }) => {
    const { name, price, image } = product;
    const [imageLoaded, setImageLoaded] = useState(false);

    const styles = {
        card: {
            background: 'rgba(255, 255, 255, 0.03)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(0, 240, 255, 0.3)', // Subtle mana border
            borderRadius: '16px',
            padding: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
            position: 'relative',
            overflow: 'hidden',
        },
        imageContainer: {
            width: '100%',
            height: '250px', // Fixed height as requested
            background: '#0a0a12', // Dark background for loading
            borderRadius: '12px',
            overflow: 'hidden',
            position: 'relative',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
        },
        image: {
            width: '100%',
            height: '100%',
            objectFit: 'contain', // Ensure logo/item doesn't get cropped
            transition: 'opacity 0.5s ease',
            opacity: imageLoaded ? 1 : 0,
        },
        loader: {
            position: 'absolute',
            color: 'var(--color-mana)',
            fontFamily: 'var(--font-display)',
            fontSize: '0.9rem',
            animation: 'pulse 1.5s infinite',
        },
        info: {
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
        },
        name: {
            fontFamily: 'var(--font-display)',
            fontSize: '1.2rem',
            color: 'var(--color-mana)',
            margin: 0,
        },
        price: {
            fontFamily: 'var(--font-body)',
            fontSize: '1rem',
            color: 'var(--color-gold)',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            gap: '0.3rem',
        },
        button: {
            marginTop: 'auto',
            padding: '0.8rem',
            background: 'transparent',
            border: '1px solid var(--color-mana)',
            color: 'var(--color-mana)',
            fontFamily: 'var(--font-display)',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            borderRadius: '8px',
            transition: 'all 0.2s ease',
            position: 'relative',
            overflow: 'hidden',
            cursor: 'pointer',
        },
    };

    return (
        <div
            className="product-card"
            style={styles.card}
            onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-10px) scale(1.02)';
                e.currentTarget.style.boxShadow = '0 0 20px rgba(0, 240, 255, 0.4)';
                e.currentTarget.style.borderColor = 'var(--color-mana)';
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0) scale(1)';
                e.currentTarget.style.boxShadow = 'none';
                e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.3)';
            }}
        >
            <div style={styles.imageContainer}>
                {!imageLoaded && (
                    <div style={styles.loader}>Loading...</div>
                )}
                <img
                    src={image}
                    alt={name}
                    style={styles.image}
                    onLoad={() => setImageLoaded(true)}
                />
            </div>

            <div style={styles.info}>
                <h3 style={styles.name}>{name}</h3>
                <p style={styles.price}>🪙 {price} Gold</p>
            </div>

            <button
                style={styles.button}
                onMouseEnter={(e) => {
                    e.target.style.background = 'var(--color-mana)';
                    e.target.style.color = '#000';
                    e.target.style.boxShadow = '0 0 15px var(--color-mana)';
                }}
                onMouseLeave={(e) => {
                    e.target.style.background = 'transparent';
                    e.target.style.color = 'var(--color-mana)';
                    e.target.style.boxShadow = 'none';
                }}
                onClick={() => onAddToCart(product)}
            >
                Add to Inventory
            </button>
            <style>{`
                @keyframes pulse {
                    0% { opacity: 0.5; }
                    50% { opacity: 1; text-shadow: 0 0 10px var(--color-mana); }
                    100% { opacity: 0.5; }
                }
            `}</style>
        </div>
    );
};

export default ProductCard;

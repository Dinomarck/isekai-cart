import React, { useState } from 'react';
import { supabase } from '../supabaseClient';

const Auth = ({ onLogin }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: ''
    });
    const [error, setError] = useState(null);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError(null);
    };

    const checkAndCreateProfile = async (user, session) => {
        try {
            // 1. Check if profile exists
            const { data: existingProfile } = await supabase
                .from('profiles')
                .select('id')
                .eq('id', user.id)
                .single();

            if (existingProfile) {
                // Profile exists, we are good
                if (onLogin) onLogin(session);
                return;
            }

            // 2. Profile missing? Create it using EXACT SCHEMA DEFAULTS
            console.log("Creating new profile for:", user.email);

            const newProfile = {
                id: user.id,
                username: formData.username || user.email.split('@')[0],
                email: user.email,
                level: 1,
                exp: 0,
                gold: 500,
                hp_current: 100,
                hp_max: 100,
                atk: 10,
                def: 5,  // Schema default
                vel: 5,  // Schema default
                rank: 'Novice',
                str: 5, // Schema default
                agi: 5, // Schema default
                int: 5, // Schema default
                stat_points: 0
            };

            const { error: insertError } = await supabase
                .from('profiles')
                .insert([newProfile]);

            if (insertError) {
                console.error("Profile insert error:", insertError);
                throw new Error("Failed to create adventurer profile. " + insertError.message);
            }

            // Success
            if (onLogin) onLogin(session);

        } catch (err) {
            console.error("Profile check failed:", err);
            setError(err.message);
        }
    };

    const handleAuth = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            let result;

            if (isLogin) {
                // LOGIN
                result = await supabase.auth.signInWithPassword({
                    email: formData.email,
                    password: formData.password,
                });
            } else {
                // REGISTER
                if (!formData.username.trim()) {
                    throw new Error("Username is required.");
                }
                result = await supabase.auth.signUp({
                    email: formData.email,
                    password: formData.password,
                    options: {
                        data: {
                            username: formData.username
                        }
                    }
                });
            }

            const { data, error: authError } = result;

            if (authError) throw authError;

            if (data?.user && data?.session) {
                // Auth successful, check profile
                await checkAndCreateProfile(data.user, data.session);
            } else if (data?.user && !data?.session) {
                // Registration successful but email confirmation required (usually)
                // OR auto-confirm is enabled but session handling varies.
                alert("Registration successful! Please check your email or log in.");
                setIsLogin(true);
            }

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const styles = {
        container: {
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
            fontFamily: 'var(--font-display)',
            color: 'white'
        },
        card: {
            background: 'rgba(0, 0, 0, 0.6)',
            padding: '3rem',
            borderRadius: '16px',
            border: '1px solid var(--color-gold)',
            boxShadow: '0 0 20px rgba(255, 215, 0, 0.2)',
            width: '100%',
            maxWidth: '400px',
            textAlign: 'center'
        },
        input: {
            width: '100%',
            padding: '12px',
            margin: '10px 0',
            background: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.2)',
            color: 'white',
            borderRadius: '4px'
        },
        button: {
            width: '100%',
            padding: '12px',
            margin: '20px 0',
            background: 'var(--color-gold)',
            color: 'black',
            fontWeight: 'bold',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '1rem'
        },
        error: {
            color: '#ff6b6b',
            marginBottom: '1rem',
            fontSize: '0.9rem'
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h1 style={{ fontFamily: 'var(--font-fantasy)', color: 'var(--color-gold)', marginBottom: '0.5rem' }}>
                    ISEKAI CART
                </h1>
                <p style={{ color: '#aaa', marginBottom: '2rem' }}>
                    {isLogin ? 'Access the Guild' : 'Begin your Adventure'}
                </p>

                {error && <div style={styles.error}>{error}</div>}

                <form onSubmit={handleAuth}>
                    {!isLogin && (
                        <input
                            name="username"
                            type="text"
                            placeholder="Hero Name"
                            value={formData.username}
                            onChange={handleChange}
                            style={styles.input}
                        />
                    )}
                    <input
                        name="email"
                        type="email"
                        placeholder="Email"
                        value={formData.email}
                        onChange={handleChange}
                        style={styles.input}
                    />
                    <input
                        name="password"
                        type="password"
                        placeholder="Password"
                        value={formData.password}
                        onChange={handleChange}
                        style={styles.input}
                    />

                    <button type="submit" style={styles.button} disabled={loading}>
                        {loading ? 'Processing...' : (isLogin ? 'Login' : 'Register')}
                    </button>
                </form>

                <div
                    onClick={() => setIsLogin(!isLogin)}
                    style={{ cursor: 'pointer', color: 'var(--color-mana)', textDecoration: 'underline' }}
                >
                    {isLogin ? "New here? Create account" : "Already have an account? Login"}
                </div>
            </div>
        </div>
    );
};

export default Auth;

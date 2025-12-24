import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../supabaseClient';
import { quizData } from '../data/quizData';
import Leaderboard from './Leaderboard';

const GuildBoard = ({ profile, onUpdateStats, onShowToast, onRefetchProfile }) => {
    const [activeMission, setActiveMission] = useState(null);
    const [gameState, setGameState] = useState('IDLE'); // IDLE, PLAYING, WON, LOST
    const [questions, setQuestions] = useState([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [hearts, setHearts] = useState(3);
    const [timeLeft, setTimeLeft] = useState(0);
    const [feedback, setFeedback] = useState(null);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const [shake, setShake] = useState(false);
    const timerRef = useRef(null);

    // Initial Setup
    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Game Timer
    useEffect(() => {
        if (gameState === 'PLAYING' && timeLeft > 0) {
            timerRef.current = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
        } else if (gameState === 'PLAYING' && timeLeft === 0) {
            handleTimeOut();
        }
        return () => clearTimeout(timerRef.current);
    }, [timeLeft, gameState]);

    // UI Styles
    const styles = {
        container: {
            padding: isMobile ? '1rem' : '2rem',
            maxWidth: '1200px',
            margin: '0 auto',
            paddingBottom: '4rem'
        },
        title: {
            fontFamily: 'var(--font-fantasy)',
            fontSize: '3rem',
            color: 'var(--color-gold)',
            textAlign: 'center',
            marginBottom: '3rem',
            textShadow: '0 0 20px rgba(255, 215, 0, 0.3)'
        },
        grid: {
            display: 'flex',
            flexDirection: isMobile ? 'column' : 'row',
            flexWrap: 'wrap',
            gap: '2rem',
            justifyContent: 'center'
        },
        card: {
            width: isMobile ? '100%' : '300px',
            background: 'rgba(10, 10, 18, 0.8)',
            border: '1px solid var(--color-mana)',
            borderRadius: '16px',
            padding: '1.5rem',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            transition: 'transform 0.2s'
        },
        rankBadge: {
            background: 'var(--color-danger)',
            color: 'white',
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '0.8rem',
            alignSelf: 'flex-start',
            fontWeight: 'bold',
            textTransform: 'uppercase'
        },
        modalOverlay: {
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.95)',
            zIndex: 1000,
            display: 'flex', justifyContent: 'center', alignItems: 'center'
        },
        modal: {
            background: '#1a1a2e',
            border: '2px solid var(--color-gold)',
            padding: '2rem',
            borderRadius: '16px',
            width: '90%',
            maxWidth: '600px',
            textAlign: 'center',
            position: 'relative'
        }
    };

    // Static English Missions
    const missions = [
        {
            id: 1, title: "Slime Extermination", rank: "D",
            description: "A horde of slimes is attacking! Answer 3 easy questions to defeat them.",
            difficulty: "easy", questionCount: 3, timePerQuestion: 20,
            rewardGold: 50, rewardExp: 20, damageOnFail: 5
        },
        {
            id: 2, title: "Potion Delivery", rank: "B",
            description: "The Alchemist needs help. Solve 5 medium riddles to deliver the potions.",
            difficulty: "medium", questionCount: 5, timePerQuestion: 15,
            rewardGold: 100, rewardExp: 50, damageOnFail: 15
        },
        {
            id: 3, title: "Dragon Riddle", rank: "S",
            description: "An Ancient Dragon challenges you. Survive 15 hard questions... if you dare.",
            difficulty: "hard", questionCount: 15, timePerQuestion: 10,
            rewardGold: 500, rewardExp: 200, damageOnFail: 50
        }
    ];

    const handleMissionClick = (mission) => {
        const pool = quizData.filter(q => q.difficulty === mission.difficulty);
        const shuffled = [...pool].sort(() => 0.5 - Math.random()).slice(0, mission.questionCount);

        if (shuffled.length < mission.questionCount) {
            if (onShowToast) onShowToast("Not enough questions in the archives!", "error");
            return;
        }

        setQuestions(shuffled);
        setCurrentQuestionIndex(0);
        setHearts(3);
        setTimeLeft(mission.timePerQuestion);
        setGameState('PLAYING');
        setFeedback(null);
        setActiveMission(mission);
    };

    const handleAnswer = (option, correct) => {
        if (option === correct) {
            setFeedback({ type: 'success', message: "Correct!" });
            setTimeout(nextQuestion, 500);
        } else {
            loseHeart("Wrong answer!");
        }
    };

    const loseHeart = async (reason) => {
        const newHearts = hearts - 1;
        setHearts(newHearts);

        const damage = activeMission.damageOnFail;
        const newHp = Math.max(0, (profile?.hp_current || 100) - damage);

        setFeedback({ type: 'error', message: `${reason} -${damage} HP` });

        // Visual Feedback
        setShake(true);
        setTimeout(() => setShake(false), 500);

        // --- DATABASE UPDATE (IMMEDIATE) ---
        if (profile?.id) {
            const { error } = await supabase.from('profiles')
                .update({ hp_current: newHp })
                .eq('id', profile.id);

            if (!error && onUpdateStats) {
                onUpdateStats({ hp_current: newHp });
            }
        }

        if (newHearts <= 0) {
            endGame(false, reason);
        } else {
            // Delay next question slightly to let user see the error
            setTimeout(() => {
                nextQuestion();
            }, 1000);
        }
    };

    const handleTimeOut = () => loseHeart("Time's up!");

    const nextQuestion = () => {
        setFeedback(null);
        if (currentQuestionIndex + 1 >= questions.length) endGame(true);
        else {
            setCurrentQuestionIndex(prev => prev + 1);
            setTimeLeft(activeMission.timePerQuestion);
        }
    };

    const endGame = async (win, reason = "") => {
        setGameState(win ? 'WON' : 'LOST');
        clearTimeout(timerRef.current);

        try {
            if (win) {
                const { data, error } = await supabase.rpc('complete_mission', {
                    gold_reward: activeMission.rewardGold,
                    exp_reward: activeMission.rewardExp
                });
                if (error) throw error;
                if (onShowToast) onShowToast(`Victory! Earned ${activeMission.rewardGold} G and ${activeMission.rewardExp} XP!`, 'success');
                if (onUpdateStats) onUpdateStats({ gold: data.new_gold, exp: data.new_exp, level: data.new_level });
            } else {
                const { data, error } = await supabase.rpc('take_damage', { damage_amount: activeMission.damageOnFail });
                if (error) throw error;
                // Force sync HP
                if (profile?.id) await supabase.from('profiles').update({ hp_current: data.new_hp }).eq('id', profile.id);

                if (onShowToast) onShowToast(`Mission Failed! ${reason} (-${activeMission.damageOnFail} HP)`, 'error');
                if (onUpdateStats) onUpdateStats({ hp_current: data.new_hp });
            }
            if (onRefetchProfile) await onRefetchProfile();
        } catch (err) {
            console.error(err);
            if (onShowToast) onShowToast("Error updating status", "error");
        }
    };

    // --- RENDER MODAL ---
    if (activeMission && gameState !== 'IDLE') {
        const q = questions[currentQuestionIndex];
        const pct = (timeLeft / activeMission.timePerQuestion) * 100;

        return (
            <div style={styles.modalOverlay}>
                <div style={{
                    ...styles.modal,
                    transform: shake ? 'translate(5px, 0)' : 'none',
                    borderColor: shake ? 'red' : 'var(--color-gold)',
                    boxShadow: shake ? '0 0 50px red' : '0 0 60px rgba(255, 215, 0, 0.2)',
                    transition: 'all 0.1s'
                }}>
                    {gameState === 'PLAYING' ? (
                        <>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <span style={styles.rankBadge}>Q {currentQuestionIndex + 1} / {activeMission.questionCount}</span>
                                <div style={{ fontSize: '1.5rem' }}>{Array(3).fill(0).map((_, i) => i < hearts ? '❤️' : '🖤')}</div>
                            </div>

                            <div style={{ width: '100%', height: '8px', background: '#333', borderRadius: '4px', overflow: 'hidden', marginBottom: '2rem' }}>
                                <div style={{ width: `${pct}%`, height: '100%', background: pct < 30 ? 'red' : 'var(--color-gold)', transition: 'width 1s linear' }} />
                            </div>

                            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', marginBottom: '2rem', minHeight: '60px' }}>
                                {q?.question}
                            </div>

                            {feedback && <div style={{ color: feedback.type === 'success' ? 'lime' : 'red', fontSize: '1.2rem', marginBottom: '1rem', fontWeight: 'bold' }}>{feedback.message}</div>}

                            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '1rem' }}>
                                {q?.options.map((opt, i) => (
                                    <button
                                        key={i}
                                        onClick={() => !feedback && handleAnswer(opt, q.correct)}
                                        style={{
                                            background: 'rgba(255,255,255,0.05)',
                                            border: '1px solid var(--color-mana)',
                                            padding: '1.5rem',
                                            color: 'white',
                                            cursor: 'pointer',
                                            borderRadius: '8px',
                                            fontSize: '1rem',
                                            transition: 'background 0.2s'
                                        }}
                                        onMouseEnter={e => !feedback && (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
                                        onMouseLeave={e => !feedback && (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                                    >
                                        {opt}
                                    </button>
                                ))}
                            </div>
                        </>
                    ) : (
                        // WIN / LOSS SCREEN
                        <div>
                            <h1 style={{ fontFamily: 'var(--font-fantasy)', fontSize: '3rem', color: gameState === 'WON' ? 'var(--color-gold)' : 'red', marginBottom: '1rem' }}>
                                {gameState === 'WON' ? 'MISSION ACCOMPLISHED' : 'MISSION FAILED'}
                            </h1>
                            <p style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>
                                {gameState === 'WON' ? `You claimed the bounty of ${activeMission.title}!` : "Retreat and tend to your wounds..."}
                            </p>
                            <button
                                onClick={() => { setActiveMission(null); setGameState('IDLE'); }}
                                style={{ width: '100%', padding: '1rem', background: 'var(--color-mana)', border: 'none', color: 'white', fontSize: '1.2rem', borderRadius: '8px', cursor: 'pointer' }}
                            >
                                Return to Guild
                            </button>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // --- RENDER MAIN BOARD ---
    return (
        <div style={styles.container}>
            <h1 style={styles.title}>🛡️ GUILD QUEST BOARD</h1>

            <div style={styles.grid}>
                {missions.map(m => (
                    <div
                        key={m.id}
                        style={styles.card}
                        onClick={() => handleMissionClick(m)}
                        onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={styles.rankBadge}>Rank {m.rank}</span>
                            <span style={{ color: 'var(--color-gold)' }}>💰 {m.rewardGold} G</span>
                        </div>
                        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', margin: 0 }}>{m.title}</h3>
                        <p style={{ color: 'var(--text-muted)' }}>{m.description}</p>
                        <div style={{ fontSize: '0.9rem', color: 'var(--color-mana)', marginTop: 'auto' }}>
                            {m.questionCount} Questions • {m.timePerQuestion}s Timer • -{m.damageOnFail} HP
                        </div>
                    </div>
                ))}
            </div>

            {/* MODULAR LEADERBOARD */}
            <Leaderboard />

        </div>
    );
};

export default GuildBoard;

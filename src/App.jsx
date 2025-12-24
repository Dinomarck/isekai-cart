import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import Navbar from './components/Navbar'
import ProductCard from './components/ProductCard'
import Auth from './components/Auth'
import CartModal from './components/CartModal'
import Checkout from './components/Checkout'
import SuccessView from './components/SuccessView'
import OrderHistory from './components/OrderHistory'
import HallOfFame from './components/HallOfFame'
import GuildBoard from './components/GuildBoard'
import CharacterSheet from './components/CharacterSheet'
import Changelog from './components/Changelog'
import Toast from './components/Toast'
import './App.css'
import { TRANSLATIONS } from './constants/translations';

function App() {
  // State
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('isekaiCart');
    return saved ? JSON.parse(saved) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCharSheetOpen, setIsCharSheetOpen] = useState(false);
  const [isChangelogOpen, setIsChangelogOpen] = useState(false);
  const [currentView, setCurrentView] = useState('guild'); // Default to GUILD now
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null); // { message, type }
  const [language, setLanguage] = useState('ES'); // 'ES' or 'EN'
  const t = TRANSLATIONS[language];

  // Auth & Profile Listener
  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        fetchProfile(session.user.id);
      } else {
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error fetching adventurer profile:', error);
    }
  };

  useEffect(() => {
    localStorage.setItem('isekaiCart', JSON.stringify(cart));
  }, [cart]);

  // Fetch Products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase.from('products').select('*');
        if (error) throw error;
        setProducts(data);
      } catch (error) {
        console.error('Error fetching artifacts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCart([]);
    setIsCartOpen(false);
  };

  const handleAddToCart = (product) => {
    setCart(prev => [...prev, product]);
  };

  const handleRemoveFromCart = (index) => {
    setCart(prev => prev.filter((_, i) => i !== index));
  };

  const totalGold = cart.reduce((sum, item) => sum + item.price, 0);

  const startCheckout = () => {
    setIsCartOpen(false);
    setCurrentView('checkout');
  };

  const confirmPurchase = async (checkoutData) => {
    const { guild, realm, shipping } = checkoutData;
    const shippingCost = shipping === 'teleport' ? 50 : 0;
    const totalCost = totalGold + shippingCost;

    if (profile.gold < totalCost) {
      setToast({ message: "Not enough Gold!", type: "error" });
      return;
    }

    try {
      // 1. Deduct Gold from Profile
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ gold: profile.gold - totalCost })
        .eq('id', session.user.id);

      if (profileError) throw profileError;

      // 2. Insert Items into Inventory Table
      // We assume product names are unique enough or we just stack them. 
      // The schema has unique(user_id, item_name). So we must use UPSERT looking for conflicts?
      // Or just simple insert and let it fail?
      // Better: Process items one by one or grouped.

      const inventoryUpdates = cart.map(item => ({
        user_id: session.user.id,
        item_name: item.name,
        category: item.name.toLowerCase().includes('potion') ? 'POTION' : 'OTHER',
        quantity: 1, // Default to 1 per row for now, or we could aggregate logic later
        item_stats: item.name.toLowerCase().includes('potion') ? { heal_amount: 20 } : {}
      }));

      // Using upsert to handle duplicates if schema enforces unique (user_id, item_name)
      // If unique constraint exists, we should probably increment quantity.
      // But Supabase simple insert might fail. 
      // Let's try upsert with onConflict.
      // However, managing quantity increment in pure client-side upsert without reading first is hard?
      // Actually, let's just insert. If it fails due to unique constraint, we assume user already has it.
      // Ideally we would increment.
      // For this task, strict adherence to "inserta una nueva fila" implies likely multiple rows allowed OR simple insertion.
      // But user schema: constraint inventory_user_id_item_name_key unique (user_id, item_name).
      // So we CANNOT just insert a new row if they have it. We must UPSERT (update quantity).

      // Since client-side increment is tricky in one go:
      // We will loop and Upsert carefully, or just simplified to "Ignore duplicate" if user didn't ask for stacking?
      // User said: "category text not null, quantity integer null default 1".
      // Let's try to do a robust "Check then Insert or Update".

      for (const item of cart) {
        const { data: existing } = await supabase
          .from('inventory')
          .select('id, quantity')
          .eq('user_id', session.user.id)
          .eq('item_name', item.name)
          .single();

        if (existing) {
          await supabase
            .from('inventory')
            .update({ quantity: existing.quantity + 1 })
            .eq('id', existing.id);
        } else {
          await supabase
            .from('inventory')
            .insert({
              user_id: session.user.id,
              item_name: item.name,
              category: item.name.toLowerCase().includes('potion') ? 'POTION' : 'OTHER',
              quantity: 1,
              item_stats: item.name.toLowerCase().includes('potion') ? { heal_amount: 20 } : {}
            });
        }
      }

      // 3. Save Order Record
      await supabase.from('orders').insert([{
        hero_name: profile.username || 'Unknown Hero',
        guild: guild,
        realm: realm,
        shipping_method: shipping,
        total: totalCost
      }]);

      // 4. Update Local State
      setProfile(prev => ({ ...prev, gold: prev.gold - totalCost }));
      setToast({ message: 'Purchase Successful! Added to Backpack.', type: 'success' });

      // 5. Cleanup
      setCurrentView('success');
      setCart([]);
      localStorage.removeItem('isekaiCart');

    } catch (error) {
      console.error('Purchase failed:', error);
      setToast({ message: 'Transaction Failed: ' + error.message, type: 'error' });
      // Ideally revert gold here, but simple error handling for now.
    }
  };

  const handleMissionComplete = () => {
    setCurrentView('shop');
  };

  const handleResurrect = async () => {
    try {
      const { data, error } = await supabase.rpc('resurrect');
      if (error) throw error;
      setProfile(prev => ({
        ...prev,
        hp_current: data.new_hp,
        exp: data.new_exp,
        level: data.new_level
      }));
    } catch (error) {
      console.error("Resurrection failed:", error);
    }
  };

  // Filter Logic
  const filteredProducts = products.filter(p => {
    if (selectedCategory === 'ALL') return true;
    // Heuristic for categories based on name or potential future category column
    const name = p.name.toUpperCase();
    if (selectedCategory === 'POTIONS') return name.includes('POTION') || name.includes('ELIXIR');
    if (selectedCategory === 'WEAPONS') return name.includes('SWORD') || name.includes('BLADE') || name.includes('BOW') || name.includes('STAFF');
    if (selectedCategory === 'ARMOR') return name.includes('ARMOR') || name.includes('SHIELD') || name.includes('HELM');
    return true;
  });

  const categories = ['ALL', 'WEAPONS', 'ARMOR', 'POTIONS'];

  // GAME OVER OVERLAY (High Priority)
  if (profile && profile.hp_current <= 0) {
    return (
      <div style={{
        position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
        background: 'black', color: 'red', zIndex: 99999,
        display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
        fontFamily: 'var(--font-fantasy)'
      }}>
        <h1 style={{ fontSize: '5rem', marginBottom: '2rem', textShadow: '0 0 20px red' }}>💀 HAS CAÍDO EN COMBATE</h1>
        <p style={{ color: 'grey', fontSize: '1.5rem', marginBottom: '3rem' }}>Tu aventura ha terminado... ¿o no?</p>

        <button
          onClick={handleResurrect}
          style={{
            background: 'transparent', border: '2px solid red', color: 'red',
            padding: '1rem 3rem', fontSize: '1.5rem', cursor: 'pointer',
            fontFamily: 'var(--font-display)', textTransform: 'uppercase',
            boxShadow: '0 0 15px red', transition: 'all 0.3s'
          }}
          onMouseEnter={e => { e.target.style.background = 'red'; e.target.style.color = 'black' }}
          onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = 'red' }}
        >
          🔥 RESURRECT (Penalty: -1 Level)
        </button>
      </div>
    );
  }

  if (!session) {
    return <Auth />;
  }

  if (currentView === 'success') {
    return <SuccessView onComplete={handleMissionComplete} />;
  }

  if (currentView === 'history') {
    return (
      <div className="app-main">
        <Navbar
          userName={profile?.username || 'Adventurer'}
          userStats={profile}
          cartCount={cart.length}
          onCartClick={() => setIsCartOpen(true)}
          onLogout={handleLogout}
          onHistoryClick={() => setCurrentView('history')}
          onChangelogClick={() => setIsChangelogOpen(true)}
          language={language}
          setLanguage={setLanguage}
          t={t}
        />
        <div className="app-container">
          <OrderHistory heroName={profile?.username || 'Adventurer'} onBack={() => setCurrentView('shop')} />
        </div>
      </div>
    );
  }

  if (currentView === 'hall_of_fame') {
    return (
      <div className="app-main">
        <Navbar
          userName={profile?.username || 'Adventurer'}
          userStats={profile}
          cartCount={cart.length}
          onCartClick={() => setIsCartOpen(true)}
          onLogout={handleLogout}
          onHistoryClick={() => setCurrentView('history')}
          onHallOfFameClick={() => setCurrentView('hall_of_fame')}
          onChangelogClick={() => setIsChangelogOpen(true)}
          language={language}
          setLanguage={setLanguage}
          t={t}
        />
        <div className="app-container">
          <HallOfFame onBack={() => setCurrentView('shop')} />
        </div>
      </div>
    );
  }

  return (
    <div className="app-main">
      <Navbar
        userName={profile?.username || 'Adventurer'}
        userStats={profile}
        cartCount={cart.length}
        onCartClick={() => setIsCartOpen(true)}
        onLogout={handleLogout}
        onHistoryClick={() => setCurrentView('history')}
        onHallOfFameClick={() => setCurrentView('hall_of_fame')}
        currentView={currentView}
        onViewChange={setCurrentView}
        onRankClick={() => setIsCharSheetOpen(true)}
        onChangelogClick={() => setIsChangelogOpen(true)}
        language={language}
        setLanguage={setLanguage}
        t={t}
      />

      <CartModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        totalGold={totalGold}
        onCheckout={startCheckout}
        onRemove={handleRemoveFromCart}
      />

      <CharacterSheet
        isOpen={isCharSheetOpen}
        onClose={() => setIsCharSheetOpen(false)}
        profile={profile}
        onUpdateProfile={(updates) => setProfile(prev => ({ ...prev, ...updates }))}
        onShowToast={(msg, type = 'success') => setToast({ message: msg, type })}
      />

      {isChangelogOpen && <Changelog onClose={() => setIsChangelogOpen(false)} />}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <div className="app-container">
        {currentView === 'checkout' ? (
          <Checkout
            heroName={profile?.username || 'Adventurer'}
            totalGold={totalGold}
            onConfirm={confirmPurchase}
            onCancel={() => setCurrentView('shop')}
          />
        ) : currentView === 'guild' ? (
          <GuildBoard
            onUpdateStats={(newStats) => setProfile(prev => ({ ...prev, ...newStats }))}
            onRefetchProfile={() => session && fetchProfile(session.user.id)}
            onShowToast={(msg, type) => setToast({ message: msg, type: type || 'success' })}
            t={t}
            language={language}
          />
        ) : (
          <>
            <header style={{ margin: '4rem 0', textAlign: 'center' }}>
              <h1 style={{
                fontSize: '3.5rem',
                textShadow: '0 0 20px var(--color-mana)',
                marginBottom: '1rem'
              }}>
                Adventurer's Catalog
              </h1>
              <p style={{
                fontFamily: 'var(--font-fantasy)',
                fontSize: '1.2rem',
                color: 'var(--text-muted)'
              }}>
                Rare artifacts for your next journey into the unknown.
              </p>
            </header>

            {/* CATEGORY FILTERS */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '2rem' }}>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  style={{
                    background: selectedCategory === cat ? 'var(--color-gold)' : 'rgba(255,255,255,0.1)',
                    color: selectedCategory === cat ? 'black' : 'var(--text-muted)',
                    border: '1px solid var(--color-gold)',
                    padding: '0.5rem 1.5rem',
                    borderRadius: '20px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    transition: 'all 0.3s'
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            <main>
              {loading ? (
                <div style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  height: '200px',
                  color: 'var(--color-mana)',
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.5rem',
                  textShadow: '0 0 10px var(--color-mana)'
                }}>
                  Summoning Artifacts...
                </div>
              ) : (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                  gap: '2rem',
                  paddingBottom: '4rem'
                }}>
                  {filteredProducts.map(product => {
                    const STORAGE_URL = 'https://xlcfjslziuggyompygvu.supabase.co/storage/v1/object/public/product-images/';
                    // Check if image is a full URL or a filename
                    const imageUrl = product.image_url && product.image_url.startsWith('http')
                      ? product.image_url
                      : `${STORAGE_URL}${product.image_url}`;

                    return (
                      <ProductCard
                        key={product.id}
                        product={{
                          ...product,
                          image: imageUrl
                        }}
                        onAddToCart={handleAddToCart}
                      />
                    );
                  })}
                </div>
              )}
            </main>
          </>
        )}
      </div>
    </div>
  )
}

export default App

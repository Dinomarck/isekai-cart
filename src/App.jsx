import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import Navbar from './components/Navbar'
import ProductCard from './components/ProductCard'
import Login from './components/Login'
import CartModal from './components/CartModal'
import Checkout from './components/Checkout'
import SuccessView from './components/SuccessView'
import OrderHistory from './components/OrderHistory'
import HallOfFame from './components/HallOfFame'
import './App.css'

function App() {
  // State
  const [user, setUser] = useState(localStorage.getItem('adventurerName') || null);
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('isekaiCart');
    return saved ? JSON.parse(saved) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [currentView, setCurrentView] = useState('shop'); // shop, checkout, success
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Persistence
  useEffect(() => {
    if (user) {
      localStorage.setItem('adventurerName', user);
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('isekaiCart', JSON.stringify(cart));
  }, [cart]);

  // Fetch Data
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

  // Actions
  const handleLogin = (name) => {
    setUser(name);
  };

  const handleLogout = () => {
    localStorage.removeItem('adventurerName');
    setUser(null);
    setCart([]);
    setIsCartOpen(false);
  };

  const handleAddToCart = (product) => {
    setCart(prev => [...prev, product]);
  };

  const totalGold = cart.reduce((sum, item) => sum + item.price, 0);

  const startCheckout = () => {
    setIsCartOpen(false);
    setCurrentView('checkout');
  };

  const confirmPurchase = async (checkoutData) => {
    const { guild, realm, shipping } = checkoutData;
    const shippingCost = shipping === 'teleport' ? 50 : 0;
    const grandTotal = totalGold + shippingCost;

    try {
      // 1. Save Order to Supabase
      const { error } = await supabase
        .from('orders')
        .insert([
          {
            hero_name: user,
            guild: guild,
            realm: realm,
            shipping_method: shipping,
            total: grandTotal
          }
        ]);

      if (error) throw error;

      // 2. On Success
      setCurrentView('success');
      setCart([]); // Clear cart state
      localStorage.removeItem('isekaiCart'); // Clear cart storage
    } catch (error) {
      console.error('Error submitting contract:', error);
      alert('The magic spell failed! Could not submit order: ' + error.message);
    }
  };

  const handleMissionComplete = () => {
    setCurrentView('shop');
  };

  // Conditionals
  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  if (currentView === 'success') {
    return <SuccessView onComplete={handleMissionComplete} />;
  }

  if (currentView === 'history') {
    return (
      <div className="app-main">
        <Navbar
          userName={user}
          cartCount={cart.length}
          onCartClick={() => setIsCartOpen(true)}
          onLogout={handleLogout}
          onHistoryClick={() => setCurrentView('history')}
        />
        <div className="app-container">
          <OrderHistory heroName={user} onBack={() => setCurrentView('shop')} />
        </div>
      </div>
    );
  }

  if (currentView === 'hall_of_fame') {
    return (
      <div className="app-main">
        <Navbar
          userName={user}
          cartCount={cart.length}
          onCartClick={() => setIsCartOpen(true)}
          onLogout={handleLogout}
          onHistoryClick={() => setCurrentView('history')}
          onHallOfFameClick={() => setCurrentView('hall_of_fame')}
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
        userName={user}
        cartCount={cart.length}
        onCartClick={() => setIsCartOpen(true)}
        onLogout={handleLogout}
        onHistoryClick={() => setCurrentView('history')}
        onHallOfFameClick={() => setCurrentView('hall_of_fame')}
      />

      <CartModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        totalGold={totalGold}
        onCheckout={startCheckout}
      />

      <div className="app-container">
        {currentView === 'checkout' ? (
          <Checkout
            heroName={user}
            totalGold={totalGold}
            onConfirm={confirmPurchase}
            onCancel={() => setCurrentView('shop')}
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
                  {products.map(product => {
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

'use client';

import { useEffect, useState, useCallback, useRef } from 'react';

/* ─────────────────── Types ─────────────────── */
interface Product {
  id: number;
  name: string;
  description: string | null;
  price: string;
  stock: number;
  category: string | null;
  imageUrl: string | null;
  isActive: boolean;
}

interface CartItem extends Product {
  quantity: number;
}

/* ─────────────────── SVG Icons ─────────────────── */
const Icons = {
  Cart: ({ size = 22 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
      <line x1="3" y1="6" x2="21" y2="6"/>
      <path d="M16 10a4 4 0 0 1-8 0"/>
    </svg>
  ),
  User: ({ size = 22 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
    </svg>
  ),
  Search: ({ size = 20 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8"/>
      <line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  ),
  Close: ({ size = 20 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18"/>
      <line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ),
  Plus: ({ size = 16 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19"/>
      <line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
  ),
  Minus: ({ size = 16 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
  ),
  ArrowLeft: ({ size = 18 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="19" y1="12" x2="5" y2="12"/>
      <polyline points="12 19 5 12 12 5"/>
    </svg>
  ),
  Shield: ({ size = 16 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  ),
  Truck: ({ size = 16 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="1" y="3" width="15" height="13" rx="1"/>
      <path d="M16 8h4l3 5v4h-7V8z"/>
      <circle cx="5.5" cy="18.5" r="2.5"/>
      <circle cx="18.5" cy="18.5" r="2.5"/>
    </svg>
  ),
  Check: ({ size = 16 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  ),
};

/* ─────────────────── Product image placeholder ─────────────────── */
const CATEGORY_COLORS: Record<string, string> = {
  Electronics: '#1e293b',
  Accessories: '#1e3a5f',
  Storage: '#1a2e1a',
};

function ProductPlaceholder({ category, name }: { category: string | null; name: string }) {
  const bg = CATEGORY_COLORS[category ?? ''] ?? '#1e293b';
  const initials = name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center"
      style={{ backgroundColor: bg }}
      aria-hidden="true"
    >
      <span className="text-white text-3xl font-light tracking-widest select-none opacity-70">{initials}</span>
      <span className="text-white text-xs tracking-[0.2em] uppercase mt-1 opacity-40 select-none">{category}</span>
    </div>
  );
}

/* ─────────────────── Promotional ticker ─────────────────── */
const TICKER_ITEMS = [
  'FREE SHIPPING ON ORDERS OVER $150',
  'SECURE CHECKOUT — SSL ENCRYPTED',
  'PREMIUM QUALITY GUARANTEED',
  'FAST DELIVERY — 2-5 BUSINESS DAYS',
  'RETURNS ACCEPTED WITHIN 30 DAYS',
];

function PromoBanner() {
  const items = [...TICKER_ITEMS, ...TICKER_ITEMS]; // double for seamless loop
  return (
    <div className="bg-gray-900 text-white text-xs tracking-[0.18em] font-medium overflow-hidden py-2.5 select-none">
      <div className="flex animate-ticker whitespace-nowrap" style={{ width: 'max-content' }}>
        {items.map((item, i) => (
          <span key={i} className="flex items-center">
            <span className="px-10">{item}</span>
            <span className="text-gray-600">|</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────── Header ─────────────────── */
function Header({
  cartCount,
  onCartClick,
  searchQuery,
  onSearchChange,
}: {
  cartCount: number;
  onCartClick: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}) {
  const badgeKey = useRef(0);
  const [badgeAnimate, setBadgeAnimate] = useState(false);

  useEffect(() => {
    if (cartCount > 0) {
      badgeKey.current++;
      setBadgeAnimate(true);
      const t = setTimeout(() => setBadgeAnimate(false), 300);
      return () => clearTimeout(t);
    }
  }, [cartCount]);

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">

          {/* Logo */}
          <a href="/" className="flex items-center gap-2.5 shrink-0 focus-ring rounded" aria-label="SecureFlow home">
            <div className="w-7 h-7 bg-gray-900 rounded flex items-center justify-center">
              <Icons.Shield size={14} />
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-gray-900 hidden sm:inline">
              SecureFlow
            </span>
          </a>

          {/* Category navigation */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Product categories">
            {['All', 'Electronics', 'Accessories', 'Storage'].map(cat => (
              <button
                key={cat}
                onClick={() => onSearchChange(cat === 'All' ? '' : cat)}
                className={`text-sm font-medium transition-colors duration-150 focus-ring rounded px-1 py-0.5 ${
                  (cat === 'All' && !searchQuery) || searchQuery === cat
                    ? 'text-gray-900'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </nav>

          {/* Search */}
          <div className="flex-1 max-w-xs">
            <label htmlFor="search-input" className="sr-only">Search products</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                <Icons.Search size={16} />
              </span>
              <input
                id="search-input"
                type="search"
                placeholder="Search products..."
                value={searchQuery}
                onChange={e => onSearchChange(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:bg-white transition-all duration-200"
              />
            </div>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-1">
            <button
              className="p-2.5 text-gray-500 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors duration-150 focus-ring"
              aria-label="Account"
            >
              <Icons.User />
            </button>

            <button
              onClick={onCartClick}
              className="relative p-2.5 text-gray-500 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors duration-150 focus-ring"
              aria-label={`Shopping cart, ${cartCount} items`}
            >
              <Icons.Cart />
              {cartCount > 0 && (
                <span
                  key={badgeKey.current}
                  className={`absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-gray-900 text-white text-[10px] font-semibold rounded-full flex items-center justify-center px-1 ${badgeAnimate ? 'animate-pop' : ''}`}
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>

        </div>
      </div>
    </header>
  );
}

/* ─────────────────── Hero promotional banner ─────────────────── */
function HeroBanner() {
  return (
    <section className="bg-gray-900 text-white" aria-label="Promotional banner">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="max-w-2xl">
          <p className="text-xs tracking-[0.2em] uppercase text-gray-400 mb-4 font-medium">New Season Collection</p>
          <h2 className="text-4xl md:text-5xl font-semibold leading-[1.1] tracking-tight mb-6">
            Professional Tools<br />
            <span className="text-gray-400">for Modern Work.</span>
          </h2>
          <p className="text-gray-400 text-base leading-relaxed mb-8 max-w-md">
            Thoughtfully curated electronics and accessories engineered for performance, built to last.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="#products"
              className="inline-flex items-center gap-2 bg-white text-gray-900 px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-gray-100 transition-colors duration-150 focus-ring"
            >
              Shop Now
            </a>
            <a
              href="#products"
              className="inline-flex items-center gap-2 border border-gray-700 text-gray-300 px-6 py-2.5 rounded-lg text-sm font-medium hover:border-gray-500 hover:text-white transition-colors duration-150 focus-ring"
            >
              View All Products
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────── Product Card ─────────────────── */
function ProductCard({
  product,
  onAddToCart,
  onViewDetail,
  addedId,
}: {
  product: Product;
  onAddToCart: (p: Product) => void;
  onViewDetail: (p: Product) => void;
  addedId: number | null;
}) {
  const justAdded = addedId === product.id;

  return (
    <article
      className="product-card bg-white border border-gray-100 rounded-xl overflow-hidden group hover:shadow-lg hover:border-gray-200 transition-all duration-200"
    >
      {/* Image area */}
      <button
        onClick={() => onViewDetail(product)}
        className="block w-full aspect-[4/3] overflow-hidden bg-gray-50 relative focus-ring"
        aria-label={`View details for ${product.name}`}
      >
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="product-card-img w-full h-full object-cover"
          />
        ) : (
          <div className="product-card-img w-full h-full">
            <ProductPlaceholder category={product.category} name={product.name} />
          </div>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
            <span className="text-xs font-semibold tracking-widest uppercase text-gray-400 bg-white border border-gray-200 px-3 py-1 rounded-full">
              Out of Stock
            </span>
          </div>
        )}
      </button>

      {/* Body */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <button
            onClick={() => onViewDetail(product)}
            className="text-left focus-ring rounded"
          >
            <h3 className="text-sm font-semibold text-gray-900 leading-snug group-hover:text-gray-700 transition-colors duration-150">
              {product.name}
            </h3>
          </button>
          {product.category && (
            <span className="shrink-0 text-[10px] font-medium uppercase tracking-wider text-gray-400 border border-gray-200 px-2 py-0.5 rounded-full">
              {product.category}
            </span>
          )}
        </div>

        <p className="text-xs text-gray-500 leading-relaxed mb-3 line-clamp-2">
          {product.description ?? 'No description available.'}
        </p>

        <div className="flex items-center justify-between mb-3">
          <span className="text-base font-semibold text-gray-900">
            ${parseFloat(product.price).toFixed(2)}
          </span>
          <span className={`text-xs font-medium ${product.stock > 0 ? 'text-emerald-600' : 'text-gray-400'}`}>
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </span>
        </div>

        <button
          onClick={() => onAddToCart(product)}
          disabled={product.stock === 0}
          className={`w-full py-2 rounded-lg text-sm font-semibold transition-all duration-150 focus-ring flex items-center justify-center gap-2 ${
            product.stock === 0
              ? 'bg-gray-50 text-gray-300 cursor-not-allowed border border-gray-100'
              : justAdded
              ? 'bg-emerald-600 text-white'
              : 'bg-gray-900 text-white hover:bg-gray-700 active:scale-[0.98]'
          }`}
          aria-label={product.stock > 0 ? `Add ${product.name} to cart` : `${product.name} is out of stock`}
        >
          {justAdded ? (
            <>
              <Icons.Check size={15} />
              Added
            </>
          ) : product.stock > 0 ? (
            'Add to Cart'
          ) : (
            'Out of Stock'
          )}
        </button>
      </div>
    </article>
  );
}

/* ─────────────────── Product Detail Modal ─────────────────── */
function ProductDetail({
  product,
  onClose,
  onAddToCart,
  addedId,
}: {
  product: Product;
  onClose: () => void;
  onAddToCart: (p: Product) => void;
  addedId: number | null;
}) {
  const [qty, setQty] = useState(1);
  const justAdded = addedId === product.id;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleAdd = () => {
    for (let i = 0; i < qty; i++) onAddToCart(product);
  };

  return (
    <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label={`Product details for ${product.name}`}>
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/40 animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div className="relative z-10 bg-white w-full max-w-2xl mx-auto mt-auto mb-0 md:m-auto md:rounded-2xl overflow-hidden shadow-2xl animate-slide-in flex flex-col md:flex-row max-h-[90vh] md:max-h-[600px]">

        {/* Image */}
        <div className="w-full md:w-5/12 bg-gray-50 aspect-square md:aspect-auto flex-shrink-0 overflow-hidden">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <ProductPlaceholder category={product.category} name={product.name} />
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col flex-1 p-6 md:p-8 overflow-y-auto">
          <div className="flex items-start justify-between gap-2 mb-2">
            {product.category && (
              <span className="text-[10px] font-medium uppercase tracking-widest text-gray-400 border border-gray-200 px-2 py-0.5 rounded-full">
                {product.category}
              </span>
            )}
            <button
              onClick={onClose}
              className="ml-auto text-gray-400 hover:text-gray-700 p-1 rounded-lg transition-colors focus-ring"
              aria-label="Close product details"
            >
              <Icons.Close size={18} />
            </button>
          </div>

          <h2 className="text-xl font-semibold text-gray-900 leading-tight mb-2">{product.name}</h2>

          <p className="text-2xl font-semibold text-gray-900 mb-4">
            ${parseFloat(product.price).toFixed(2)}
          </p>

          <p className="text-sm text-gray-600 leading-relaxed mb-5 flex-1">
            {product.description ?? 'No description available.'}
          </p>

          {/* Stock */}
          <div className="flex items-center gap-2 mb-5">
            <div className={`w-2 h-2 rounded-full ${product.stock > 0 ? 'bg-emerald-500' : 'bg-gray-300'}`} />
            <span className="text-sm text-gray-600">
              {product.stock > 0 ? `${product.stock} units available` : 'Currently out of stock'}
            </span>
          </div>

          {/* Quantity selector */}
          {product.stock > 0 && (
            <div className="flex items-center gap-3 mb-5">
              <span className="text-sm font-medium text-gray-700">Qty</span>
              <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                  className="px-3 py-2 text-gray-600 hover:bg-gray-50 transition-colors focus-ring"
                  aria-label="Decrease quantity"
                >
                  <Icons.Minus size={14} />
                </button>
                <span className="w-10 text-center text-sm font-medium">{qty}</span>
                <button
                  onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                  className="px-3 py-2 text-gray-600 hover:bg-gray-50 transition-colors focus-ring"
                  aria-label="Increase quantity"
                >
                  <Icons.Plus size={14} />
                </button>
              </div>
            </div>
          )}

          {/* CTA */}
          <button
            onClick={handleAdd}
            disabled={product.stock === 0}
            className={`w-full py-3 rounded-xl text-sm font-semibold transition-all duration-150 focus-ring flex items-center justify-center gap-2 ${
              product.stock === 0
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : justAdded
                ? 'bg-emerald-600 text-white'
                : 'bg-gray-900 text-white hover:bg-gray-700 active:scale-[0.98]'
            }`}
          >
            {justAdded ? (
              <><Icons.Check size={15} /> Added to Cart</>
            ) : product.stock > 0 ? (
              'Add to Cart'
            ) : (
              'Out of Stock'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────── Cart Drawer ─────────────────── */
function CartDrawer({
  cart,
  onClose,
  onRemove,
  onUpdateQty,
  onCheckout,
}: {
  cart: CartItem[];
  onClose: () => void;
  onRemove: (id: number) => void;
  onUpdateQty: (id: number, qty: number) => void;
  onCheckout: () => void;
}) {
  const total = cart.reduce((sum, item) => sum + parseFloat(item.price) * item.quantity, 0);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-40 flex" role="dialog" aria-modal="true" aria-label="Shopping cart">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/30 animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div className="relative z-10 ml-auto w-full max-w-sm bg-white h-full shadow-2xl flex flex-col animate-slide-in">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Icons.Cart size={18} />
            <h2 className="text-sm font-semibold text-gray-900">Your Cart</h2>
            {cart.length > 0 && (
              <span className="bg-gray-100 text-gray-600 text-xs font-medium px-1.5 py-0.5 rounded-full">{cart.length}</span>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 p-1 rounded-lg transition-colors focus-ring"
            aria-label="Close cart"
          >
            <Icons.Close size={18} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-4 text-gray-300">
                <Icons.Cart size={22} />
              </div>
              <p className="text-sm font-medium text-gray-900 mb-1">Your cart is empty</p>
              <p className="text-xs text-gray-500">Add items to get started.</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="flex gap-3">
                {/* Thumbnail */}
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-50 flex-shrink-0">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <ProductPlaceholder category={item.category} name={item.name} />
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-xs font-semibold text-gray-900 truncate mb-0.5">{item.name}</h3>
                  <p className="text-xs text-gray-500 mb-2">${parseFloat(item.price).toFixed(2)}</p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center border border-gray-200 rounded-md overflow-hidden">
                      <button
                        onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                        className="px-2 py-1 text-gray-500 hover:bg-gray-50 transition-colors focus-ring"
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        <Icons.Minus size={12} />
                      </button>
                      <span className="w-7 text-center text-xs font-medium">{item.quantity}</span>
                      <button
                        onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                        className="px-2 py-1 text-gray-500 hover:bg-gray-50 transition-colors focus-ring"
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        <Icons.Plus size={12} />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-gray-900">
                        ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                      </span>
                      <button
                        onClick={() => onRemove(item.id)}
                        className="text-gray-300 hover:text-gray-600 transition-colors p-1 focus-ring rounded"
                        aria-label={`Remove ${item.name} from cart`}
                      >
                        <Icons.Close size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-gray-100 px-5 py-5 space-y-4">
            {/* Free shipping notice */}
            <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
              <Icons.Truck size={14} />
              <span className="text-xs text-gray-600">Free shipping on this order</span>
            </div>

            {/* Subtotal */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Subtotal</span>
              <span className="text-base font-semibold text-gray-900">${total.toFixed(2)}</span>
            </div>

            <button
              onClick={onCheckout}
              className="w-full bg-gray-900 text-white py-3 rounded-xl text-sm font-semibold hover:bg-gray-700 active:scale-[0.98] transition-all duration-150 focus-ring"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────── Trust badges ─────────────────── */
function TrustBadges() {
  const badges = [
    { icon: <Icons.Shield size={18} />, label: 'Secure Payments', sub: 'SSL encrypted' },
    { icon: <Icons.Truck size={18} />, label: 'Fast Delivery', sub: '2–5 business days' },
    { icon: <Icons.Check size={18} />, label: '30-Day Returns', sub: 'Hassle-free policy' },
  ];
  return (
    <section className="border-t border-b border-gray-100 bg-white" aria-label="Trust badges">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex flex-wrap justify-center gap-8 md:gap-16">
          {badges.map(b => (
            <div key={b.label} className="flex items-center gap-3">
              <span className="text-gray-600">{b.icon}</span>
              <div>
                <p className="text-xs font-semibold text-gray-900">{b.label}</p>
                <p className="text-[11px] text-gray-500">{b.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────── Toast notification ─────────────────── */
function Toast({ message, visible }: { message: string; visible: boolean }) {
  return (
    <div
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white text-sm font-medium px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2 transition-all duration-200 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
      role="status"
      aria-live="polite"
    >
      <Icons.Check size={14} />
      {message}
    </div>
  );
}

/* ─────────────────── Loading skeleton ─────────────────── */
function SkeletonCard() {
  return (
    <div className="bg-white border border-gray-100 rounded-xl overflow-hidden animate-pulse">
      <div className="aspect-[4/3] bg-gray-100" />
      <div className="p-4 space-y-2">
        <div className="h-3 bg-gray-100 rounded w-2/3" />
        <div className="h-3 bg-gray-100 rounded w-full" />
        <div className="h-3 bg-gray-100 rounded w-1/2" />
        <div className="h-8 bg-gray-100 rounded-lg mt-3" />
      </div>
    </div>
  );
}

/* ─────────────────── Footer ─────────────────── */
function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row justify-between gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 bg-white rounded flex items-center justify-center text-gray-900">
                <Icons.Shield size={13} />
              </div>
              <span className="text-sm font-semibold text-white">SecureFlow</span>
            </div>
            <p className="text-xs leading-relaxed max-w-xs">
              Enterprise DevSecOps e-commerce platform built with Next.js, PostgreSQL,
              and comprehensive security scanning.
            </p>
          </div>
          <div className="flex flex-wrap gap-10 text-xs">
            <div>
              <p className="font-medium text-white mb-2">Shop</p>
              <ul className="space-y-1.5">
                {['Electronics', 'Accessories', 'Storage'].map(c => (
                  <li key={c}><a href="#products" className="hover:text-white transition-colors">{c}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-medium text-white mb-2">Support</p>
              <ul className="space-y-1.5">
                {['Contact', 'Returns', 'Shipping'].map(item => (
                  <li key={item}><a href="#" className="hover:text-white transition-colors">{item}</a></li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-6 text-xs text-gray-600">
          &copy; {new Date().getFullYear()} SecureFlow. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

/* ─────────────────── Main Page ─────────────────── */
export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCart, setShowCart] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [addedId, setAddedId] = useState<number | null>(null);
  const [toast, setToast] = useState<{ message: string; visible: boolean }>({ message: '', visible: false });

  // ── Cache helpers
  const CACHE_KEY = 'sf_products_cache';
  const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  const readCache = (): Product[] | null => {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const { data, ts } = JSON.parse(raw) as { data: Product[]; ts: number };
      if (Date.now() - ts > CACHE_TTL) return null; // stale
      if (!Array.isArray(data) || data.length === 0) return null; // never serve empty cache
      return data;
    } catch {
      return null;
    }
  };

  const writeCache = (data: Product[]) => {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ data, ts: Date.now() }));
    } catch { /* storage unavailable */ }
  };

  const clearCache = () => {
    try { localStorage.removeItem(CACHE_KEY); } catch { /* ignore */ }
  };

  // ── Fetch products — serve from cache instantly, revalidate in background
  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = async (bust = false) => {
    if (!bust) {
      const cached = readCache();
      if (cached) {
        setProducts(cached);
        setLoading(false);
        // Revalidate silently in background
        fetchFromNetwork(false);
        return;
      }
    } else {
      clearCache();
    }
    await fetchFromNetwork(true);
  };

  const fetchFromNetwork = async (showLoader: boolean) => {
    if (showLoader) setLoading(true);
    try {
      const response = await fetch('/api/products');
      const data = await response.json();
      if (data.success && Array.isArray(data.data) && data.data.length > 0) {
        setProducts(data.data);
        writeCache(data.data);  // only cache non-empty successful results
      } else if (!data.success) {
        clearCache(); // clear bad cache so next load tries fresh
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  // ── Cart logic (unchanged from original)
  const addToCart = useCallback((product: Product) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) return prev.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { ...product, quantity: 1 }];
    });

    // Visual feedback
    setAddedId(product.id);
    showToast(`${product.name} added to cart`);
    setTimeout(() => setAddedId(null), 1800);
  }, []);

  const removeFromCart = useCallback((id: number) => {
    setCart(prev => prev.filter(i => i.id !== id));
  }, []);

  const updateQuantity = useCallback((id: number, quantity: number) => {
    if (quantity <= 0) { removeFromCart(id); return; }
    setCart(prev => prev.map(i => i.id === id ? { ...i, quantity } : i));
  }, [removeFromCart]);

  const getTotalItems = () => cart.reduce((sum, i) => sum + i.quantity, 0);

  const showToast = (message: string) => {
    setToast({ message, visible: true });
    setTimeout(() => setToast(t => ({ ...t, visible: false })), 2200);
  };

  // ── Checkout (unchanged from original)
  const handleCheckout = async () => {
    if (cart.length === 0) return;
    try {
      const orderData = {
        userId: 1,
        items: cart.map(i => ({ productId: i.id, quantity: i.quantity })),
        shippingAddress: '123 Main St, City, Country',
      };
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });
      const data = await response.json();
      if (data.success) {
        showToast('Order placed successfully!');
        setCart([]);
        setShowCart(false);
        fetchProducts(true); // bust cache so stock counts refresh
      } else {
        showToast(`Order failed: ${data.error}`);
      }
    } catch {
      showToast('Failed to place order. Please try again.');
    }
  };

  // ── Filter products
  const filtered = products.filter(p => {
    const q = searchQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      (p.category?.toLowerCase().includes(q) ?? false) ||
      (p.description?.toLowerCase().includes(q) ?? false)
    );
  });

  // Active category filter
  const categories = ['Electronics', 'Accessories', 'Storage'];

  return (
    <div className="min-h-screen flex flex-col">
      <PromoBanner />
      <Header
        cartCount={getTotalItems()}
        onCartClick={() => setShowCart(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="flex-1">
        {/* Hero */}
        <HeroBanner />

        {/* Trust badges */}
        <TrustBadges />

        {/* Products section */}
        <section id="products" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" aria-label="Products">
          {/* Section header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">Featured Products</h2>
              {!loading && (
                <p className="text-sm text-gray-500 mt-1">
                  {filtered.length} product{filtered.length !== 1 ? 's' : ''}
                  {searchQuery ? ` for "${searchQuery}"` : ''}
                </p>
              )}
            </div>

            {/* Mobile category filter */}
            <div className="flex gap-2 flex-wrap lg:hidden">
              {['All', ...categories].map(cat => (
                <button
                  key={cat}
                  onClick={() => setSearchQuery(cat === 'All' ? '' : cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-150 focus-ring ${
                    (cat === 'All' && !searchQuery) || searchQuery === cat
                      ? 'bg-gray-900 text-white'
                      : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-400'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-900 font-medium mb-1">No products found</p>
              <p className="text-sm text-gray-500 mb-4">Try a different search term or category.</p>
              <button
                onClick={() => setSearchQuery('')}
                className="text-sm font-medium underline underline-offset-2 text-gray-700 hover:text-gray-900 transition-colors focus-ring rounded"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filtered.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={addToCart}
                  onViewDetail={p => setSelectedProduct(p)}
                  addedId={addedId}
                />
              ))}
            </div>
          )}
        </section>

        {/* Promotional strip */}
        <section className="bg-gray-900 text-white py-12 mt-6" aria-label="Promotion">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-xs tracking-[0.2em] uppercase text-gray-400 mb-3 font-medium">Limited Time</p>
            <h3 className="text-2xl md:text-3xl font-semibold tracking-tight mb-3">
              Free Shipping on Orders Over $150
            </h3>
            <p className="text-gray-400 text-sm mb-6 max-w-sm mx-auto">
              Shop our full collection and enjoy complimentary delivery on qualifying orders.
            </p>
            <a
              href="#products"
              className="inline-block bg-white text-gray-900 px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-gray-100 transition-colors duration-150 focus-ring"
            >
              Shop Now
            </a>
          </div>
        </section>
      </main>

      <Footer />

      {/* Cart Drawer */}
      {showCart && (
        <CartDrawer
          cart={cart}
          onClose={() => setShowCart(false)}
          onRemove={removeFromCart}
          onUpdateQty={updateQuantity}
          onCheckout={handleCheckout}
        />
      )}

      {/* Product Detail */}
      {selectedProduct && (
        <ProductDetail
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={addToCart}
          addedId={addedId}
        />
      )}

      {/* Toast */}
      <Toast message={toast.message} visible={toast.visible} />
    </div>
  );
}

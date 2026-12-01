import { useEffect, useMemo, useState, type FormEvent, type ImgHTMLAttributes, type ReactNode } from "react";

type Product = {
  id: number;
  name: string;
  category: string;
  size: string;
  price: number;
  original: number;
  image: string;
  badge?: string;
};

type Cart = Record<number, number>;

const publicAsset = (assetPath: string) =>
  `${import.meta.env.BASE_URL}${assetPath.replace(/^\/+/, "")}`;

const image = (id: string, host = "images.unsplash.com") =>
  `https://${host}/${id}?auto=format&fit=crop&w=700&q=80`;

const PRODUCT_FALLBACK_IMAGE = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" fill="none">' +
  '<rect width="400" height="400" fill="#eef4ed"/>' +
  '<circle cx="200" cy="180" r="68" fill="#dceadf"/>' +
  '<path d="M164 176h72l-7 48h-58l-7-48Z" stroke="#159447" stroke-width="6" stroke-linejoin="round"/>' +
  '<path d="M180 176v-14a20 20 0 0 1 40 0v14" stroke="#159447" stroke-width="6" stroke-linecap="round"/>' +
  '<text x="200" y="286" text-anchor="middle" fill="#15352a" font-family="sans-serif" font-size="18" font-weight="700">RAVI STORE</text>' +
  '</svg>'
)}`;

const products: Product[] = [
  { id: 1, name: "Premium Ponni Rice", category: "Groceries", size: "5 kg", price: 449, original: 510, image: image("photo-1586201375761-83865001e31c"), badge: "Popular" },
  { id: 2, name: "Whole Wheat Atta", category: "Groceries", size: "5 kg", price: 289, original: 325, image: image("photo-1509440159596-0249088772ff") },
  { id: 3, name: "Toor Dal", category: "Groceries", size: "1 kg", price: 168, original: 190, image: image("premium_photo-1671130295987-13d3b3b4e9dc", "plus.unsplash.com") },
  { id: 4, name: "Sunflower Oil", category: "Groceries", size: "1 L", price: 139, original: 155, image: image("photo-1474979266404-7eaacbcd87c5") },
  { id: 5, name: "Iodised Salt", category: "Groceries", size: "1 kg", price: 28, original: 30, image: image("photo-1518110925495-5fe2fda0442c") },
  { id: 6, name: "Farm Fresh Tomatoes", category: "Fruits & Vegetables", size: "500 g", price: 34, original: 42, image: image("photo-1564874997803-e4d589d5fd41"), badge: "Fresh" },
  { id: 7, name: "Fresh Red Onions", category: "Fruits & Vegetables", size: "1 kg", price: 48, original: 58, image: image("photo-1508747703725-719777637510") },
  { id: 8, name: "Robusta Bananas", category: "Fruits & Vegetables", size: "6 pcs", price: 52, original: 60, image: image("photo-1603833665858-e61d17a86224") },
  { id: 9, name: "Fresh Toned Milk", category: "Dairy & Bakery", size: "500 ml", price: 29, original: 30, image: image("photo-1550583724-b2692b85b150"), badge: "Daily" },
  { id: 10, name: "Creamy Table Butter", category: "Dairy & Bakery", size: "100 g", price: 59, original: 65, image: image("photo-1589985270826-4b7bb135bc9d") },
  { id: 11, name: "Soft Milk Bread", category: "Dairy & Bakery", size: "400 g", price: 45, original: 50, image: image("photo-1509440159596-0249088772ff") },
  { id: 12, name: "Classic Tea Biscuits", category: "Snacks & Beverages", size: "250 g", price: 55, original: 65, image: image("photo-1558961363-fa8fdf82db35") },
  { id: 13, name: "Salted Potato Chips", category: "Snacks & Beverages", size: "90 g", price: 40, original: 50, image: image("photo-1566478989037-eec170784d0b"), badge: "Snack pick" },
  { id: 14, name: "Premium Tea Powder", category: "Snacks & Beverages", size: "250 g", price: 145, original: 170, image: image("photo-1594631252845-29fc4cc8cde9") },
  { id: 15, name: "Lemon Dishwash Gel", category: "Home Care", size: "750 ml", price: 119, original: 140, image: image("premium_photo-1765550241029-c3c0fd5e8785", "plus.unsplash.com") },
  { id: 16, name: "Gentle Bath Soap", category: "Personal Care", size: "4 × 100 g", price: 175, original: 210, image: image("photo-1600857544200-b2f666a9a2ec") },
];

const categories = [
  { name: "Fruits & Vegetables", emoji: "🥬", color: "#e6f5e9", filter: "Fruits & Vegetables" },
  { name: "Rice & Dals", emoji: "🌾", color: "#fff3d1", filter: "Groceries" },
  { name: "Atta, Flour & Grains", emoji: "🥣", color: "#f5eadc", filter: "Groceries" },
  { name: "Dairy & Bakery", emoji: "🥛", color: "#e7f4f8", filter: "Dairy & Bakery" },
  { name: "Snacks & Chocolates", emoji: "🍫", color: "#f5e4de", filter: "Snacks & Beverages" },
  { name: "Beverages", emoji: "🧃", color: "#fff1d9", filter: "Snacks & Beverages" },
  { name: "Personal Care", emoji: "🧴", color: "#f0e8f7", filter: "Personal Care" },
  { name: "Home Cleaning", emoji: "🧼", color: "#e2f4ef", filter: "Home Care" },
  { name: "Kitchen Essentials", emoji: "🍳", color: "#f8e9d6", filter: "All" },
  { name: "Household Products", emoji: "🧺", color: "#e8edf8", filter: "Home Care" },
];

const Icon = ({ name, size = 20 }: { name: string; size?: number }) => {
  const paths: Record<string, ReactNode> = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
    cart: <><circle cx="9" cy="20" r="1" /><circle cx="19" cy="20" r="1" /><path d="M3 4h2l2.6 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.6L21 8H6" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    trash: <><path d="M4 7h16M9 7V4h6v3m3 0-1 14H7L6 7M10 11v6M14 11v6" /></>,
    home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v11h14V10M9 21v-7h6v7" /></>,
    grid: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>,
    leaf: <><path d="M20 4C11 4 5 8 5 15c0 3 2 5 5 5 7 0 10-7 10-16Z" /><path d="M4 21c3-6 7-10 13-13" /></>,
    shield: <><path d="M12 3 4 6v6c0 5 3.5 8 8 10 4.5-2 8-5 8-10V6l-8-3Z" /><path d="m9 12 2 2 4-5" /></>,
    smile: <><circle cx="12" cy="12" r="9" /><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" /></>,
    bag: <><path d="M5 8h14l-1 13H6L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    sparkle: <><path d="m12 3 1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3Z" /><path d="m19 15 .7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7L19 15Z" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
};

function SafeImage({
  src,
  fallbackSrc = PRODUCT_FALLBACK_IMAGE,
  decoding = "async",
  ...props
}: ImgHTMLAttributes<HTMLImageElement> & { src: string; fallbackSrc?: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const resolvedSrc = failedSrc === src ? fallbackSrc : src;

  return (
    <img
      {...props}
      src={resolvedSrc}
      decoding={decoding}
      onError={() => {
        if (failedSrc !== src) setFailedSrc(src);
      }}
    />
  );
}

function Logo({ className = "" }: { className?: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span className={`logo logo-fallback ${className}`} role="img" aria-label="Ravi Departmental Store emblem">
        R
      </span>
    );
  }

  return (
    <img
      className={`logo ${className}`}
      src={publicAsset("assets/ravi-logo.png")}
      alt="Ravi Departmental Store emblem"
      width={404}
      height={404}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

function ProductCard({
  product, quantity, wished, onAdd, onDecrease, onWish,
}: {
  product: Product; quantity: number; wished: boolean;
  onAdd: () => void; onDecrease: () => void; onWish: () => void;
}) {
  const discount = Math.round((1 - product.price / product.original) * 100);
  return (
    <article className="product-card reveal">
      <div className="product-image-wrap">
        {product.badge && <span className="product-badge">{product.badge}</span>}
        <button className={`wish-btn ${wished ? "active" : ""}`} onClick={onWish} aria-label={`${wished ? "Remove" : "Add"} ${product.name} ${wished ? "from" : "to"} wishlist`}>
          <Icon name="heart" size={18} />
        </button>
        <SafeImage src={product.image} alt={product.name} className="product-image" loading="lazy" />
      </div>
      <div className="product-info">
        <p className="product-category">{product.category}</p>
        <h3>{product.name}</h3>
        <p className="product-size">{product.size}</p>
        <div className="price-row">
          <strong>₹{product.price}</strong>
          <span className="old-price">₹{product.original}</span>
          <small>{discount}% demo</small>
        </div>
        {quantity ? (
          <div className="quantity-control" aria-label={`Quantity for ${product.name}`}>
            <button onClick={onDecrease} aria-label="Decrease quantity">−</button>
            <span>{quantity} in cart</span>
            <button onClick={onAdd} aria-label="Increase quantity">+</button>
          </div>
        ) : (
          <button className="add-btn" onClick={onAdd}><span>Add to cart</span><Icon name="bag" size={17} /></button>
        )}
      </div>
    </article>
  );
}

function App() {
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  const [cart, setCart] = useState<Cart>(() => {
    try { return JSON.parse(localStorage.getItem("ravi-cart") || "{}"); } catch { return {}; }
  });
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 1050);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem("ravi-cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add("visible"));
    }, { threshold: 0.08 });
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  });

  const filtered = useMemo(() => {
    const list = products.filter((p) =>
      (category === "All" || p.category === category) &&
      p.name.toLowerCase().includes(query.toLowerCase())
    );
    if (sort === "low") return [...list].sort((a, b) => a.price - b.price);
    if (sort === "high") return [...list].sort((a, b) => b.price - a.price);
    if (sort === "name") return [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [category, query, sort]);

  const cartItems = products.filter((p) => cart[p.id]).map((p) => ({ ...p, qty: cart[p.id] }));
  const itemCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  const subtotal = cartItems.reduce((sum, p) => sum + p.price * p.qty, 0);

  const updateCart = (id: number, delta: number) => {
    setCart((current) => {
      const next = Math.max(0, (current[id] || 0) + delta);
      const updated = { ...current, [id]: next };
      if (!next) delete updated[id];
      return updated;
    });
    if (delta > 0) {
      setNotice("Added to your cart");
      window.setTimeout(() => setNotice(""), 1500);
    }
  };

  const selectCategory = (value: string) => {
    setCategory(value);
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
  };

  const submitNewsletter = (event: FormEvent) => {
    event.preventDefault();
    setSubscribed(true);
  };

  const navCategories = ["All", "Groceries", "Fruits & Vegetables", "Dairy & Bakery", "Snacks & Beverages", "Personal Care", "Home Care"];

  return (
    <>
      <div className={`loader ${loading ? "" : "loader-hidden"}`} aria-hidden={!loading}>
        <div className="loader-ring"><Logo /></div>
        <strong>Welcome to Ravi Departmental Store</strong>
        <span>Fresh essentials, thoughtfully selected.</span>
      </div>

      <div className="announcement">
        <span>Welcome to Ravi Departmental Store</span>
        <b>Your Everyday Essentials, All in One Place</b>
        <span><Icon name="pin" size={14} /> Karumathampatti</span>
      </div>

      <header className="site-header">
        <div className="main-nav shell">
          <a href="#home" className="brand" aria-label="Ravi Departmental Store home">
            <Logo />
            <span><strong>RAVI</strong><small>Departmental Store</small></span>
          </a>
          <div className="search-box desktop-search">
            <Icon name="search" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} onFocus={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })} placeholder="Search rice, fruits, milk and more..." aria-label="Search products" />
            <kbd>⌘ K</kbd>
          </div>
          <div className="nav-actions">
            <button className="location-btn"><Icon name="pin" /><span><small>Shopping in</small>Karumathampatti</span></button>
            <button className="icon-action hide-tablet" aria-label="Account"><Icon name="user" /><small>Account</small></button>
            <button className="icon-action hide-tablet" aria-label={`Wishlist with ${wishlist.length} items`}><Icon name="heart" /><small>Wishlist</small>{wishlist.length > 0 && <i>{wishlist.length}</i>}</button>
            <button className="cart-button" onClick={() => setCartOpen(true)} aria-label={`Open cart with ${itemCount} items`}><Icon name="cart" /><span>Cart</span>{itemCount > 0 && <b>{itemCount}</b>}</button>
            <button className="mobile-menu-btn" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu"><Icon name={menuOpen ? "close" : "menu"} /></button>
          </div>
        </div>
        <div className="mobile-search search-box shell">
          <Icon name="search" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search store essentials..." aria-label="Search products" />
        </div>
        <nav className={`category-nav ${menuOpen ? "menu-open" : ""}`}>
          <div className="shell category-nav-inner">
            <a href="#categories" className="all-categories"><Icon name="grid" size={17} /> All Categories</a>
            {navCategories.slice(1).map((name) => <button key={name} onClick={() => { selectCategory(name); setMenuOpen(false); }}>{name}</button>)}
            <a href="#benefits">Why Ravi?</a>
          </div>
        </nav>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-grain" />
          <div className="shell hero-grid">
            <div className="hero-copy">
              <div className="eyebrow"><Icon name="sparkle" size={16} /> Karumathampatti's everyday store</div>
              <h1>Everything You Need.<br /><em>All in One Store.</em></h1>
              <p>Discover everyday essentials, groceries, fresh products and household favourites at Ravi Departmental Store.</p>
              <div className="hero-actions">
                <a href="#products" className="primary-btn">Explore products <Icon name="arrow" size={18} /></a>
                <a href="#categories" className="secondary-btn">Shop categories</a>
              </div>
              <div className="hero-proof">
                <div className="proof-avatars"><span>🍅</span><span>🥛</span><span>🌾</span></div>
                <div><strong>Everyday variety</strong><small>One convenient shopping experience</small></div>
              </div>
            </div>
            <div className="hero-visual" aria-label="Basket filled with fresh groceries">
              <div className="hero-circle" />
              <span className="float-chip chip-one">Fresh <b>daily</b></span>
              <span className="float-chip chip-two">Everything <b>you need</b></span>
              <SafeImage
                src={publicAsset("assets/grocery-hero.png")}
                alt="Premium grocery basket with fresh produce and essentials"
                width={1024}
                height={1024}
                fetchPriority="high"
              />
              <div className="orbit orbit-one">🍅</div>
              <div className="orbit orbit-two">🥛</div>
              <div className="orbit orbit-three">🌿</div>
              <div className="hero-caption"><span>01</span><p>Fresh choices<br /><b>for every basket</b></p></div>
            </div>
          </div>
          <div className="hero-marquee"><div>FRESH PRODUCE <i>✦</i> PANTRY ESSENTIALS <i>✦</i> HOME CARE <i>✦</i> PERSONAL CARE <i>✦</i> FRESH PRODUCE <i>✦</i> PANTRY ESSENTIALS</div></div>
        </section>

        <section className="section shell" id="categories">
          <div className="section-heading reveal">
            <div><span className="kicker">Browse the store</span><h2>Shop by category</h2></div>
            <p>From fresh mornings to stocked-up kitchens, find what you need in just a few taps.</p>
          </div>
          <div className="category-grid">
            {categories.map((item, index) => (
              <button className="category-card reveal" key={item.name} onClick={() => selectCategory(item.filter)} style={{ "--cat": item.color, "--delay": `${index * 35}ms` } as React.CSSProperties}>
                <span className="category-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="category-emoji">{item.emoji}</span>
                <strong>{item.name}</strong>
                <span className="round-arrow"><Icon name="chevron" size={17} /></span>
              </button>
            ))}
          </div>
        </section>

        <section className="promo-wrap shell reveal">
          <div className="promo">
            <div className="promo-copy">
              <span className="kicker light">Demo campaign</span>
              <h2>Fresh deals.<br /><em>Everyday savings.</em></h2>
              <p>Discover great value on your everyday essentials.</p>
              <button className="yellow-btn" onClick={() => selectCategory("All")}>Shop now <Icon name="arrow" size={18} /></button>
              <small>Promotional content shown for demonstration only.</small>
            </div>
            <div className="promo-art">
              <div className="sun-shape">VALUE<br /><b>FOR EVERY<br />BASKET</b></div>
              <SafeImage src={publicAsset("assets/grocery-hero.png")} alt="" width={1024} height={1024} loading="lazy" />
            </div>
          </div>
        </section>

        <section className="section products-section shell" id="products">
          <div className="section-heading reveal">
            <div><span className="kicker">Ravi's shelf</span><h2>Featured essentials</h2></div>
            <p>Demo products and pricing for presentation purposes. Actual availability may vary.</p>
          </div>
          <div className="product-toolbar reveal">
            <div className="filter-scroll">
              {navCategories.map((name) => <button key={name} className={category === name ? "active" : ""} onClick={() => setCategory(name)}>{name === "All" ? "All products" : name}</button>)}
            </div>
            <label className="sort-select">Sort:
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="featured">Featured</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
                <option value="name">Name A–Z</option>
              </select>
            </label>
          </div>
          {filtered.length ? (
            <div className="product-grid">
              {filtered.map((product) => <ProductCard key={product.id} product={product} quantity={cart[product.id] || 0} wished={wishlist.includes(product.id)} onAdd={() => updateCart(product.id, 1)} onDecrease={() => updateCart(product.id, -1)} onWish={() => setWishlist((list) => list.includes(product.id) ? list.filter((id) => id !== product.id) : [...list, product.id])} />)}
            </div>
          ) : (
            <div className="no-results"><Icon name="search" size={32} /><h3>No products found</h3><p>Try another search or category.</p><button onClick={() => { setQuery(""); setCategory("All"); }}>Clear filters</button></div>
          )}
        </section>

        <section className="best-section">
          <div className="shell">
            <div className="section-heading reveal">
              <div><span className="kicker">Customer favourites</span><h2>Best sellers</h2></div>
              <a href="#products">See all products <Icon name="arrow" size={17} /></a>
            </div>
            <div className="best-scroll">
              {products.slice(5, 11).map((p) => (
                <button className="best-card reveal" key={p.id} onClick={() => updateCart(p.id, 1)}>
                  <SafeImage src={p.image} alt={p.name} loading="lazy" />
                  <span><small>{p.size}</small><strong>{p.name}</strong><b>₹{p.price} <i>+</i></b></span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="section shell" id="benefits">
          <div className="benefits-intro reveal">
            <span className="kicker">Why shop with us?</span>
            <h2>A better everyday<br /><em>shopping rhythm.</em></h2>
            <p>A thoughtful, easy-to-use way to explore the everyday products you look for most.</p>
          </div>
          <div className="benefits-grid">
            {[
              ["bag", "Everyday Essentials", "A useful range for pantry, home and personal care."],
              ["leaf", "Quality Products", "A shopping experience designed around thoughtful selection."],
              ["grid", "Convenient Shopping", "Search, filter and build your basket with ease."],
              ["sparkle", "Great Value", "Clear demo pricing and an easy-to-compare product shelf."],
              ["smile", "Customer-Friendly", "Simple interactions made for a comfortable experience."],
            ].map(([icon, title, text], index) => (
              <article className="benefit-card reveal" key={title}>
                <span className="benefit-index">0{index + 1}</span>
                <div className="benefit-icon"><Icon name={icon} size={25} /></div>
                <h3>{title}</h3><p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="offers shell">
          <article className="offer-card purple reveal">
            <span>DEMO SPECIAL</span><h3>Stock the pantry.<br />Simplify the week.</h3><p>Explore rice, dals, grains and more.</p><button onClick={() => selectCategory("Groceries")}>Explore groceries <Icon name="arrow" size={16} /></button><b className="offer-glyph">🌾</b>
          </article>
          <article className="offer-card yellow reveal">
            <span>FRESH PICKS</span><h3>Bring home<br />a little freshness.</h3><p>Colourful choices for everyday meals.</p><button onClick={() => selectCategory("Fruits & Vegetables")}>Shop fresh <Icon name="arrow" size={16} /></button><b className="offer-glyph">🍅</b>
          </article>
        </section>

        <section className="newsletter shell reveal">
          <div><span className="kicker light">The Ravi list</span><h2>Good things,<br />straight to your inbox.</h2></div>
          <div>
            <p>Join our demo newsletter for store updates and shopping inspiration.</p>
            {subscribed ? <div className="success-message"><Icon name="shield" /> Thank you — you're on the list.</div> : (
              <form onSubmit={submitNewsletter}><input type="email" required placeholder="Your email address" aria-label="Email address" /><button>Subscribe <Icon name="arrow" size={18} /></button></form>
            )}
            <small>Demonstration form only. No data is submitted.</small>
          </div>
        </section>

        <section className="store-info shell reveal">
          <div className="store-logo"><Logo /></div>
          <div><span className="kicker">Your neighbourhood store</span><h2>Ravi Departmental Store</h2><p><Icon name="pin" size={18} /> Karumathampatti, Tamil Nadu</p></div>
          <a href="#home" className="outline-btn">Back to top <span>↑</span></a>
        </section>
      </main>

      <footer>
        <div className="shell footer-grid">
          <div className="footer-brand"><div className="brand inverse"><Logo /><span><strong>RAVI</strong><small>Departmental Store</small></span></div><p>Your everyday essentials, all in one thoughtfully designed shopping experience.</p><span className="footer-location"><Icon name="pin" size={17} /> Karumathampatti, Tamil Nadu</span></div>
          <div><h4>Shop categories</h4><a href="#categories">Fresh produce</a><a href="#categories">Groceries</a><a href="#categories">Dairy & bakery</a><a href="#categories">Home care</a></div>
          <div><h4>Customer support</h4><a href="#products">Browse products</a><button onClick={() => setCartOpen(true)}>View cart</button><a href="#benefits">Shopping benefits</a><span>Contact: Not provided</span></div>
          <div><h4>Store information</h4><p>Ravi Departmental Store<br />Karumathampatti<br />Tamil Nadu</p><span>Hours: Not provided</span></div>
        </div>
        <div className="shell footer-bottom"><span>© 2026 Ravi Departmental Store. All rights reserved.</span><span>Frontend presentation • Demo products & pricing</span></div>
      </footer>

      <div className={`drawer-backdrop ${cartOpen ? "open" : ""}`} onClick={() => setCartOpen(false)} />
      <aside className={`cart-drawer ${cartOpen ? "open" : ""}`} aria-hidden={!cartOpen}>
        <div className="cart-head"><div><span>Your basket</span><h2>{itemCount} {itemCount === 1 ? "item" : "items"}</h2></div><button onClick={() => setCartOpen(false)} aria-label="Close cart"><Icon name="close" /></button></div>
        <div className="cart-body">
          {cartItems.length ? cartItems.map((item) => (
            <article className="cart-item" key={item.id}>
              <SafeImage src={item.image} alt={item.name} loading="lazy" fetchPriority="low" />
              <div><h3>{item.name}</h3><span>{item.size}</span><strong>₹{item.price}</strong><div className="cart-qty"><button onClick={() => updateCart(item.id, -1)}>−</button><b>{item.qty}</b><button onClick={() => updateCart(item.id, 1)}>+</button></div></div>
              <button className="remove-btn" onClick={() => setCart((c) => { const n = { ...c }; delete n[item.id]; return n; })} aria-label={`Remove ${item.name}`}><Icon name="trash" size={17} /></button>
            </article>
          )) : <div className="empty-cart"><span><Icon name="cart" size={42} /></span><h3>Your basket feels light</h3><p>Add everyday favourites from our demo shelf.</p><button onClick={() => { setCartOpen(false); document.getElementById("products")?.scrollIntoView({ behavior: "smooth" }); }}>Start shopping</button></div>}
        </div>
        {cartItems.length > 0 && <div className="cart-footer"><div><span>Subtotal</span><strong>₹{subtotal}</strong></div><p>Demo total. Taxes and fulfilment are not calculated.</p><button onClick={() => alert("Checkout is not enabled in this frontend demonstration.")}>Review demo basket <Icon name="arrow" size={18} /></button></div>}
      </aside>

      <nav className="mobile-bottom">
        <a href="#home"><Icon name="home" /><span>Home</span></a>
        <a href="#categories"><Icon name="grid" /><span>Categories</span></a>
        <a href="#products"><Icon name="search" /><span>Search</span></a>
        <button onClick={() => setCartOpen(true)}><Icon name="cart" /><span>Cart</span>{itemCount > 0 && <b>{itemCount}</b>}</button>
      </nav>
      <div className={`toast ${notice ? "show" : ""}`}><span>✓</span>{notice}</div>
    </>
  );
}

export default App;

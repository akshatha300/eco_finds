import React, { useEffect, useMemo, useState } from "react";

// ⚡ EcoFinds – Foundational Prototype
// Single-file React app using Tailwind (provided) + localStorage for persistence
// Covers: Auth (login/signup), Dashboard (editable), Product CRUD, Feed w/ search+filter,
// Detail view, Cart, Previous Purchases, My Listings.

// --------------------------- Utilities & Storage ---------------------------
const LS_KEYS = {
  users: "ecofinds_users",
  session: "ecofinds_session",
  products: "ecofinds_products",
  carts: "ecofinds_carts",
  purchases: "ecofinds_purchases",
};

const CATEGORIES = [
  "Electronics",
  "Fashion",
  "Home",
  "Books",
  "Sports",
  "Beauty",
  "Other",
];

const currency = (n) => `₹${Number(n || 0).toFixed(2)}`;
const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// --------------------------- App Shell ---------------------------
const routes = {
  FEED: "FEED",
  LOGIN: "LOGIN",
  SIGNUP: "SIGNUP",
  ADD: "ADD",
  EDIT: "EDIT",
  DETAIL: "DETAIL",
  MY: "MY",
  DASH: "DASH",
  CART: "CART",
  PURCHASES: "PURCHASES",
};

function Header({ user, onNav }) {
  return (
    <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
        <Logo onClick={() => onNav(routes.FEED)} />
        <div className="ml-auto flex items-center gap-2">
          <NavButton onClick={() => onNav(routes.FEED)}>Browse</NavButton>
          {user && (
            <>
              <NavButton onClick={() => onNav(routes.MY)}>My Listings</NavButton>
              <NavButton onClick={() => onNav(routes.CART)}>Cart</NavButton>
              <NavButton onClick={() => onNav(routes.PURCHASES)}>Previous Purchases</NavButton>
              <AvatarButton user={user} onClick={() => onNav(routes.DASH)} />
            </>
          )}
          {!user && (
            <>
              <NavButton onClick={() => onNav(routes.LOGIN)}>Login</NavButton>
              <NavButton onClick={() => onNav(routes.SIGNUP)}>Sign Up</NavButton>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function Logo({ onClick }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2 group">
      <span className="text-2xl">🌱</span>
      <span className="text-xl font-semibold tracking-tight">EcoFinds</span>
    </button>
  );
}
function NavButton({ children, onClick }) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-1.5 rounded-xl border hover:bg-gray-50 text-sm"
    >
      {children}
    </button>
  );
}
function PrimaryButton({ children, ...p }) {
  return (
    <button
      {...p}
      className={`px-4 py-2 rounded-2xl shadow border bg-black text-white hover:opacity-90 disabled:opacity-50 ${
        p.className || ""
      }`}
    >
      {children}
    </button>
  );
}
function OutlineButton({ children, ...p }) {
  return (
    <button
      {...p}
      className={`px-4 py-2 rounded-2xl shadow border hover:bg-gray-50 ${p.className || ""}`}
    >
      {children}
    </button>
  );
}
function Input({ label, ...p }) {
  return (
    <label className="block">
      {label && <div className="text-sm mb-1 text-gray-700">{label}</div>}
      <input
        {...p}
        className={`w-full px-3 py-2 rounded-xl border focus:outline-none focus:ring ${
          p.className || ""
        }`}
      />
    </label>
  );
}
function TextArea({ label, ...p }) {
  return (
    <label className="block">
      {label && <div className="text-sm mb-1 text-gray-700">{label}</div>}
      <textarea
        {...p}
        className={`w-full px-3 py-2 rounded-xl border focus:outline-none focus:ring ${
          p.className || ""
        }`}
      />
    </label>
  );
}
function Select({ label, options, ...p }) {
  return (
    <label className="block">
      {label && <div className="text-sm mb-1 text-gray-700">{label}</div>}
      <select
        {...p}
        className={`w-full px-3 py-2 rounded-xl border bg-white ${p.className || ""}`}
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

// Placeholder image component
const Placeholder = ({ className }) => (
  <div className={`flex items-center justify-center bg-gradient-to-br from-lime-100 to-emerald-100 text-4xl ${className}`}>
    <span className="select-none">🧺</span>
  </div>
);

function Card({ children }) {
  return (
    <div className="rounded-2xl border shadow-sm bg-white overflow-hidden">{children}</div>
  );
}

// --------------------------- Auth ---------------------------
function useStore() {
  const [users, setUsers] = useState(() => load(LS_KEYS.users, []));
  const [session, setSession] = useState(() => load(LS_KEYS.session, null));
  const [products, setProducts] = useState(() => load(LS_KEYS.products, []));
  const [carts, setCarts] = useState(() => load(LS_KEYS.carts, {})); // {userId: [{productId, qty}]}
  const [purchases, setPurchases] = useState(() => load(LS_KEYS.purchases, {})); // {userId: [purchase]}

  // persist
  useEffect(() => save(LS_KEYS.users, users), [users]);
  useEffect(() => save(LS_KEYS.session, session), [session]);
  useEffect(() => save(LS_KEYS.products, products), [products]);
  useEffect(() => save(LS_KEYS.carts, carts), [carts]);
  useEffect(() => save(LS_KEYS.purchases, purchases), [purchases]);

  const currentUser = useMemo(
    () => users.find((u) => u.id === session?.userId) || null,
    [users, session]
  );

  return {
    users,
    setUsers,
    session,
    setSession,
    products,
    setProducts,
    carts,
    setCarts,
    purchases,
    setPurchases,
    currentUser,
  };
}

function AuthForms({ mode, onSuccess, store }) {
  const { users, setUsers, setSession } = store;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");

  const doSignup = () => {
    setError("");
    if (!email || !password || !username) return setError("All fields are required.");
    if (users.some((u) => u.email === email)) return setError("Email already registered.");
    const user = { id: uid(), email, password, username, avatar: "" };
    setUsers([...users, user]);
    setSession({ userId: user.id });
    onSuccess?.();
  };
  const doLogin = () => {
    setError("");
    const user = users.find((u) => u.email === email && u.password === password);
    if (!user) return setError("Invalid credentials.");
    setSession({ userId: user.id });
    onSuccess?.();
  };

  return (
    <div className="max-w-md w-full mx-auto mt-10 p-6 rounded-2xl border bg-white shadow">
      <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
        {mode === "signup" ? "Create your account" : "Welcome back"}
      </h2>
      <div className="space-y-3">
        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {mode === "signup" && (
          <Input
            label="Username"
            placeholder="EcoFan123"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        )}
        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <div className="pt-2 flex gap-2">
          {mode === "signup" ? (
            <PrimaryButton onClick={doSignup} className="w-full">Sign Up</PrimaryButton>
          ) : (
            <PrimaryButton onClick={doLogin} className="w-full">Log In</PrimaryButton>
          )}
        </div>
      </div>
    </div>
  );
}

// --------------------------- Product Forms & Lists ---------------------------
function ProductForm({ initial, onSubmit, onCancel }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [category, setCategory] = useState(initial?.category || CATEGORIES[0]);
  const [description, setDescription] = useState(initial?.description || "");
  const [price, setPrice] = useState(initial?.price || "");
  const [image, setImage] = useState(initial?.image || "");

  const handleSubmit = () => {
    if (!title || !price) return alert("Title and price are required.");
    const dto = {
      title: title.trim(),
      category,
      description: description.trim(),
      price: Number(price),
      image: image.trim(), // can be URL or blank => placeholder
    };
    onSubmit?.(dto);
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="flex items-center gap-2 mb-4">
        <OutlineButton onClick={onCancel}>Back</OutlineButton>
        <h2 className="text-xl font-semibold">{initial ? "Edit Product" : "Add New Product"}</h2>
      </div>
      <div className="grid gap-3">
        <Input label="Product Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)} options={CATEGORIES} />
        <TextArea label="Description" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
        <Input label="Price" type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
        <Input label="Image URL (optional)" placeholder="https://…" value={image} onChange={(e) => setImage(e.target.value)} />
        <PrimaryButton onClick={handleSubmit} className="w-fit">{initial ? "Save Changes" : "Submit Listing"}</PrimaryButton>
      </div>
    </div>
  );
}

function ProductCard({ product, onClick, footer }) {
  return (
    <Card>
      {product.image ? (
        <img src={product.image} alt={product.title} className="w-full h-40 object-cover" onError={(e)=>{e.currentTarget.style.display='none'}} />
      ) : (
        <Placeholder className="w-full h-40" />
      )}
      <div className="p-3">
        <div className="font-semibold line-clamp-1">{product.title}</div>
        <div className="text-gray-600 text-sm">{product.category}</div>
        <div className="mt-1">{currency(product.price)}</div>
        <div className="mt-3 flex items-center gap-2">
          <PrimaryButton onClick={onClick}>View</PrimaryButton>
          {footer}
        </div>
      </div>
    </Card>
  );
}

// --------------------------- Screens ---------------------------
function Feed({ store, onNavDetail, onAdd }) {
  const { products } = store;
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const cats = ["All", ...CATEGORIES];

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const okCat = cat === "All" || p.category === cat;
      const okQ = !q || p.title.toLowerCase().includes(q.toLowerCase());
      return okCat && okQ;
    });
  }, [products, q, cat]);

  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="flex items-center gap-2 mb-4">
        <Input className="flex-1" placeholder="Search by title…" value={q} onChange={(e)=>setQ(e.target.value)} />
        <Select value={cat} onChange={(e)=>setCat(e.target.value)} options={cats} />
        <PrimaryButton onClick={onAdd}>+ Add Product</PrimaryButton>
      </div>
      {filtered.length === 0 && (
        <div className="text-center text-gray-500 py-10">No products match your search.</div>
      )}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p) => (
          <ProductCard key={p.id} product={p} onClick={() => onNavDetail(p.id)} />
        ))}
      </div>
    </div>
  );
}

function MyListings({ store, onEdit, onDetail, onAdd }) {
  const { products, currentUser, setProducts } = store;
  const mine = products.filter((p) => p.ownerId === currentUser?.id);

  const del = (id) => {
    if (!confirm("Delete this product?")) return;
    setProducts(products.filter((p) => p.id !== id));
  };

  return (
    <div className="max-w-5xl mx-auto p-4">
      <div className="flex items-center gap-2 mb-4">
        <h2 className="text-xl font-semibold">My Listings</h2>
        <PrimaryButton onClick={onAdd} className="ml-auto">+ Add Product</PrimaryButton>
      </div>
      {mine.length === 0 && <div className="text-gray-500">You haven't added any products yet.</div>}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {mine.map((p) => (
          <Card key={p.id}>
            {p.image ? (
              <img src={p.image} alt={p.title} className="w-full h-40 object-cover" onError={(e)=>{e.currentTarget.style.display='none'}} />
            ) : (
              <Placeholder className="w-full h-40" />
            )}
            <div className="p-3">
              <div className="font-semibold line-clamp-1">{p.title}</div>
              <div className="text-gray-600 text-sm">{p.category}</div>
              <div className="mt-1">{currency(p.price)}</div>
              <div className="mt-3 flex items-center gap-2">
                <PrimaryButton onClick={() => onDetail(p.id)}>View</PrimaryButton>
                <OutlineButton onClick={() => onEdit(p.id)}>Edit</OutlineButton>
                <button onClick={() => del(p.id)} className="ml-auto text-red-600 text-sm">Delete</button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Detail({ store, productId, onBack, onAddedToCart }) {
  const { products, currentUser, carts, setCarts } = store;
  const p = products.find((x) => x.id === productId);
  if (!p) return <div className="p-4">Product not found.</div>;

  const addToCart = () => {
    if (!currentUser) return alert("Please log in.");
    const uid = currentUser.id;
    const cart = carts[uid] || [];
    const idx = cart.findIndex((c) => c.productId === p.id);
    if (idx >= 0) cart[idx].qty += 1; else cart.push({ productId: p.id, qty: 1 });
    setCarts({ ...carts, [uid]: [...cart] });
    onAddedToCart?.();
  };

  return (
    <div className="max-w-3xl mx-auto p-4">
      <div className="flex items-center gap-2 mb-4">
        <OutlineButton onClick={onBack}>Back</OutlineButton>
        <h2 className="text-xl font-semibold">Product Details</h2>
      </div>
      <Card>
        {p.image ? (
          <img src={p.image} alt={p.title} className="w-full h-72 object-cover" onError={(e)=>{e.currentTarget.style.display='none'}} />
        ) : (
          <Placeholder className="w-full h-72" />
        )}
        <div className="p-4 space-y-2">
          <div className="text-2xl font-semibold">{p.title}</div>
          <div className="text-gray-600">Category: {p.category}</div>
          <div className="text-lg">{currency(p.price)}</div>
          <p className="text-gray-700 whitespace-pre-wrap">{p.description || "No description."}</p>
          <PrimaryButton onClick={addToCart}>Add to Cart</PrimaryButton>
        </div>
      </Card>
    </div>
  );
}

function Dashboard({ store }) {
  const { currentUser, users, setUsers, setSession } = store;
  const [email, setEmail] = useState(currentUser?.email || "");
  const [username, setUsername] = useState(currentUser?.username || "");
  const [password, setPassword] = useState(currentUser?.password || "");
  const [avatar, setAvatar] = useState(currentUser?.avatar || "");

  if (!currentUser) return <div className="p-4">Please log in.</div>;

  const saveProfile = () => {
    const next = users.map((u) => (u.id === currentUser.id ? { ...u, email, username, password, avatar } : u));
    setUsers(next);
    alert("Profile updated");
  };
  const logout = () => setSession(null);

  return (
    <div className="max-w-3xl mx-auto p-4">
      <div className="flex items-center gap-2 mb-4">
        <h2 className="text-xl font-semibold">User Dashboard</h2>
        <OutlineButton onClick={logout} className="ml-auto">Log out</OutlineButton>
      </div>
      <Card>
        <div className="p-4 grid sm:grid-cols-[160px,1fr] gap-4 items-start">
          <div className="flex flex-col items-center gap-2">
            {avatar ? (
              <img src={avatar} alt="avatar" className="w-32 h-32 rounded-full object-cover border" onError={(e)=>{e.currentTarget.style.display='none'}} />
            ) : (
              <div className="w-32 h-32 rounded-full border flex items-center justify-center bg-gray-50 text-4xl">👤</div>
            )}
            <Input label="Avatar URL" value={avatar} onChange={(e)=>setAvatar(e.target.value)} />
          </div>
          <div className="grid gap-3">
            <Input label="Email" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} />
            <Input label="Username" value={username} onChange={(e)=>setUsername(e.target.value)} />
            <Input label="Password" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} />
            <div className="flex gap-2">
              <PrimaryButton onClick={saveProfile}>Save</PrimaryButton>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

function Cart({ store, onCheckout, onDetail }) {
  const { carts, setCarts, products, currentUser } = store;
  const uid = currentUser?.id;
  const cart = (uid && carts[uid]) || [];

  const removeItem = (pid) => {
    const next = cart.filter((c) => c.productId !== pid);
    setCarts({ ...carts, [uid]: next });
  };
  const updateQty = (pid, delta) => {
    const next = cart.map((c) => (c.productId === pid ? { ...c, qty: Math.max(1, c.qty + delta) } : c));
    setCarts({ ...carts, [uid]: next });
  };

  const items = cart.map((c) => ({ ...c, product: products.find((p) => p.id === c.productId) })).filter((x)=>!!x.product);
  const total = items.reduce((s, it) => s + it.qty * (it.product?.price || 0), 0);

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="flex items-center gap-2 mb-4">
        <h2 className="text-xl font-semibold">Your Cart</h2>
      </div>
      {items.length === 0 ? (
        <div className="text-gray-500">Your cart is empty.</div>
      ) : (
        <>
          <div className="grid gap-3">
            {items.map(({ product, qty }) => (
              <Card key={product.id}>
                <div className="p-3 flex items-center gap-3">
                  {product.image ? (
                    <img src={product.image} alt={product.title} className="w-20 h-20 object-cover rounded" onError={(e)=>{e.currentTarget.style.display='none'}} />
                  ) : (
                    <Placeholder className="w-20 h-20 rounded" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold truncate">{product.title}</div>
                    <div className="text-sm text-gray-600">{currency(product.price)}</div>
                    <div className="flex items-center gap-2 mt-2">
                      <OutlineButton onClick={()=>updateQty(product.id,-1)}>-</OutlineButton>
                      <span className="px-3 py-1 rounded border">{qty}</span>
                      <OutlineButton onClick={()=>updateQty(product.id,1)}>+</OutlineButton>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <OutlineButton onClick={()=>onDetail(product.id)}>View</OutlineButton>
                    <button className="text-sm text-red-600" onClick={()=>removeItem(product.id)}>Remove</button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-3 justify-end">
            <div className="text-lg font-semibold">Total: {currency(total)}</div>
            <PrimaryButton onClick={()=>onCheckout(items, total)}>Checkout</PrimaryButton>
          </div>
        </>
      )}
    </div>
  );
}

function Purchases({ store, onDetail }) {
  const { purchases, currentUser, products } = store;
  const uid = currentUser?.id;
  const orders = (uid && purchases[uid]) || [];

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h2 className="text-xl font-semibold mb-4">Previous Purchases</h2>
      {orders.length === 0 ? (
        <div className="text-gray-500">No past purchases yet.</div>
      ) : (
        <div className="grid gap-3">
          {orders.map((order) => (
            <Card key={order.id}>
              <div className="p-3">
                <div className="flex items-center gap-2">
                  <div className="font-semibold">Order #{order.id.slice(-6).toUpperCase()}</div>
                  <div className="ml-auto text-sm text-gray-600">{new Date(order.ts).toLocaleString()}</div>
                </div>
                <div className="mt-3 grid gap-3">
                  {order.items.map((it) => {
                    const p = products.find((x) => x.id === it.productId);
                    if (!p) return null;
                    return (
                      <div key={p.id} className="flex items-center gap-3">
                        {p.image ? (
                          <img src={p.image} alt={p.title} className="w-16 h-16 object-cover rounded" onError={(e)=>{e.currentTarget.style.display='none'}} />
                        ) : (
                          <Placeholder className="w-16 h-16 rounded" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">{p.title}</div>
                          <div className="text-sm text-gray-600">Qty: {it.qty}</div>
                        </div>
                        <OutlineButton onClick={()=>onDetail(p.id)}>View</OutlineButton>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-3 text-right font-semibold">Total: {currency(order.total)}</div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// --------------------------- Main App ---------------------------
export default function App() {
  const store = useStore();
  const { currentUser, products, setProducts, carts, setCarts, purchases, setPurchases, setSession } = store;

  const [route, setRoute] = useState(routes.FEED);
  const [detailId, setDetailId] = useState(null);
  const [editId, setEditId] = useState(null);

  // Seed demo data on first run
  useEffect(() => {
    if (products.length === 0) {
      const demo = [
        { id: uid(), ownerId: "demo", title: "Recycled Notebook", category: "Books", description: "Eco-friendly notebook made from 100% recycled paper.", price: 99, image: "" },
        { id: uid(), ownerId: "demo", title: "Bamboo Toothbrush", category: "Beauty", description: "Biodegradable handle, soft bristles.", price: 49, image: "" },
        { id: uid(), ownerId: "demo", title: "Upcycled Tote Bag", category: "Fashion", description: "Durable tote bag created from upcycled fabric.", price: 299, image: "" },
      ];
      setProducts(demo);
    }
  }, []); // eslint-disable-line

  const go = (r) => {
    setRoute(r);
    if (r !== routes.DETAIL) setDetailId(null);
    if (r !== routes.EDIT) setEditId(null);
  };

  const requireAuth = (nextRouteIfAuthed) => {
    if (!currentUser) {
      alert("Please log in or sign up first.");
      setRoute(routes.LOGIN);
      return false;
    }
    setRoute(nextRouteIfAuthed);
    return true;
  };

  const handleAddProduct = (dto) => {
    if (!currentUser) return;
    const p = { id: uid(), ownerId: currentUser.id, ...dto };
    setProducts([p, ...products]);
    setRoute(routes.MY);
  };
  const handleSaveProduct = (dto) => {
    if (!currentUser) return;
    setProducts(products.map((p) => (p.id === editId ? { ...p, ...dto } : p)));
    setRoute(routes.MY);
  };

  const checkout = (items, total) => {
    if (!currentUser) return;
    const order = { id: uid(), items: items.map(({ product, qty }) => ({ productId: product.id, qty })), total, ts: Date.now() };
    const uid_ = currentUser.id;
    const userOrders = purchases[uid_] || [];
    setPurchases({ ...purchases, [uid_]: [order, ...userOrders] });
    setCarts({ ...carts, [uid_]: [] });
    alert("Purchase complete! View it under Previous Purchases.");
    setRoute(routes.PURCHASES);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={currentUser} onNav={(r) => go(r)} />

      {/* Auth gates to align with spec */}
      {route === routes.LOGIN && (
        <div className="max-w-md mx-auto p-6">
          <div className="text-center mb-4">
            <div className="text-5xl">🌱</div>
            <div className="text-2xl font-semibold">EcoFinds</div>
          </div>
          <AuthForms mode="login" onSuccess={() => go(routes.FEED)} store={store} />
          <div className="text-center mt-3">
            New here? {" "}
            <button className="text-emerald-700 underline" onClick={()=>go(routes.SIGNUP)}>Create an account</button>
          </div>
        </div>
      )}

      {route === routes.SIGNUP && (
        <div className="max-w-md mx-auto p-6">
          <div className="text-center mb-4">
            <div className="text-5xl">🌱</div>
            <div className="text-2xl font-semibold">EcoFinds</div>
          </div>
          <AuthForms mode="signup" onSuccess={() => go(routes.FEED)} store={store} />
          <div className="text-center mt-3">
            Already have an account? {" "}
            <button className="text-emerald-700 underline" onClick={()=>go(routes.LOGIN)}>Log in</button>
          </div>
        </div>
      )}

      {route === routes.FEED && (
        <Feed
          store={store}
          onNavDetail={(id) => { setDetailId(id); go(routes.DETAIL); }}
          onAdd={() => requireAuth(routes.ADD)}
        />
      )}

      {route === routes.ADD && (
        <ProductForm onCancel={() => go(routes.FEED)} onSubmit={handleAddProduct} />
      )}

      {route === routes.EDIT && (
        <ProductForm
          initial={products.find((p) => p.id === editId)}
          onCancel={() => go(routes.MY)}
          onSubmit={handleSaveProduct}
        />
      )}

      {route === routes.MY && (
        <MyListings
          store={store}
          onAdd={() => go(routes.ADD)}
          onDetail={(id) => { setDetailId(id); go(routes.DETAIL); }}
          onEdit={(id) => { setEditId(id); go(routes.EDIT); }}
        />
      )}

      {route === routes.DASH && <Dashboard store={store} />}

      {route === routes.DETAIL && (
        <Detail
          store={store}
          productId={detailId}
          onBack={() => go(routes.FEED)}
          onAddedToCart={() => setRoute(routes.CART)}
        />
      )}

      {route === routes.CART && (
        <Cart
          store={store}
          onCheckout={checkout}
          onDetail={(id) => { setDetailId(id); go(routes.DETAIL); }}
        />
      )}

      {route === routes.PURCHASES && (
        <Purchases store={store} onDetail={(id) => { setDetailId(id); go(routes.DETAIL); }} />
      )}

      {/* Footer */}
      <footer className="text-center text-xs text-gray-500 py-10">
        Built for the EcoFinds foundational prototype brief – auth, CRUD, search, filter, detail, cart, purchases.
      </footer>
    </div>
  );
}

function AvatarButton({ user, onClick }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2 pl-2 pr-3 py-1 border rounded-2xl hover:bg-gray-50">
      {user?.avatar ? (
        <img src={user.avatar} alt="avatar" className="w-6 h-6 rounded-full object-cover" onError={(e)=>{e.currentTarget.style.display='none'}} />
      ) : (
        <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs">👤</div>
      )}
      <span className="text-sm">{user?.username || user?.email}</span>
    </button>
  );
}

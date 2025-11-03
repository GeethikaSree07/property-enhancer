/*
FEDF-PS22 - Property Value Enhancer
Single-file React app (App.jsx) that demonstrates:
- Routing (react-router-dom)
- Context API for global state
- Custom hook (useLocalStorage)
- Modular components (Navbar, Home, SubmitForm, Recommendations, Admin)
- LocalStorage-based persistence (no backend)
- Basic form validation and image preview
- Light/Dark mode toggle
- Simple chart using recharts (optional)

How to use:
1. Create a React app (vite or CRA). Example with CRA:
   npx create-react-app fedf-ps22
   cd fedf-ps22
2. Install dependencies:
   npm install react-router-dom recharts
3. Add TailwindCSS (optional but recommended) or keep default CSS.
   Follow Tailwind docs to set up.
4. Swap src/App.jsx with this file's content and update src/index.js to import App from './App'.

Note: This single-file is intended as a blueprint. Split into files/components in a real project.
*/

import React, { useEffect, useState, useContext, createContext } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from "react-router-dom";
import { ResponsiveContainer, PieChart, Pie, Cell, Legend, Tooltip } from "recharts";

/* ------------------- Context & Custom Hooks ------------------- */

const AppContext = createContext();

function useLocalStorage(key, initial) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch (e) {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch (e) {}
  }, [key, state]);
  return [state, setState];
}

function useRecommendations(properties) {
  // simple deterministic "recommendation" logic based on inputs
  return properties.map((p) => {
    const recs = [];
    if (p.age && p.age > 10) recs.push("Renovate kitchen & bathrooms (high ROI)");
    if (p.areaSqft && p.areaSqft < 800) recs.push("Open-plan layout to improve perceived space");
    if (p.bedrooms >= 3) recs.push("Add flexible workspace to attract remote professionals");
    if (p.floor && p.floor > 3) recs.push("Improve lighting and ventilation; consider split ACs");
    if (!p.parking) recs.push("Create designated 2-wheeler parking; secure bicycle storage");
    if (recs.length === 0) recs.push("Fresh paint, declutter & add plants — low cost, high impact");
    return { id: p.id, recs };
  });
}

/* ------------------- Sample Data ------------------- */

const sampleProperties = [
  {
    id: "p1",
    title: "2BHK in Hyderabad - Safe gated society",
    areaSqft: 780,
    bedrooms: 2,
    floor: 2,
    age: 8,
    parking: true,
    priceEstimate: 4200000,
    images: [],
    notes: "Good connectivity to metro",
  },
  {
    id: "p2",
    title: "3BHK Apartment near school",
    areaSqft: 1220,
    bedrooms: 3,
    floor: 5,
    age: 15,
    parking: false,
    priceEstimate: 8200000,
    images: [],
    notes: "Needs kitchen upgrade",
  },
];

/* ------------------- UI Components ------------------- */

function Navbar() {
  const { dark, setDark } = useContext(AppContext);
  return (
    <nav className="w-full bg-white dark:bg-gray-900 shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/" className="font-bold text-lg text-indigo-600 dark:text-indigo-300">FEDF-PS22</Link>
          <Link to="/" className="text-sm text-gray-700 dark:text-gray-200">Home</Link>
          <Link to="/submit" className="text-sm text-gray-700 dark:text-gray-200">Submit Property</Link>
          <Link to="/recommendations" className="text-sm text-gray-700 dark:text-gray-200">Recommendations</Link>
          <Link to="/admin" className="text-sm text-gray-700 dark:text-gray-200">Admin</Link>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
            <input className="mr-1" type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} />
            Dark
          </label>
        </div>
      </div>
    </nav>
  );
}

function Home() {
  const { properties } = useContext(AppContext);
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Add value to Indian middle-class residential properties</h1>
      <p className="mb-4 text-gray-700 dark:text-gray-300">Browse curated ideas and submit your property for a personalised, low-cost recommendation list that improves saleability and liveability.</p>

      <section className="grid md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 p-4 rounded shadow">
          <h2 className="font-semibold mb-2">Featured properties</h2>
          <div className="space-y-3">
            {properties.length === 0 && <div className="text-sm text-gray-500">No properties yet. Submit one!</div>}
            {properties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded shadow">
          <h2 className="font-semibold mb-2">Quick tips (Admin curated)</h2>
          <ul className="list-disc pl-5 text-gray-700 dark:text-gray-300">
            <li>Fresh neutral paint & declutter for immediate uplift</li>
            <li>Stage one room as a workspace to increase perceived value</li>
            <li>Minor kitchen refit often yields high ROI</li>
            <li>Invest in good photographs & a short video walkthrough</li>
          </ul>
        </div>
      </section>
    </div>
  );
}

function PropertyCard({ property }) {
  const navigate = useNavigate();
  const priceLakh = Math.round((property.priceEstimate || 0) / 100000);
  return (
    <div className="border dark:border-gray-700 rounded p-3 flex items-start gap-4">
      <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded flex items-center justify-center text-sm">Img</div>
      <div className="flex-1">
        <h3 className="font-semibold">{property.title}</h3>
        <div className="text-sm text-gray-600 dark:text-gray-400">{property.bedrooms} BHK · {property.areaSqft} sqft · Floor {property.floor}</div>
        <div className="mt-1 flex items-center justify-between">
          <div className="text-indigo-600 font-bold">₹ {priceLakh}L</div>
          <button
            onClick={() => navigate(`/recommendations?prop=${property.id}`)}
            className="text-sm px-3 py-1 border rounded text-gray-700 dark:text-gray-200"
          >
            Get Recommendations
          </button>
        </div>
      </div>
    </div>
  );
}

function SubmitForm() {
  const { properties, setProperties } = useContext(AppContext);
  const [title, setTitle] = useState("");
  const [area, setArea] = useState(800);
  const [bedrooms, setBedrooms] = useState(2);
  const [floor, setFloor] = useState(1);
  const [age, setAge] = useState(5);
  const [parking, setParking] = useState(true);
  const [price, setPrice] = useState(5000000);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
    if (title.trim().length < 5) return setError("Enter a descriptive title (min 5 chars)");
    const newProp = {
      id: `p${Date.now()}`,
      title,
      areaSqft: Number(area),
      bedrooms: Number(bedrooms),
      floor: Number(floor),
      age: Number(age),
      parking: Boolean(parking),
      priceEstimate: Number(price),
      notes,
      images: [],
    };
    setProperties([newProp, ...properties]);
    navigate("/");
  }

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-3">Submit your property</h2>
      <form onSubmit={handleSubmit} className="space-y-3 max-w-xl">
        <div>
          <label className="text-sm block mb-1">Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-900" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm block mb-1">Area (sqft)</label>
            <input type="number" value={area} onChange={(e) => setArea(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-900" />
          </div>
          <div>
            <label className="text-sm block mb-1">Bedrooms</label>
            <input type="number" value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-900" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="text-sm block mb-1">Floor</label>
            <input type="number" value={floor} onChange={(e) => setFloor(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-900" />
          </div>
          <div>
            <label className="text-sm block mb-1">Age (years)</label>
            <input type="number" value={age} onChange={(e) => setAge(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-900" />
          </div>
          <div>
            <label className="text-sm block mb-1">Parking</label>
            <select value={parking} onChange={(e) => setParking(e.target.value === "true") } className="w-full p-2 border rounded dark:bg-gray-900">
              <option value={true}>Yes</option>
              <option value={false}>No</option>
            </select>
          </div>
        </div>
        <div>
          <label className="text-sm block mb-1">Estimated price (₹)</label>
          <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-900" />
        </div>
        <div>
          <label className="text-sm block mb-1">Notes</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-900" />
        </div>
        {error && <div className="text-red-500">{error}</div>}
        <div>
          <button className="px-4 py-2 bg-indigo-600 text-white rounded">Submit</button>
        </div>
      </form>
    </div>
  );
}

function Recommendations() {
  const { properties } = useContext(AppContext);
  const recs = useRecommendations(properties);

  // small chart data: distribution of bedrooms
  const bedroomCounts = {};
  properties.forEach((p) => { bedroomCounts[p.bedrooms] = (bedroomCounts[p.bedrooms] || 0) + 1; });
  const chartData = Object.keys(bedroomCounts).map((k) => ({ name: `${k}BHK`, value: bedroomCounts[k] }));

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">Personalized Recommendations</h2>
      <div className="grid md:grid-cols-3 gap-6">
        <div className="col-span-2 bg-white dark:bg-gray-800 p-4 rounded shadow">
          {recs.length === 0 && <div className="text-sm text-gray-500">No properties submitted yet.</div>}
          {recs.map((r) => (
            <div key={r.id} className="mb-4 border-b pb-3">
              <h3 className="font-semibold">Property: {r.id}</h3>
              <ul className="list-disc pl-6 mt-2 text-gray-700 dark:text-gray-300">
                {r.recs.map((rc, i) => <li key={i}>{rc}</li>)}
              </ul>
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded shadow">
          <h3 className="font-semibold mb-3">Property mix</h3>
          {chartData.length === 0 ? (
            <div className="text-sm text-gray-500">No data</div>
          ) : (
            <div style={{ width: "100%", height: 240 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie dataKey="value" data={chartData} outerRadius={80} label>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AdminPanel() {
  const { properties, setProperties } = useContext(AppContext);
  const [tip, setTip] = useState("");
  const [tips, setTips] = useLocalStorage("fedf_admin_tips", [
    "Neutral paint & staging",
    "Kitchen upgrades give high ROI",
  ]);

  function removeProperty(id) {
    setProperties(properties.filter((p) => p.id !== id));
  }

  function addTip() {
    if (tip.trim().length === 0) return;
    setTips([tip.trim(), ...tips]);
    setTip("");
  }

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-3">Admin - Curate recommendations</h2>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 p-4 rounded shadow">
          <h3 className="font-semibold mb-2">Live properties</h3>
          {properties.map((p) => (
            <div key={p.id} className="flex items-center justify-between border-b py-2">
              <div>
                <div className="font-medium">{p.title}</div>
                <div className="text-sm text-gray-500">{p.bedrooms}BHK · {p.areaSqft} sqft</div>
              </div>
              <div className="flex gap-2">
                <button className="px-2 py-1 border rounded text-sm">Edit</button>
                <button onClick={() => removeProperty(p.id)} className="px-2 py-1 border rounded text-sm">Remove</button>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded shadow">
          <h3 className="font-semibold mb-2">Curated tips</h3>
          <div className="space-y-2 mb-3">
            {tips.map((t, i) => (
              <div key={i} className="text-sm">• {t}</div>
            ))}
          </div>
          <div className="flex gap-2">
            <input value={tip} onChange={(e) => setTip(e.target.value)} className="flex-1 p-2 border rounded dark:bg-gray-900" />
            <button onClick={addTip} className="px-3 py-2 bg-indigo-600 text-white rounded">Add Tip</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------- Main App ------------------- */

export default function App() {
  const [dark, setDark] = useLocalStorage("fedf_dark", false);
  const [properties, setProperties] = useLocalStorage("fedf_properties", sampleProperties);

  useEffect(() => {
    if (dark) document.documentElement.classList.add("dark"); else document.documentElement.classList.remove("dark");
  }, [dark]);

  const ctxValue = { dark, setDark, properties, setProperties };

  return (
    <AppContext.Provider value={ctxValue}>
      <Router>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
          <Navbar />
          <main className="max-w-6xl mx-auto p-4">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/submit" element={<SubmitForm />} />
              <Route path="/recommendations" element={<Recommendations />} />
              <Route path="/admin" element={<AdminPanel />} />
              <Route path="*" element={<div className="p-6">Not Found</div>} />
            </Routes>
          </main>
        </div>
      </Router>
    </AppContext.Provider>
  );
}

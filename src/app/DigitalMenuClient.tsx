'use client';

import { useState, useEffect } from 'react';
import { UtensilsCrossed, Search, X, Sparkles, Store } from 'lucide-react';

interface MenuItem {
  id: string;
  name: string;
  basePrice: number;
  categoryId: string;
  dietaryType?: 'VEG' | 'NON_VEG' | 'EGG';
  imageUrl?: string;
  shortCode?: string;
}

interface MenuCategory {
  id: string;
  name: string;
}

interface MenuData {
  restaurantName: string;
  restaurantTagline?: string;
  tableNumber: string;
  categories: MenuCategory[];
  items: MenuItem[];
}

export default function DigitalMenuClient({ tableId }: { tableId: string }) {
  const [menuData, setMenuData] = useState<MenuData | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Try public menu endpoint
    fetch(`/api/menu/public?tableId=${tableId}`)
      .then(res => res.json())
      .then(data => {
        if (!data.error && data.items && data.items.length > 0) {
          setMenuData(data);
        } else {
          // Fallback to sync endpoint
          return fetch(`/api/menu/sync?tableId=${tableId}`)
            .then(r => r.json())
            .then(syncData => {
              if (syncData && syncData.items) {
                setMenuData(syncData);
              }
            });
        }
      })
      .catch(err => {
        console.warn('Network error loading menu, using fallback', err);
        setMenuData({
          restaurantName: 'Billwala Cafe',
          restaurantTagline: 'Delicious Food • Order at Counter',
          tableNumber: tableId,
          categories: [
            { id: 'cat-1', name: 'Fast Food' },
            { id: 'cat-2', name: 'Momos' },
            { id: 'cat-3', name: 'Beverages' }
          ],
          items: [
            { id: '1', name: 'Veg Cheese Burger', basePrice: 90, categoryId: 'cat-1', dietaryType: 'VEG', imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80' },
            { id: '2', name: 'Steamed Paneer Momos (8 Pcs)', basePrice: 120, categoryId: 'cat-2', dietaryType: 'VEG', imageUrl: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=400&q=80' },
            { id: '3', name: 'Cold Coffee with Ice Cream', basePrice: 80, categoryId: 'cat-3', dietaryType: 'VEG', imageUrl: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=400&q=80' },
            { id: '4', name: 'Special Masala Chai', basePrice: 25, categoryId: 'cat-3', dietaryType: 'VEG', imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=400&q=80' }
          ]
        });
      })
      .finally(() => setLoading(false));
  }, [tableId]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-400 mb-3"></div>
        <p className="text-xs font-bold text-slate-400">Loading Menu...</p>
      </div>
    );
  }

  if (!menuData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-400 font-bold p-6 text-center text-sm">
        Menu currently unavailable for Table {tableId}. Please check at the counter.
      </div>
    );
  }

  const filteredMenu = menuData.items.filter(item => {
    const matchesCategory = activeCategory === 'ALL' || item.categoryId === activeCategory;
    const matchesSearch = !searchQuery.trim() || item.name.toLowerCase().includes(searchQuery.toLowerCase()) || (item.shortCode && item.shortCode.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-20 relative max-w-md mx-auto shadow-2xl">
      
      {/* Header */}
      <header className="bg-gradient-to-b from-slate-900 to-slate-950 border-b border-slate-800 p-5 pt-7 sticky top-0 z-20">
        <div className="flex justify-between items-center mb-3">
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-xl font-black text-white tracking-tight">{menuData.restaurantName}</h1>
              <Sparkles size={16} className="text-amber-400" />
            </div>
            <p className="text-xs text-slate-400 font-medium">{menuData.restaurantTagline || 'Digital Menu • Order at Counter'}</p>
          </div>
          <div className="bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm">
            <span>📍 Table</span>
            <span className="text-sm bg-emerald-500 text-slate-950 w-5 h-5 rounded-full flex items-center justify-center font-black">
              {menuData.tableNumber}
            </span>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-3">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search momos, burgers, coffee..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs font-medium text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
              <X size={14} />
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            onClick={() => setActiveCategory('ALL')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeCategory === 'ALL'
                ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            All Items ({menuData.items.length})
          </button>
          {menuData.categories.map(cat => {
            const count = menuData.items.filter(i => i.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  activeCategory === cat.id
                    ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>
      </header>

      {/* Menu Dishes List */}
      <main className="p-4 space-y-3">
        {filteredMenu.map(item => (
          <div 
            key={item.id} 
            className="bg-slate-900 border border-slate-800/80 rounded-2xl p-3.5 flex gap-3.5 items-center justify-between shadow-sm hover:border-slate-700 transition-all"
          >
            {/* Dish Photo or Preset Icon */}
            <div className="w-16 h-16 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden shrink-0 flex items-center justify-center relative">
              {item.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
              ) : (
                <UtensilsCrossed size={22} className="text-slate-600" />
              )}
              {/* Veg / Non-Veg Dot */}
              <div className={`absolute top-1 left-1 w-3 h-3 rounded bg-slate-950/80 border ${item.dietaryType === 'NON_VEG' ? 'border-rose-500' : 'border-emerald-500'} flex items-center justify-center`}>
                <div className={`w-1.5 h-1.5 rounded-full ${item.dietaryType === 'NON_VEG' ? 'bg-rose-500' : 'bg-emerald-500'}`} />
              </div>
            </div>

            {/* Dish Name & Short Code */}
            <div className="flex-1 min-w-0 pr-2">
              <h3 className="font-bold text-white text-sm leading-snug truncate">{item.name}</h3>
              {item.shortCode && <p className="text-[10px] text-slate-500 font-mono mt-0.5">#{item.shortCode}</p>}
            </div>

            {/* Price Tag Badge */}
            <div className="shrink-0 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-right">
              <span className="text-emerald-400 font-black text-sm">₹{item.basePrice}</span>
            </div>
          </div>
        ))}

        {filteredMenu.length === 0 && (
          <div className="text-center py-12 text-slate-500 text-xs font-medium">
            No dishes found matching your search.
          </div>
        )}
      </main>

      {/* Floating Bottom Reminder */}
      <div className="fixed bottom-3 left-0 right-0 px-4 max-w-md mx-auto z-20">
        <div className="bg-slate-900/95 border border-emerald-500/40 backdrop-blur-md text-slate-200 py-3 px-4 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 shadow-xl shadow-black/50 text-center">
          <Store size={16} className="text-emerald-400 shrink-0" />
          <span>👉 Please place and pay for your order at the counter.</span>
        </div>
      </div>

    </div>
  );
}

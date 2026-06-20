import React, { useState, useMemo } from "react";
import { useRestaurant } from "../context/RestaurantContext";
import { FoodItem, FoodCategory } from "../types";
import { 
  Plus, Trash2, Edit, Save, ToggleLeft, ToggleRight, LayoutDashboard, 
  UtensilsCrossed, ClipboardList, UsersRound, Settings, DollarSign, Award, BarChart3, LogOut
} from "lucide-react";

export const AdminDashboard: React.FC = () => {
  const {
    categories,
    foodItems,
    orders,
    customers,
    tables,
    addCategory,
    updateCategory,
    deleteCategory,
    addFoodItem,
    updateFoodItem,
    deleteFoodItem,
    updateOrderStatus,
    addNotification,
    setCurrentUserRole
  } = useRestaurant();

  // Active side-menu tab
  const [activeTab, setActiveTab] = useState<'overview' | 'menu' | 'orders' | 'crm'>('overview');

  // Product CRUD states
  const [editingItem, setEditingItem] = useState<FoodItem | null>(null);
  const [showItemForm, setShowItemForm] = useState<boolean>(false);
  const [itemForm, setItemForm] = useState({
    name: "", category: "Breakfast", isVeg: true, description: "", 
    price: 150, preparationTime: 12, image: "", isAvailable: true
  });

  // Category CRUD states
  const [categoryName, setCategoryName] = useState<string>("");
  const [editingCategory, setEditingCategory] = useState<FoodCategory | null>(null);

  // Statistics calculation
  const totalRevenue = useMemo(() => {
    return orders
      .filter(o => o.status === 'paid' || o.status === 'served')
      .reduce((acc, curr) => acc + curr.grandTotal, 0);
  }, [orders]);

  const outstandingRevenue = useMemo(() => {
    return orders
      .filter(o => o.status === 'preparing' || o.status === 'pending')
      .reduce((acc, curr) => acc + curr.grandTotal, 0);
  }, [orders]);

  // Order status distribution
  const orderStats = useMemo(() => {
    const counts = { pending: 0, preparing: 0, served: 0, paid: 0, cancelled: 0 };
    orders.forEach(o => {
      if (counts[o.status] !== undefined) {
        counts[o.status]++;
      }
    });
    return counts;
  }, [orders]);

  // Handle Category Submit
  const handleCategorySave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryName.trim()) return;
    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, { name: categoryName });
        setEditingCategory(null);
      } else {
        const slug = categoryName.toLowerCase().replace(/\s+/g, "-");
        await addCategory({ name: categoryName, slug, order: categories.length + 1 });
      }
      setCategoryName("");
    } catch (err) {
      addNotification("Category transaction failed.", "error");
    }
  };

  // Handle FoodItem Submit
  const handleFoodItemSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemForm.name || !itemForm.description) {
      addNotification("Complete item credential details", "error");
      return;
    }

    try {
      if (editingItem) {
        await updateFoodItem(editingItem.id, {
          name: itemForm.name,
          category: itemForm.category,
          isVeg: itemForm.isVeg,
          description: itemForm.description,
          price: Number(itemForm.price),
          preparationTime: Number(itemForm.preparationTime),
          image: itemForm.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=650&auto=format&fit=crop&q=80",
          isAvailable: itemForm.isAvailable
        });
        setEditingItem(null);
      } else {
        await addFoodItem({
          name: itemForm.name,
          category: itemForm.category,
          isVeg: itemForm.isVeg,
          description: itemForm.description,
          price: Number(itemForm.price),
          preparationTime: Number(itemForm.preparationTime),
          image: itemForm.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=650&auto=format&fit=crop&q=80",
          isAvailable: itemForm.isAvailable
        });
      }
      setShowItemForm(false);
      setItemForm({ name: "", category: "Breakfast", isVeg: true, description: "", price: 150, preparationTime: 12, image: "", isAvailable: true });
    } catch (err) {
      addNotification("Failed to update menu model", "error");
    }
  };

  // Pre-populate Edit Food Item
  const triggerEditItem = (item: FoodItem) => {
    setEditingItem(item);
    setItemForm({
      name: item.name,
      category: item.category,
      isVeg: item.isVeg,
      description: item.description,
      price: item.price,
      preparationTime: item.preparationTime,
      image: item.image,
      isAvailable: item.isAvailable
    });
    setShowItemForm(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row font-sans" id="admin_workspace_core">
      {/* 1. LEFT UTILITY COLUMN: Nav Control Rail */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-300 flex flex-col justify-between shrink-0 shadow-xl" id="admin_vertical_nav">
        <div>
          {/* Brand header */}
          <div className="p-6 border-b border-slate-800 flex items-center gap-3">
            <div className="w-9 h-9 bg-brand-primary rounded-xl flex items-center justify-center text-white font-black">AD</div>
            <div>
              <span className="block font-bold text-white text-sm font-serif">JJ ROYAL HUB</span>
              <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500">System Executive</span>
            </div>
          </div>

          {/* Nav Items Link set */}
          <nav className="p-4 space-y-1.5" id="admin_tabs_strip">
            <button 
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
                activeTab === 'overview' 
                  ? 'bg-gradient-brand text-white shadow-md' 
                  : 'hover:bg-slate-800 text-slate-400'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" /> Operations Overview
            </button>

            <button 
              onClick={() => setActiveTab('menu')}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
                activeTab === 'menu' 
                  ? 'bg-gradient-brand text-white shadow-md' 
                  : 'hover:bg-slate-800 text-slate-400'
              }`}
            >
              <UtensilsCrossed className="w-4 h-4" /> Culinary Vault CRUD
            </button>

            <button 
              onClick={() => setActiveTab('orders')}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
                activeTab === 'orders' 
                  ? 'bg-gradient-brand text-white shadow-md' 
                  : 'hover:bg-slate-800 text-slate-400'
              }`}
            >
              <ClipboardList className="w-4 h-4" /> Live Orders Monitor
            </button>

            <button 
              onClick={() => setActiveTab('crm')}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
                activeTab === 'crm' 
                  ? 'bg-gradient-brand text-white shadow-md' 
                  : 'hover:bg-slate-800 text-slate-400'
              }`}
              id="admin_crm_tab"
            >
              <UsersRound className="w-4 h-4" /> Loyalty Guests CRM
            </button>
          </nav>
        </div>

        {/* Exit link block */}
        <div className="p-5 border-t border-slate-800">
          <button 
            onClick={() => setCurrentUserRole('customer')}
            className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-2.5 rounded-xl text-xs tracking-wider transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Return to Customer
          </button>
        </div>
      </aside>

      {/* 2. RIGHT CONTENT COLUMN */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto no-scrollbar" id="admin_content_viewport">
        {/* UPPER STATUS STRIP */}
        <header className="pb-6 border-b border-brand-border mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div>
            <h1 className="font-serif text-3xl font-extrabold text-slate-900 tracking-tight capitalize">
              {activeTab === 'overview' ? 'Executive Operations Command' : `${activeTab} interface`}
            </h1>
            <span className="text-xs text-gray-500 block mt-0.5">Real-time analytical synchronization with Firestore database.</span>
          </div>

          <div className="flex gap-2">
            <span className="bg-emerald-50 text-emerald-700 px-3 py-1 font-mono text-[10px] font-bold rounded-full border border-emerald-300/10 uppercase tracking-widest animate-pulse">
              ● Online Database Sync
            </span>
          </div>
        </header>

        {/* ===================================== TAB 1: OVERVIEW ===================================== */}
        {activeTab === 'overview' && (
          <div className="space-y-8" id="overview_tab_panel">
            {/* KPI Highlighting Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="glass p-5 rounded-3xl border border-brand-border flex items-center gap-4 shadow-[0_10px_20px_rgba(219,2,1,0.01)] hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-brand-primary">
                  <DollarSign className="w-6 h-6 shrink-0" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-gray-400 block tracking-widest font-mono">Gross Revenues</span>
                  <span className="text-2xl font-black font-mono text-gray-900 mt-0.5">₹{totalRevenue}</span>
                </div>
              </div>

              <div className="glass p-5 rounded-3xl border border-brand-border flex items-center gap-4 shadow-[0_10px_20px_rgba(219,2,1,0.01)] hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600">
                  <ClipboardList className="w-6 h-6 shrink-0" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-gray-400 block tracking-widest font-mono">Total Orders Logs</span>
                  <span className="text-2xl font-black font-mono text-gray-900 mt-0.5">{orders.length}</span>
                </div>
              </div>

              <div className="glass p-5 rounded-3xl border border-brand-border flex items-center gap-4 shadow-[0_10px_20px_rgba(219,2,1,0.01)] hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
                  <UsersRound className="w-6 h-6 shrink-0" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-gray-400 block tracking-widest font-mono">Patrons Inducts</span>
                  <span className="text-2xl font-black font-mono text-gray-900 mt-0.5">{customers.length}</span>
                </div>
              </div>

              <div className="glass p-5 rounded-3xl border border-brand-border flex items-center gap-4 shadow-[0_10px_20px_rgba(219,2,1,0.01)] hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
                  <Award className="w-6 h-6 shrink-0" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-gray-400 block tracking-widest font-mono">Live Tables Occupied</span>
                  <span className="text-2xl font-black font-mono text-gray-900 mt-0.5">
                    {tables.filter(t => t.status === 'occupied').length} / 10
                  </span>
                </div>
              </div>
            </div>

            {/* Premium analytical SVG Chart */}
            <div className="glass p-6 rounded-3xl border border-brand-border" id="revenue_summary_chart">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-serif text-lg font-bold text-gray-950">Dynamic Weekly Spikes Index</h3>
                  <span className="text-[10px] text-gray-450 uppercase tracking-wider block mt-0.5">Cumulative transaction volumes</span>
                </div>
                <div className="flex gap-2 text-xs font-mono font-bold text-gray-400">
                  <span className="flex items-center gap-1"><span className="w-3 h-3 bg-brand-primary rounded-full" /> Revenue</span>
                </div>
              </div>

              {/* Responsive vector graph representation */}
              <div className="h-64 flex items-end gap-3.5 pt-4">
                {[
                  { day: "Mon", rev: 12000 },
                  { day: "Tue", rev: 19000 },
                  { day: "Wed", rev: 24000 },
                  { day: "Thu", rev: 18000 },
                  { day: "Fri", rev: 35000 },
                  { day: "Sat", rev: 49000 },
                  { day: "Sun", rev: 42000 }
                ].map((d, index) => {
                  const maxVal = 50000;
                  const ratio = (d.rev / maxVal) * 100;
                  return (
                    <div key={index} className="flex-1 flex flex-col items-center justify-end h-full">
                      <span className="text-[10px] font-mono font-bold text-brand-primary mb-1">₹{Math.round(d.rev/1000)}k</span>
                      <div 
                        style={{ height: `${ratio}%` }} 
                        className="w-full bg-gradient-brand rounded-t-xl hover:opacity-90 hover:scale-[1.01] transition-all relative group shadow-sm flex items-end justify-center pb-2 text-white/50 text-[10px] font-bold"
                      >
                        {/* Tooltip on hovering graph blocks */}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 bg-slate-900 text-white p-2 text-[9px] font-bold rounded-lg opacity-0 group-hover:opacity-100 mb-1 transition-opacity pointer-events-none shrink-0 whitespace-nowrap shadow border border-slate-700">
                          Weekday Total: ₹{d.rev}
                        </div>
                      </div>
                      <span className="text-[10px] uppercase font-bold text-gray-400 font-mono mt-2">{d.day}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick stats on cuisine categories order weights */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="glass p-5 rounded-3xl border border-brand-border">
                <span className="text-xs uppercase font-bold tracking-wider text-rose-500 font-mono block mb-4">Live Table Allocations</span>
                <div className="space-y-3">
                  {tables.map(t => (
                    <div key={t.id} className="flex items-center justify-between p-2 rounded-2xl bg-gray-50 border border-brand-border">
                      <span className="font-bold text-xs text-gray-700">{t.name}</span>
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-semibold uppercase ${
                        t.status === 'available' ? 'bg-emerald-55 bg-emerald-100 text-emerald-800' : 'bg-rose-50 text-brand-primary'
                      }`}>
                        {t.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="glass p-5 rounded-3xl border border-brand-border">
                <span className="text-xs uppercase font-bold tracking-wider text-rose-500 font-mono block mb-4">Operations Metrics breakdown</span>
                <div className="space-y-3 text-xs">
                  <div className="flex justify-between p-3 rounded-2xl bg-gray-50 border border-brand-border">
                    <span className="text-gray-500 font-medium">Pending Kitchen orders:</span>
                    <span className="font-bold font-mono text-gray-800">{orderStats.pending}</span>
                  </div>
                  <div className="flex justify-between p-3 rounded-2xl bg-gray-50 border border-brand-border">
                    <span className="text-gray-500 font-medium">Preparing in Wok:</span>
                    <span className="font-bold font-mono text-gray-800">{orderStats.preparing}</span>
                  </div>
                  <div className="flex justify-between p-3 rounded-2xl bg-gray-50 border border-brand-border">
                    <span className="text-gray-500 font-medium">Archived settled transactions:</span>
                    <span className="font-bold font-mono text-gray-800">{orderStats.paid}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================================== TAB 2: MENU MANAGER CRUD ===================================== */}
        {activeTab === 'menu' && (
          <div className="space-y-10" id="crud_tab_panel">
            {/* 2A. Categories list creator */}
            <div className="glass p-6 rounded-3xl border border-brand-border">
              <h3 className="font-serif text-lg font-bold text-gray-950 mb-3">Food Categories controller</h3>
              <form onSubmit={handleCategorySave} className="flex gap-2 max-w-md">
                <input 
                  type="text" 
                  placeholder="Enter category name (e.g. Traditional Soups)"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  className="flex-1 bg-gray-50 border border-brand-border py-2 px-3 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-primary/10"
                />
                <button 
                  type="submit"
                  className="bg-gray-800 text-white font-bold py-2 px-5 rounded-xl text-xs flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" /> {editingCategory ? "Update" : "Insert"}
                </button>
              </form>

              {/* Horizontal scroll list */}
              <div className="flex gap-2 overflow-x-auto pb-2 mt-4 no-scrollbar">
                {categories.map(c => (
                  <div key={c.id} className="flex items-center gap-2 bg-gradient-to-r from-rose-50 to-white py-1.5 px-3.5 rounded-full border border-rose-100 text-xs shadow-sm">
                    <span className="font-bold text-gray-800">{c.name}</span>
                    <button 
                      onClick={() => { setEditingCategory(c); setCategoryName(c.name); }}
                      className="text-gray-400 hover:text-amber-600 font-bold ml-1"
                      title="Edit Category Name"
                    >
                      ✎
                    </button>
                    <button 
                      onClick={() => deleteCategory(c.id)}
                      className="text-gray-400 hover:text-brand-primary font-bold ml-1.5"
                      title="Delete category"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 2B. Products catalog inventory list */}
            <div className="glass p-6 rounded-3xl border border-brand-border">
              <div className="flex items-center justify-between pb-4 border-b border-brand-border mb-6">
                <div>
                  <h3 className="font-serif text-lg font-bold text-gray-900">Culinary Items catalog</h3>
                  <span className="text-[10px] text-gray-400 block mt-0.5">Manage live pricing, imagery, and description profiles.</span>
                </div>
                <button 
                  onClick={() => { setEditingItem(null); setShowItemForm(true); }}
                  className="bg-gradient-brand text-white font-bold py-2 px-5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer animate-pulse"
                >
                  <Plus className="w-4 h-4" /> Add Culinary Item
                </button>
              </div>

              {/* Items tabular render */}
              <div className="overflow-x-auto" id="admin_products_table">
                <table className="w-full text-left text-xs text-gray-500">
                  <thead className="bg-gray-50 text-gray-700 uppercase text-[9px] tracking-widest border-b border-brand-border">
                    <tr>
                      <th className="py-3.5 px-4 font-mono">Product model</th>
                      <th className="py-3.5 px-4 font-mono">Category</th>
                      <th className="py-3.5 px-4 font-mono text-center">Dietary</th>
                      <th className="py-3.5 px-4 font-mono text-right">Price</th>
                      <th className="py-3.5 px-4 font-mono text-center">Status</th>
                      <th className="py-3.5 px-4 font-mono text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100" id="menu_crud_tbody">
                    {foodItems.map(item => (
                      <tr key={item.id} className="hover:bg-gray-50/50">
                        <td className="py-3.5 px-4 flex items-center gap-2.5">
                          <img 
                            src={item.image} 
                            alt={item.name} 
                            className="w-10 h-10 rounded-lg object-cover border border-brand-border shrink-0" 
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <span className="font-bold text-gray-900 text-sm block">{item.name}</span>
                            <span className="text-[10px] text-gray-400 font-mono mt-0.5 block truncate max-w-[200px]">
                              {item.description}
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 font-mono font-medium text-gray-600">{item.category}</td>
                        
                        <td className="py-3.5 px-4 text-center">
                          <span className={`px-2 py-0.5 rounded-md font-bold text-[9px] uppercase ${
                            item.isVeg ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                          }`}>
                            {item.isVeg ? "Veg" : "Non-Veg"}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-right font-mono font-bold text-gray-900">₹{item.price}</td>

                        <td className="py-3.5 px-4 text-center">
                          <button 
                            onClick={async () => {
                              try {
                                await updateFoodItem(item.id, { isAvailable: !item.isAvailable });
                              } catch(e){}
                            }}
                            className={`px-3 py-1 rounded-xl text-[10px] font-bold ${
                              item.isAvailable ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-brand-primary'
                            }`}
                          >
                            {item.isAvailable ? "Available" : "Sold Out"}
                          </button>
                        </td>

                        <td className="py-3.5 px-4 text-center">
                          <div className="flex justify-center gap-1.5">
                            <button 
                              onClick={() => triggerEditItem(item)}
                              className="p-1.5 hover:bg-amber-100 text-gray-500 hover:text-amber-800 rounded transition-colors"
                              title="Update description"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => deleteFoodItem(item.id)}
                              className="p-1.5 hover:bg-rose-100 text-gray-500 hover:text-brand-primary rounded transition-colors"
                              title="Trash product"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ------------------ Modal form wrapper ------------------ */}
            {showItemForm && (
              <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[1100] flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-brand-border animate-in zoom-in-95 duration-200">
                  <div className="flex justify-between items-center pb-3 border-b border-brand-border mb-4">
                    <h3 className="font-bold text-gray-900 text-base">
                      {editingItem ? `Update ${editingItem.name}` : "Create Culinary Item"}
                    </h3>
                    <button onClick={() => setShowItemForm(false)} className="text-gray-400">✕</button>
                  </div>

                  <form onSubmit={handleFoodItemSave} className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Cuisine Name</label>
                      <input 
                        type="text" 
                        value={itemForm.name}
                        onChange={(e) => setItemForm({...itemForm, name: e.target.value})}
                        placeholder="E.g., Butter Chicken"
                        required
                        className="w-full bg-gray-50 border border-brand-border py-1.5 px-3 rounded-lg text-xs focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Cuisine Category</label>
                        <select 
                          value={itemForm.category}
                          onChange={(e) => setItemForm({...itemForm, category: e.target.value})}
                          className="w-full bg-gray-50 border border-brand-border py-1.5 px-3 rounded-lg text-xs"
                        >
                          {categories.map(c => (
                            <option key={c.id} value={c.name}>{c.name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">ClassificationType</label>
                        <select 
                          value={itemForm.isVeg ? "veg" : "non-veg"}
                          onChange={(e) => setItemForm({...itemForm, isVeg: e.target.value === 'veg'})}
                          className="w-full bg-gray-50 border border-brand-border py-1.5 px-3 rounded-lg text-xs"
                        >
                          <option value="veg">🟢 Veg</option>
                          <option value="non-veg">🔴 Non-Veg</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Pricing (₹)</label>
                        <input 
                          type="number" 
                          value={itemForm.price}
                          step="1"
                          onChange={(e) => setItemForm({...itemForm, price: Number(e.target.value)})}
                          required
                          className="w-full bg-gray-50 border border-brand-border py-1.5 px-3 rounded-lg text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Prep Time (mins)</label>
                        <input 
                          type="number" 
                          value={itemForm.preparationTime}
                          step="1"
                          onChange={(e) => setItemForm({...itemForm, preparationTime: Number(e.target.value)})}
                          required
                          className="w-full bg-gray-50 border border-brand-border py-1.5 px-3 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Photograph URL (Unsplash/Web)</label>
                      <input 
                        type="url" 
                        value={itemForm.image}
                        onChange={(e) => setItemForm({...itemForm, image: e.target.value})}
                        placeholder="E.g., https://images.unsplash.com/..."
                        className="w-full bg-gray-50 border border-brand-border py-1.5 px-3 rounded-lg text-xs focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Gastronomy Description</label>
                      <textarea 
                        value={itemForm.description}
                        onChange={(e) => setItemForm({...itemForm, description: e.target.value})}
                        placeholder="A robust summary detailing taste notes and primary ingredients..."
                        rows={3}
                        required
                        className="w-full bg-gray-50 border border-brand-border py-1.5 px-3 rounded-lg text-xs focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <input 
                        type="checkbox" 
                        id="is_available_chk"
                        checked={itemForm.isAvailable}
                        onChange={(e) => setItemForm({...itemForm, isAvailable: e.target.checked})}
                        className="rounded border-gray-300 text-brand-primary"
                      />
                      <label htmlFor="is_available_chk" className="text-xs text-gray-500 font-medium font-sans">
                        Toggle Available status immediately
                      </label>
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-gradient-brand text-white font-bold py-3 mt-2 rounded-xl text-xs"
                      id="save_menu_item_btn"
                    >
                      Confirm Culinary Record Entry
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===================================== TAB 3: LIVE ORDERS ===================================== */}
        {activeTab === 'orders' && (
          <div className="space-y-6" id="orders_tab_panel">
            <div className="glass p-5 rounded-3xl border border-brand-border" id="orders_monitor_card">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-500 font-mono block mb-4">
                Active service tickets
              </span>

              {orders.length === 0 ? (
                <div className="text-center py-20 text-gray-400 text-xs">
                  🍳 Zero dining tickets registered.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5" id="orders_feed_grid">
                  {orders.map(order => (
                    <div key={order.id} className="bg-white p-5 rounded-2xl border border-brand-border relative">
                      {/* Status header */}
                      <div className="flex justify-between items-start pb-3 border-b border-gray-100">
                        <div>
                          <span className="font-bold text-gray-900 text-sm block">Ticket: {order.id.slice(0, 10)}</span>
                          <span className="text-[10px] text-gray-400 font-mono block mt-0.5">
                            Created: {new Date(order.createdAt).toLocaleTimeString()} • {order.tableName || "Online Takeaway"}
                          </span>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          order.status === 'pending' ? 'bg-amber-50 text-amber-700 animate-pulse' :
                          order.status === 'preparing' ? 'bg-orange-50 text-orange-700 font-bold' :
                          order.status === 'served' ? 'bg-blue-50 text-blue-700' : 'bg-emerald-50 text-emerald-700'
                        }`}>
                          {order.status}
                        </span>
                      </div>

                      {/* Purchased products list */}
                      <div className="py-3 space-y-1.5 text-xs text-gray-600">
                        {order.items.map((i, idx) => (
                          <div key={idx} className="flex justify-between font-medium">
                            <span>{i.name} (QTY {i.quantity})</span>
                            <span className="font-mono text-gray-900 font-bold">₹{i.price * i.quantity}</span>
                          </div>
                        ))}
                      </div>

                      {/* Notes snippet */}
                      {order.notes && (
                        <div className="bg-rose-50/50 p-2.5 rounded-lg text-[10px] text-brand-primary font-medium mt-1 mb-3.5 italic border border-rose-100">
                          {order.notes}
                        </div>
                      )}

                      {/* Status Workflow Action triggers */}
                      <div className="flex items-center justify-between pt-3.5 border-t border-gray-100 mt-2">
                        <span className="font-mono font-bold text-sm text-brand-primary">
                          Total: ₹{order.grandTotal}
                        </span>

                        <div className="flex gap-1.5">
                          {order.status === 'pending' && (
                            <button 
                              onClick={() => updateOrderStatus(order.id, 'preparing')}
                              className="bg-orange-500 hover:bg-orange-650 text-white font-bold py-1.5 px-3 rounded-lg text-[10px]"
                            >
                              ⚙ Cook Cuisine
                            </button>
                          )}
                          {order.status === 'preparing' && (
                            <button 
                              onClick={() => updateOrderStatus(order.id, 'served')}
                              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 px-3 rounded-lg text-[10px]"
                            >
                              ✓ Serve Table
                            </button>
                          )}
                          <button 
                            disabled={order.status === 'paid' || order.status === 'cancelled'}
                            onClick={() => updateOrderStatus(order.id, 'cancelled')}
                            className="bg-gray-100 hover:bg-gray-200 text-gray-500 font-bold py-1.5 px-3 rounded-lg text-[10px]"
                          >
                            ✕ Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ===================================== TAB 4: CRM PATRONS LIST ===================================== */}
        {activeTab === 'crm' && (
          <div className="glass p-5 rounded-3xl border border-brand-border" id="crm_tab_panel">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-500 font-mono block mb-4">
              Registered customer profiles
            </span>

            {customers.length === 0 ? (
              <div className="text-center py-20 text-gray-400 text-xs">
                👥 Zero customers registered in database yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-gray-500">
                  <thead className="bg-gray-50 text-gray-700 uppercase text-[9px] tracking-widest border-b border-brand-border">
                    <tr>
                      <th className="py-3 px-4 font-mono">Diner identity Name</th>
                      <th className="py-3 px-4 font-mono">WhatsApp account</th>
                      <th className="py-3 px-4 font-mono text-center">Visit Count</th>
                      <th className="py-3 px-4 font-mono text-right">Lifetime Spends</th>
                      <th className="py-3 px-4 font-mono">Culinary favorites list</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100" id="crm_tbody">
                    {customers.map(c => (
                      <tr key={c.id} className="hover:bg-gray-50/50">
                        <td className="py-3.5 px-4 font-bold text-gray-900 text-sm uppercase">{c.name}</td>
                        <td className="py-3.5 px-4 font-mono font-bold text-rose-600">{c.whatsappNumber}</td>
                        <td className="py-3.5 px-4 text-center font-mono font-black text-gray-700">{c.visitCount} visits</td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-gray-900">₹{c.lifetimeSpend}</td>
                        <td className="py-3.5 px-4">
                          <div className="flex gap-1 flex-wrap">
                            {c.favouriteItems && c.favouriteItems.slice(0, 3).map((f: string, i: number) => (
                              <span key={i} className="bg-rose-50 text-brand-primary border border-rose-100 text-[10px] py-0.5 px-2 rounded-md">
                                {f}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

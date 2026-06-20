import React, { useState, useMemo } from "react";
import { useRestaurant } from "../context/RestaurantContext";
import { FoodItem, Table, Order } from "../types";
import { 
  Users, Check, Grid, Flame, Database, CreditCard, Receipt, 
  Trash2, Plus, Minus, Search, SearchCode, LogOut, ArrowRight, Printer, RefreshCw, Smartphone
} from "lucide-react";

export const WaiterDashboard: React.FC = () => {
  const {
    tables,
    categories,
    foodItems,
    orders,
    reserveTable,
    releaseTable,
    submitOrder,
    searchCustomerByWhatsapp,
    addNotification,
    setCurrentUserRole
  } = useRestaurant();

  // Selected state
  const [selectedTable, setSelectedTable] = useState<Table | null>(tables[0] || null);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Waiter Order Pad State (Specific to the chosen table)
  // Store active table cart state in dictionary mapping tableId -> order items
  const [tableCarts, setTableCarts] = useState<Record<string, { item: FoodItem; quantity: number; notes: string }[]>>({});
  const [tableDiscounts, setTableDiscounts] = useState<Record<string, number>>({}); // discount in ₹
  const [tableNotes, setTableNotes] = useState<Record<string, string>>({}); // general order notes

  // Popup / Occupy table flow state
  const [showOccupyModal, setShowOccupyModal] = useState<boolean>(false);
  const [occupyForm, setOccupyForm] = useState({ name: "", whatsapp: "", persons: 2, notes: "" });

  // Loyalty customer look-up state
  const [loyaltyPhone, setLoyaltyPhone] = useState<string>("");
  const [searchedCustomer, setSearchedCustomer] = useState<any>(null);

  // Table manual release passcode protection states
  const [showReleaseModal, setShowReleaseModal] = useState<boolean>(false);
  const [releasePasscode, setReleasePasscode] = useState<string>("");
  const [tableToRelease, setTableToRelease] = useState<string | null>(null);

  const handleManualReleaseConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (releasePasscode === "1234") {
      try {
        if (tableToRelease) {
          await releaseTable(tableToRelease);
          addNotification("Table released successfully by Waiter POS code!", "success");
        }
        setShowReleaseModal(false);
        setReleasePasscode("");
        setTableToRelease(null);
      } catch (err) {
        addNotification("Failed to release table.", "error");
      }
    } else {
      addNotification("Invalid passcode! Only authorized Waiters can release standard booked tables.", "error");
    }
  };

  // Checkout overlay state
  const [showCheckoutModal, setShowCheckoutModal] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'upi' | 'card' | 'split'>('cash');
  const [splitDetails, setSplitDetails] = useState<string>("");

  // Print Preview state
  const [showInvoicePreview, setShowInvoicePreview] = useState<boolean>(false);
  const [printedReceipt, setPrintedReceipt] = useState<Order | null>(null);

  // Active table cart resolver
  const activeCart = useMemo(() => {
    if (!selectedTable) return [];
    return tableCarts[selectedTable.id] || [];
  }, [selectedTable, tableCarts]);

  // Pricing calculations
  const subtotal = useMemo(() => {
    return activeCart.reduce((sum, curr) => sum + (curr.item.price * curr.quantity), 0);
  }, [activeCart]);

  const discountVal = useMemo(() => {
    if (!selectedTable) return 0;
    return tableDiscounts[selectedTable.id] || 0;
  }, [selectedTable, tableDiscounts]);

  const gstVal = useMemo(() => {
    return Math.round((subtotal - discountVal) * 0.05); // 5% GST on food service
  }, [subtotal, discountVal]);

  const serviceVal = useMemo(() => {
    return subtotal > 0 ? 50 : 0; // Flat ₹50 Service / Packaging charge
  }, [subtotal]);

  const grandTotal = subtotal - discountVal + gstVal + serviceVal;

  // Filtered foods list
  const filteredItems = useMemo(() => {
    return foodItems.filter(item => {
      const matchesCat = activeCategory === "All" || item.category === activeCategory;
      const matchesQuery = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesQuery && item.isAvailable;
    });
  }, [foodItems, activeCategory, searchQuery]);

  // Cart operations
  const addToTableCart = (item: FoodItem) => {
    if (!selectedTable) {
      addNotification("Please select a dining table first!", "error");
      return;
    }
    setTableCarts(prev => {
      const current = prev[selectedTable.id] || [];
      const exists = current.find(i => i.item.id === item.id);
      let updated;
      if (exists) {
        updated = current.map(i => i.item.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      } else {
        updated = [...current, { item, quantity: 1, notes: "" }];
      }
      return { ...prev, [selectedTable.id]: updated };
    });
  };

  const updateTableCartQty = (itemId: string, qty: number) => {
    if (!selectedTable) return;
    setTableCarts(prev => {
      const current = prev[selectedTable.id] || [];
      if (qty <= 0) {
        return { ...prev, [selectedTable.id]: current.filter(i => i.item.id !== itemId) };
      }
      const updated = current.map(i => i.item.id === itemId ? { ...i, quantity: qty } : i);
      return { ...prev, [selectedTable.id]: updated };
    });
  };

  const deleteFromTableCart = (itemId: string) => {
    if (!selectedTable) return;
    setTableCarts(prev => {
      const current = prev[selectedTable.id] || [];
      return { ...prev, [selectedTable.id]: current.filter(i => i.item.id !== itemId) };
    });
  };

  const updateItemNotes = (itemId: string, notes: string) => {
    if (!selectedTable) return;
    setTableCarts(prev => {
      const current = prev[selectedTable.id] || [];
      const updated = current.map(i => i.item.id === itemId ? { ...i, notes } : i);
      return { ...prev, [selectedTable.id]: updated };
    });
  };

  // Submit order to kitchen (Pending Status)
  const handleKitchenDispatch = async () => {
    if (!selectedTable) return;
    if (activeCart.length === 0) {
      addNotification("Order list cannot be empty!", "error");
      return;
    }

    try {
      await submitOrder({
        tableId: selectedTable.id,
        tableName: selectedTable.name,
        customerName: selectedTable.customerName || "Walk-In Diner",
        whatsappNumber: selectedTable.whatsappNumber,
        items: activeCart.map(i => ({
          id: i.item.id,
          name: i.item.name,
          price: i.item.price,
          quantity: i.quantity,
          notes: i.notes
        })),
        subtotal,
        discount: discountVal,
        gst: gstVal,
        serviceCharge: serviceVal,
        grandTotal,
        status: 'pending',
        notes: tableNotes[selectedTable.id] || ""
      });
      addNotification("Sent in-built kitchen receipt! Status: PREPARING", "success");
    } catch (e) {
      addNotification("Encountered write block.", "error");
    }
  };

  // Loyalty Program Fast Query
  const triggerLoyaltyLookup = () => {
    const cust = searchCustomerByWhatsapp(loyaltyPhone);
    if (cust) {
      setSearchedCustomer(cust);
      addNotification("Loyalty customer card resolved!", "success");
      // Set name and phone to active forms automatically
      if (showOccupyModal) {
        setOccupyForm(prev => ({ ...prev, name: cust.name, whatsapp: cust.whatsappNumber }));
      }
    } else {
      setSearchedCustomer(null);
      addNotification("No customer matches that contact.", "warning");
    }
  };

  // Occupy Table
  const handleOccupySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTable) return;
    await reserveTable(selectedTable.id, {
      customerName: occupyForm.name || "Default Customer",
      whatsappNumber: occupyForm.whatsapp || "",
      persons: occupyForm.persons,
      notes: occupyForm.notes
    });
    setShowOccupyModal(false);
    setOccupyForm({ name: "", whatsapp: "", persons: 2, notes: "" });
    setSearchedCustomer(null);
  };

  // Checkout Payment Processing and Table Release
  const handleCheckoutPayment = async () => {
    if (!selectedTable) return;
    if (activeCart.length === 0) {
      addNotification("Order pad is empty, nothing to checkout!", "error");
      return;
    }

    try {
      // Process order
      const finalPaidOrder = await submitOrder({
        tableId: selectedTable.id,
        tableName: selectedTable.name,
        customerName: selectedTable.customerName || "Diner",
        whatsappNumber: selectedTable.whatsappNumber || "9548385912",
        items: activeCart.map(i => ({ id: i.item.id, name: i.item.name, price: i.item.price, quantity: i.quantity, notes: i.notes })),
        subtotal,
        discount: discountVal,
        gst: gstVal,
        serviceCharge: serviceVal,
        grandTotal,
        status: 'paid',
        paymentMethod,
        splitDetails: paymentMethod === 'split' ? splitDetails : ""
      });

      // Clear table carts and metadata values
      setTableCarts(prev => {
        const c = { ...prev };
        delete c[selectedTable.id];
        return c;
      });
      setTableDiscounts(prev => {
        const d = { ...prev };
        delete d[selectedTable.id];
        return d;
      });

      // Clear local states
      await releaseTable(selectedTable.id);
      setShowCheckoutModal(false);
      setPrintedReceipt(finalPaidOrder);
      setShowInvoicePreview(true);
      
      addNotification(`Table ${selectedTable.name} settled for ₹${grandTotal}.`, "success");

      // Auto Send WhatsApp Invoice URL Trigger
      if (selectedTable.whatsappNumber) {
        const textMessage = `*JJ RESTAURANT BILL INVOICE*\n\n*Invoice No:* ${finalPaidOrder.id}\n*Table:* ${selectedTable.name}\n*Subtotal:* ₹${subtotal}\n*Grand Total:* ₹${grandTotal}\n_Settled via ${paymentMethod.toUpperCase()}_\n\nThank you for choosing JJ Royalty dining luxury!`;
        const href = `https://api.whatsapp.com/send?phone=${encodeURIComponent(selectedTable.whatsappNumber)}&text=${encodeURIComponent(textMessage)}`;
        window.open(href, '_blank');
      }
    } catch (e) {
      addNotification("Failed to checkout", "error");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans" id="waiter_pos_space">
      {/* Upper POS Header Panel */}
      <header className="bg-gradient-brand text-white px-6 py-4 flex items-center justify-between shadow-lg shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center font-bold">POS</div>
          <span className="font-serif font-black text-xl tracking-tight">JJ ROYAL TABLET INTERFACE</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-white/10 px-4 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5" /> WAITER CONSOLE ACTIVE
          </div>
          <button 
            onClick={() => setCurrentUserRole('customer')}
            className="flex items-center gap-1 bg-rose-700/50 hover:bg-rose-800 text-xs font-semibold px-4 py-2 rounded-xl border border-rose-500/20 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Exit Terminal
          </button>
        </div>
      </header>

      {/* Main Grid View split */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT COLUMN: Tables Occupancy Grid (25% width) */}
        <aside className="w-80 bg-white border-r border-brand-border p-4 flex flex-col justify-between shrink-0 overflow-y-auto">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs uppercase font-bold tracking-widest text-emerald-600 block">Tables Status</span>
              <span className="bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded text-[10px]">&lt;10 Zones&gt;</span>
            </div>

            <div className="grid grid-cols-2 gap-3" id="pos_table_grid">
              {tables.map(table => {
                const isActive = selectedTable?.id === table.id;
                return (
                  <button
                    key={table.id}
                    onClick={() => setSelectedTable(table)}
                    className={`p-4 rounded-2xl border text-left flex flex-col justify-between h-28 transition-all ${
                      isActive 
                        ? 'bg-rose-50/50 border-brand-primary shadow-sm scale-[1.01]' 
                        : 'border-brand-border hover:bg-gray-50 bg-white'
                    }`}
                  >
                    <span className="text-xs font-bold text-gray-500 font-mono text-gradient">{table.name}</span>
                    
                    <div className="mt-2">
                      <span className={`inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                        table.status === 'available'
                          ? 'bg-emerald-50 text-emerald-600 border border-emerald-400/10'
                          : table.status === 'occupied'
                          ? 'bg-rose-50 text-brand-primary border border-rose-400/10'
                          : 'bg-amber-50 text-amber-600 border border-amber-400/10'
                      }`}>
                        {table.status}
                      </span>
                    </div>

                    {table.status === 'occupied' && (
                      <span className="text-[10px] font-mono font-bold text-brand-primary block mt-1 truncate">
                        ₹{table.currentBill || 0} Card
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Table Actions Panel */}
          {selectedTable && (
            <div className="border-t border-brand-border pt-4 mt-6 space-y-2">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Selector</span>
              <div className="bg-gray-50 p-3 rounded-2xl border border-brand-border">
                <span className="font-bold text-gray-900 text-sm block">{selectedTable.name}</span>
                <span className="text-gray-500 text-xs block truncate mt-0.5">
                  Guest: {selectedTable.customerName || "No active guest"}
                </span>
                {selectedTable.status === 'available' ? (
                  <button 
                    onClick={() => {
                      setOccupyForm({ name: "", whatsapp: "", persons: 2, notes: "" });
                      setShowOccupyModal(true);
                    }}
                    className="w-full bg-gradient-brand text-white font-bold py-2 rounded-xl text-xs mt-3.5 hover:shadow transition-all"
                  >
                    🚀 Setup Guest / Occupy
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-2 mt-3.5">
                    <button 
                      onClick={() => {
                        setTableToRelease(selectedTable.id);
                        setReleasePasscode("");
                        setShowReleaseModal(true);
                      }}
                      className="bg-gray-100 hover:bg-gray-200 text-gray-600 p-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                      Release
                    </button>
                    <button 
                      onClick={() => setShowCheckoutModal(true)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white p-2.5 rounded-xl text-xs font-bold transition-all"
                    >
                      Checkout ₹
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </aside>

        {/* MIDDLE COLUMN: Menu catalog and items grid (50% width) */}
        <section className="flex-1 bg-white border-r border-brand-border p-5 flex flex-col overflow-hidden">
          {/* Menu query search bar */}
          <div className="flex gap-3 mb-4 items-center">
            <div className="flex-1 relative">
              <input 
                type="text" 
                placeholder="Lookup culinary menu item fast..."
                value={searchQuery}
                aria-label="Search menu"
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-50 border border-brand-border pl-10 pr-4 py-2.5 rounded-xl text-xs focus:outline-none"
              />
              <span className="absolute left-3.5 top-3.5">🔍</span>
            </div>

            {/* Local fast categories listing */}
            <div className="flex gap-1 overflow-x-auto no-scrollbar max-w-lg shrink-0">
              <button 
                onClick={() => setActiveCategory("All")}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeCategory === "All" ? 'bg-gradient-brand text-white' : 'bg-gray-100 text-gray-650 hover:bg-gray-200'}`}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.name)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all ${activeCategory === cat.name ? 'bg-gradient-brand text-white' : 'bg-gray-100 text-gray-650 hover:bg-gray-200'}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Menu Items Grid scroll */}
          <div className="flex-1 overflow-y-auto pr-1 no-scrollbar grid grid-cols-2 xl:grid-cols-3 gap-4" id="waiter_menu_grid">
            {filteredItems.map(item => (
              <div 
                key={item.id} 
                onClick={() => addToTableCart(item)}
                className="border border-brand-border bg-white rounded-2xl p-3 flex flex-col justify-between h-36 cursor-pointer hover:border-brand-primary/40 hover:shadow-sm transition-all relative group"
              >
                {/* Veg icon */}
                <span className={`absolute top-2.5 right-2.5 w-3.5 h-3.5 rounded-full ${item.isVeg ? 'bg-emerald-500' : 'bg-rose-500'} border-2 border-white`} />
                
                <div className="pr-4">
                  <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-widest">{item.category}</span>
                  <span className="font-bold text-gray-900 text-xs block leading-tight mt-1 group-hover:text-brand-primary transition-colors">{item.name}</span>
                </div>

                <div className="flex items-center justify-between mt-auto">
                  <span className="font-mono text-sm font-bold text-brand-primary">₹{item.price}</span>
                  <span className="text-[10px] text-gray-450 font-mono">{item.preparationTime} mins</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* RIGHT COLUMN: Active Bill Order Pad (25% width) */}
        <aside className="w-96 bg-gray-50 p-4 flex flex-col justify-between shrink-0 overflow-y-auto">
          <div>
            <div className="pb-3 border-b border-brand-border mb-3 flex justify-between items-center">
              <span className="text-xs uppercase font-bold text-gray-500 tracking-wider">Kitchen Order Pad</span>
              <span className="text-xs font-mono font-bold text-brand-primary uppercase">
                {selectedTable ? selectedTable.name : "Select Table"}
              </span>
            </div>

            {/* Active cart items */}
            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1 no-scrollbar" id="pad_items_list">
              {activeCart.length === 0 ? (
                <div className="text-center py-20 text-gray-400 text-xs">
                  🥣 Tap menu items to load them into this billpad.
                </div>
              ) : (
                activeCart.map(({ item, quantity, notes }) => (
                  <div key={item.id} className="bg-white p-3 rounded-xl border border-brand-border">
                    <div className="flex justify-between items-start gap-1">
                      <div>
                        <span className="font-bold text-gray-900 text-xs block">{item.name}</span>
                        <span className="text-[10px] text-gray-400 font-mono">₹{item.price} × {quantity}</span>
                      </div>
                      <span className="font-mono font-bold text-xs text-brand-primary">₹{item.price * quantity}</span>
                    </div>

                    {/* Qty edit + short notes */}
                    <div className="flex items-center gap-1.5 mt-2.5">
                      <button 
                        onClick={() => updateTableCartQty(item.id, quantity - 1)}
                        className="bg-gray-150 text-gray-600 hover:bg-gray-200 w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold"
                      >
                        -
                      </button>
                      <span className="text-xs font-mono font-bold px-1">{quantity}</span>
                      <button 
                        onClick={() => updateTableCartQty(item.id, quantity + 1)}
                        className="bg-gray-150 text-gray-600 hover:bg-gray-200 w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold"
                      >
                        +
                      </button>

                      <input 
                        type="text" 
                        placeholder="Add spec (extra butter...)" 
                        value={notes}
                        aria-label="Item specification"
                        onChange={(e) => updateItemNotes(item.id, e.target.value)}
                        className="flex-1 bg-gray-50 border border-brand-border py-1 px-2 rounded-lg text-[10px] text-gray-700 ml-2 focus:outline-none"
                      />

                      <button 
                        onClick={() => deleteFromTableCart(item.id)}
                        className="text-gray-300 hover:text-rose-500. ml-1"
                        title="Delete record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Custom Manual Discounts */}
            {selectedTable && activeCart.length > 0 && (
              <div className="mt-4 pt-3 border-t border-dashed border-gray-200">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase font-bold text-gray-400">Apply Cash Discount (₹):</span>
                  <input 
                    type="number" 
                    value={discountVal} 
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setTableDiscounts(prev => ({ ...prev, [selectedTable.id]: v }));
                    }}
                    min="0"
                    placeholder="E.g. 50"
                    className="w-20 bg-white border border-brand-border rounded-lg text-xs py-1 px-2 text-center"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Pricing Ledger & Dispatch triggers */}
          {selectedTable && activeCart.length > 0 && (
            <div className="border-t border-dashed border-gray-200 pt-3 mt-4 space-y-2">
              <div className="text-xs space-y-1.5 text-gray-500 font-medium">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-mono text-gray-800">₹{subtotal}</span>
                </div>
                {discountVal > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount:</span>
                    <span className="font-mono">-₹{discountVal}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>GST Tax (5%):</span>
                  <span className="font-mono text-gray-800">₹{gstVal}</span>
                </div>
                <div className="flex justify-between">
                  <span>POS Flat Service Charge:</span>
                  <span className="font-mono text-gray-800">₹{serviceVal}</span>
                </div>
                <div className="flex justify-between text-brand-primary text-sm font-bold border-t border-brand-border pt-1.5">
                  <span>Total Bill:</span>
                  <span className="font-mono text-lg">₹{grandTotal}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button 
                  onClick={handleKitchenDispatch}
                  className="bg-gray-800 hover:bg-gray-900 text-white font-bold py-3 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Flame className="w-3.5 h-3.5" /> Order to Kitchen
                </button>
                <button 
                  onClick={() => setShowCheckoutModal(true)}
                  className="bg-gradient-brand text-white font-bold py-3 px-4 rounded-xl text-xs hover:shadow transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  id="checkout_bill_btn"
                >
                  <CreditCard className="w-3.5 h-3.5" /> Pay & Release Table
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* -------------------- Table Occupancy Setting Modal -------------------- */}
      {showOccupyModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[1000] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200 border border-brand-border">
            <div className="flex justify-between items-center pb-3 border-b border-brand-border mb-4">
              <h3 className="font-bold text-gray-900 text-base">Occupy {selectedTable?.name}</h3>
              <button onClick={() => setShowOccupyModal(false)} className="text-gray-400">✕</button>
            </div>

            {/* Quick Loyalty Lookup Row */}
            <div className="mb-4 bg-rose-50/50 p-3 rounded-2xl border border-rose-100">
              <span className="text-[10px] uppercase font-bold text-brand-primary block mb-1">Loyalty Quick Lookup</span>
              <div className="flex gap-1.5">
                <input 
                  type="text" 
                  placeholder="WhatsApp phone number" 
                  value={loyaltyPhone}
                  onChange={(e) => setLoyaltyPhone(e.target.value)}
                  className="flex-1 bg-white border border-brand-border px-3 py-1.5 rounded-xl text-xs text-gray-900"
                />
                <button 
                  type="button"
                  onClick={triggerLoyaltyLookup}
                  className="bg-gray-800 text-white text-xs px-3.5 py-1.5 rounded-xl font-bold"
                >
                  Find
                </button>
              </div>

              {searchedCustomer && (
                <div className="mt-2 text-xs bg-white p-2.5 rounded-lg border border-brand-border text-gray-600">
                  <span className="block font-bold text-gray-900">Patron: {searchedCustomer.name}</span>
                  <div className="grid grid-cols-2 gap-1 mt-1 text-[10px]">
                    <span>Visits: {searchedCustomer.visitCount} times</span>
                    <span>Total Spends: ₹{searchedCustomer.lifetimeSpend}</span>
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleOccupySubmit} className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Customer Guest Name</label>
                <input 
                  type="text" 
                  value={occupyForm.name}
                  onChange={(e) => setOccupyForm({...occupyForm, name: e.target.value})}
                  placeholder="E.g., Sanjay Kumar"
                  className="w-full bg-gray-50 border border-brand-border py-1.5 px-3 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">WhatsApp Number</label>
                <input 
                  type="tel" 
                  value={occupyForm.whatsapp}
                  onChange={(e) => setOccupyForm({...occupyForm, whatsapp: e.target.value})}
                  placeholder="E.g., 9548385912"
                  className="w-full bg-gray-50 border border-brand-border py-1.5 px-3 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Persons Count</label>
                <input 
                  type="number" 
                  value={occupyForm.persons}
                  onChange={(e) => setOccupyForm({...occupyForm, persons: Number(e.target.value)})}
                  min="1"
                  className="w-full bg-gray-50 border border-brand-border py-1.5 px-3 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Special Waiter Notes</label>
                <textarea 
                  value={occupyForm.notes}
                  onChange={(e) => setOccupyForm({...occupyForm, notes: e.target.value})}
                  placeholder="Chef instruction notes"
                  rows={2}
                  className="w-full bg-gray-50 border border-brand-border py-1.5 px-3 rounded-lg text-xs"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-gradient-brand text-white font-bold py-2.5 rounded-xl text-xs mt-3.5"
                id="save_occupy_confirm"
              >
                Launch Table Occupancy
              </button>
            </form>
          </div>
        </div>
      )}

      {/* -------------------- Settling Checkout Modal -------------------- */}
      {showCheckoutModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[1000] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-brand-border animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center pb-3 border-b border-brand-border mb-4">
              <h3 className="font-bold text-gray-900 text-base">Select Settlement Method</h3>
              <button onClick={() => setShowCheckoutModal(false)} className="text-gray-400">✕</button>
            </div>

            <div className="space-y-4">
              <div className="bg-rose-50 text-brand-primary p-3 rounded-2xl flex justify-between items-center font-bold">
                <span className="text-xs">Payable Amount:</span>
                <span className="font-mono text-lg">₹{grandTotal}</span>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Method</span>
                {[
                  { value: 'cash', label: '💵 Pure Cash Ledger' },
                  { value: 'upi', label: '📱 UPI QR Transfer' },
                  { value: 'card', label: '💳 Credit / Debit Card' },
                  { value: 'split', label: '🔀 Split Payment Mode' }
                ].map(m => (
                  <button 
                    key={m.value}
                    onClick={() => setPaymentMethod(m.value as any)}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold text-left transition-all ${
                      paymentMethod === m.value 
                        ? 'bg-gradient-brand text-white' 
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {paymentMethod === 'split' && (
                <div>
                  <label className="block text-[10px] font-bold text-gray-450 uppercase mb-1">Split Details (e.g. ₹200 Card, rest Cash)</label>
                  <input 
                    type="text" 
                    value={splitDetails}
                    onChange={(e) => setSplitDetails(e.target.value)}
                    placeholder="₹200 Cash / Rest UPI"
                    className="w-full bg-gray-50 border border-brand-border rounded-lg text-xs py-1.5 px-3 focus:outline-none"
                  />
                </div>
              )}

              <button 
                onClick={handleCheckoutPayment}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-xs mt-4"
                id="settle_bill_finish"
              >
                Settle & Print Thermal Invoice
              </button>
            </div>
          </div>
        </div>
      )}

      {/* -------------------- Elegant Invoice Print Preview -------------------- */}
      {showInvoicePreview && printedReceipt && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[1100] flex items-center justify-center p-4">
          <div className="bg-white max-w-sm w-full p-6 shadow-2xl rounded-3xl border border-brand-border animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-brand-border mb-4">
              <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-600 flex items-center gap-1">
                <Check className="w-4 h-4" /> settled invoice
              </span>
              <button onClick={() => setShowInvoicePreview(false)} className="text-gray-400 font-bold hover:text-gray-600">✕</button>
            </div>

            {/* Thermal Style Print Layout container */}
            <div className="bg-neutral-50 p-4 border border-dashed border-gray-300 rounded-2xl text-[11px] text-gray-600 font-mono" id="receipt_print_area">
              <div className="text-center mb-4">
                <span className="font-extrabold text-sm block tracking-tighter text-gray-900">JJ ROYAL RESTAURANT</span>
                <span className="block italic text-[10px]">Royal Palace Enclave, Jubilee Hills</span>
                <span className="block text-[9px] mt-0.5">WhatsApp Invoice: 954838591214</span>
              </div>

              <div className="space-y-1 mb-3 pb-3 border-b border-dashed border-gray-200">
                <div className="flex justify-between">
                  <span>Bill No:</span>
                  <span className="text-gray-900 font-bold">{printedReceipt.id}</span>
                </div>
                <div className="flex justify-between">
                  <span>Diner:</span>
                  <span className="text-gray-900">{printedReceipt.customerName || "Patron guest"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Date/Time:</span>
                  <span className="text-gray-900">{new Date(printedReceipt.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Items listing */}
              <div className="space-y-1.5 pb-3 border-b border-dashed border-gray-200">
                {printedReceipt.items.map((i, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>{i.name} (QTY {i.quantity})</span>
                    <span className="text-gray-900 font-bold">₹{i.price * i.quantity}</span>
                  </div>
                ))}
              </div>

              {/* Cost ledger list */}
              <div className="space-y-1 pt-3">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>₹{printedReceipt.subtotal}</span>
                </div>
                {printedReceipt.discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount:</span>
                    <span>-₹{printedReceipt.discount}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>GST Tax:</span>
                  <span>₹{printedReceipt.gst}</span>
                </div>
                <div className="flex justify-between">
                  <span>Service packing charge:</span>
                  <span>₹{printedReceipt.serviceCharge}</span>
                </div>
                <div className="flex justify-between text-gray-900 font-extrabold text-xs pt-1 border-t border-dashed border-gray-300">
                  <span>GRAND TOTAL:</span>
                  <span>₹{printedReceipt.grandTotal}</span>
                </div>
              </div>

              <div className="text-center text-[9px] text-gray-400 mt-4 leading-normal">
                Thank you for your royalty patronage!<br />
                We look forward to serving you again.
              </div>
            </div>

            <button 
              onClick={() => {
                window.print();
                addNotification("Sent checkout signal to system network printer", "success");
              }}
              className="w-full bg-gray-800 hover:bg-gray-900 text-white font-bold py-2.5 rounded-xl text-xs mt-4 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Trigger System Print Block
            </button>
          </div>
        </div>
      )}

      {/* Manual Table Release Passcode Verification Modal */}
      {showReleaseModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-[99999] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-brand-border animate-in zoom-in-95 duration-200 text-gray-800">
            <div className="text-center mb-5">
              <div className="w-12 h-12 bg-rose-50 rounded-2xl mx-auto flex items-center justify-center text-brand-primary mb-3 shadow-md">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-gray-900 tracking-tight">
                Waiter Verification Required
              </h3>
              <p className="text-gray-500 text-xs mt-1">
                Enter your 4-digit passcode to release <strong>{tables.find(t => t.id === tableToRelease)?.name || "Table"}</strong>.
              </p>
            </div>

            <form onSubmit={handleManualReleaseConfirm} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 font-mono text-center">
                  Pin Entry
                </label>
                <input 
                  type="password" 
                  value={releasePasscode}
                  onChange={(e) => setReleasePasscode(e.target.value)}
                  placeholder="••••"
                  maxLength={4}
                  required
                  autoFocus
                  className="w-full bg-gray-50 border border-brand-border py-3 px-4 rounded-xl text-center text-xl font-bold tracking-widest text-gray-800 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 animate-pulse"
                />
              </div>

              {/* Digital PIN Pad interface for touch friendliness */}
              <div className="grid grid-cols-3 gap-2 max-w-[240px] mx-auto py-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      if (releasePasscode.length < 4) {
                        setReleasePasscode(prev => prev + num);
                      }
                    }}
                    className="w-12 h-12 rounded-full border border-gray-150 hover:bg-rose-50 active:scale-95 flex items-center justify-center font-bold text-gray-700 text-sm transition-all mx-auto cursor-pointer"
                  >
                    {num}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setReleasePasscode("")}
                  className="w-12 h-12 rounded-full border border-gray-150 hover:bg-gray-150 flex items-center justify-center font-bold text-red-650 text-xs transition-all mx-auto cursor-pointer"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (releasePasscode.length < 4) {
                      setReleasePasscode(prev => prev + "0");
                    }
                  }}
                  className="w-12 h-12 rounded-full border border-gray-150 hover:bg-rose-50 active:scale-95 flex items-center justify-center font-bold text-gray-700 text-sm transition-all mx-auto cursor-pointer"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={() => setReleasePasscode(prev => prev.slice(0, -1))}
                  className="w-12 h-12 rounded-full border border-gray-150 hover:bg-gray-150 flex items-center justify-center font-bold text-gray-600 text-[10px] transition-all mx-auto cursor-pointer"
                >
                  Back
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button 
                  type="button"
                  onClick={() => {
                    setShowReleaseModal(false);
                    setReleasePasscode("");
                    setTableToRelease(null);
                  }}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-600 font-semibold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Dismiss
                </button>
                <button 
                  type="submit"
                  className="bg-gradient-brand text-white font-bold py-2.5 rounded-xl text-xs shadow-md cursor-pointer"
                >
                  Authorize PIN
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

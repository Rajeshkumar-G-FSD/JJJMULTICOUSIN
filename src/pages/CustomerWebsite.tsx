import React, { useState, useMemo } from "react";
import { useRestaurant } from "../context/RestaurantContext";
import { FoodCard } from "../components/FoodCard";
import { 
  Utensils, Calendar, Phone, MapPin, Star, Sparkles, ChefHat, 
  Clock, Check, Heart, HelpCircle, FileText, Lock, Globe, Moon, Sun, ShoppingBag, Trash2, Send
} from "lucide-react";

export const CustomerWebsite: React.FC = () => {
  const {
    categories,
    foodItems,
    tables,
    cart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    reserveTable,
    releaseTable,
    language,
    setLanguage,
    darkMode,
    setDarkMode,
    submitOrder,
    couponCode,
    setCouponCode,
    addNotification
  } = useRestaurant();

  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [vegOnly, setVegOnly] = useState<boolean>(false);

  // Seated Table active state tracking
  const [bookedTableId, setBookedTableId] = useState<string | null>(() => {
    return localStorage.getItem('booked_table_id') || null;
  });
  const [bookedCustomerName, setBookedCustomerName] = useState<string | null>(() => {
    return localStorage.getItem('booked_customer_name') || null;
  });
  const [showCustomerReleaseModal, setShowCustomerReleaseModal] = useState<boolean>(false);
  const [releaseModalCode, setReleaseModalCode] = useState<string>("");

  // Clean local state if the table status is set to available on Firestore
  React.useEffect(() => {
    if (bookedTableId) {
      const activeT = tables.find(t => t.id === bookedTableId);
      if (!activeT || activeT.status === 'available') {
        localStorage.removeItem('booked_table_id');
        localStorage.removeItem('booked_customer_name');
        setBookedTableId(null);
        setBookedCustomerName(null);
      }
    }
  }, [tables, bookedTableId]);

  const handleCustomerReleaseConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (releaseModalCode === "1234") {
      try {
        if (bookedTableId) {
          await releaseTable(bookedTableId);
        }
        localStorage.removeItem('booked_table_id');
        localStorage.removeItem('booked_customer_name');
        setBookedTableId(null);
        setBookedCustomerName(null);
        setShowCustomerReleaseModal(false);
        setReleaseModalCode("");
        addNotification("Table released successfully by Waiter POS Authority!", "success");
      } catch (err) {
        addNotification("Failed to release table.", "error");
      }
    } else {
      addNotification("Invalid Waiter Passcode! Table release denied.", "error");
    }
  };
  const [nonVegOnly, setNonVegOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Reservation Form State
  const [showReserveModal, setShowReserveModal] = useState<boolean>(false);
  const [resName, setResName] = useState<string>("");
  const [resWhatsapp, setResWhatsapp] = useState<string>("");
  const [resPersons, setResPersons] = useState<number>(2);
  const [resTableId, setResTableId] = useState<string>("table_1");
  const [resNotes, setResNotes] = useState<string>("");

  // Cart/Checkout Drawer State
  const [showCart, setShowCart] = useState<boolean>(false);
  const [custName, setCustName] = useState<string>("");
  const [custWhatsapp, setCustWhatsapp] = useState<string>("");
  const [custInstructions, setCustInstructions] = useState<string>("");

  // Translation Dictionaries (Multi-Language: EN, ES, HI)
  const dict = {
    en: {
      tagline: "Symphony of Spices, Royal Flavors",
      navHome: "Home",
      navMenu: "Menu",
      navAbout: "About Us",
      navReviews: "Reviews",
      navFaq: "FAQ",
      btnReserve: "Reserve Table",
      btnOrder: "Order Direct",
      subHead: "Indulge in a world-class culinary journey curated by master tandoor and curry artisans.",
      todaySpecial: "Today's Specials",
      popular: "Crowd Favorites",
      allCaps: "Explore our rich menu categories carefully spiced for physical wellness",
      whyUs: "Why Connoisseurs Choose JJ's",
      contactUs: "Reservations & Support",
      address: "12, Royal Palace Enclave, Jubilee Hills, Hyderabad, India"
    },
    es: {
      tagline: "Sinfonía de Especias, Sabores Reales",
      navHome: "Inicio",
      navMenu: "Menú",
      navAbout: "Nosotros",
      navReviews: "Reseñas",
      navFaq: "FAQ",
      btnReserve: "Reservar Mesa",
      btnOrder: "Pedir Directo",
      subHead: "Disfrute de un viaje culinario de clase mundial curado por maestros artesanos del tandoor y curry.",
      todaySpecial: "Especiales de Hoy",
      popular: "Favoritos de la Gente",
      allCaps: "Explore nuestras ricas categorías de platos condimentados para el bienestar",
      whyUs: "Por Qué JJ es Elegido",
      contactUs: "Reservas y Soporte",
      address: "12, Enclave Palacio Real, Jubilee Hills, Hyderabad, India"
    },
    hi: {
      tagline: "मसालों की सिम्फनी, शाही स्वाद",
      navHome: "मुख्य पृष्ठ",
      navMenu: "व्यंजन सूची",
      navAbout: "हमारे बारे में",
      navReviews: "समीक्षाएं",
      navFaq: "सवाल-जवाब",
      btnReserve: "टेबल बुक करें",
      btnOrder: "ऑर्डर करें",
      subHead: "तंदूर और करी के उस्ताद कारीगरों द्वारा तैयार की गई विश्व स्तरीय पाक यात्रा का आनंद लें।",
      todaySpecial: "आज के विशेष व्यंजन",
      popular: "लोकप्रिय व्यंजन",
      allCaps: "हमारे समृद्ध मेनू का अन्वेषण करें जो स्वास्थ्य और कल्याण के लिए अनुकूलित है",
      whyUs: "क्यों लोग जेजे को चुनते हैं?",
      contactUs: "बुकिंग और सहायता",
      address: "१२, रॉयल पैलेस एन्क्लेव, जुबली हिल्स, हैदराबाद, भारत"
    }
  }[language];

  // Filters calculation
  const filteredItems = useMemo(() => {
    return foodItems.filter((item) => {
      const matchesCat = activeCategory === "All" || item.category === activeCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            item.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesVeg = !vegOnly || item.isVeg === true;
      const matchesNonVeg = !nonVegOnly || item.isVeg === false;
      return matchesCat && matchesSearch && matchesVeg && matchesNonVeg;
    });
  }, [foodItems, activeCategory, searchQuery, vegOnly, nonVegOnly]);

  // Special Items
  const specialItems = useMemo(() => {
    return foodItems.filter(item => item.isSpecial || item.rating && item.rating >= 4.9).slice(0, 3);
  }, [foodItems]);

  // Cart prices calculations
  const subtotal = useMemo(() => {
    return cart.reduce((acc, curr) => acc + (curr.item.price * curr.quantity), 0);
  }, [cart]);

  const discount = useMemo(() => {
    if (couponCode.toUpperCase() === "JJROYAL10") {
      return Math.round(subtotal * 0.10);
    }
    return 0;
  }, [subtotal, couponCode]);

  const gst = useMemo(() => {
    return Math.round((subtotal - discount) * 0.05); // 5% GST
  }, [subtotal, discount]);

  const serviceCharge = useMemo(() => {
    return subtotal > 0 ? 40 : 0; // Flat 40 Rs service / packaging charge
  }, [subtotal]);

  const grandTotal = subtotal - discount + gst + serviceCharge;

  // Handle reserve submit
  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resName || !resWhatsapp) {
      addNotification("Please key in your correct contact details", "error");
      return;
    }
    try {
      await reserveTable(resTableId, {
        customerName: resName,
        whatsappNumber: resWhatsapp,
        persons: Number(resPersons),
        notes: resNotes
      });
      localStorage.setItem('booked_table_id', resTableId);
      localStorage.setItem('booked_customer_name', resName);
      setBookedTableId(resTableId);
      setBookedCustomerName(resName);
      setCustName(resName);
      setCustWhatsapp(resWhatsapp);
      setShowReserveModal(false);
      setResName("");
      setResWhatsapp("");
      setResNotes("");
      addNotification(`Table booked successfully! Table ID is assigned.`, 'success');
    } catch (e) {
      addNotification("Table is currently unavailable.", "error");
    }
  };

  // Handle direct customer order submission
  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName || !custWhatsapp) {
      addNotification("Contact credentials required", "error");
      return;
    }
    if (cart.length === 0) {
      addNotification("Diner, your cart is empty!", "error");
      return;
    }

    try {
      const savedOrder = await submitOrder({
        tableId: bookedTableId || undefined,
        tableName: tables.find(t => t.id === bookedTableId)?.name || undefined,
        customerName: custName,
        whatsappNumber: custWhatsapp,
        items: cart.map(i => ({
          id: i.item.id,
          name: i.item.name,
          price: i.item.price,
          quantity: i.quantity,
          notes: i.notes
        })),
        subtotal,
        discount,
        gst,
        serviceCharge,
        grandTotal,
        status: 'pending',
        notes: custInstructions
      });

      // Clear layout
      clearCart();
      setShowCart(false);
      
      // Sweet alert toast fallback
      addNotification("Order registered in system kitchen! Preparing delicacies.", "success");
      
      // Share directly to WhatsApp Link
      const textMessage = `*JJ RESTAURANT ORDER PLACED!*\n\n*Order ID:* ${savedOrder.id}\n*Customer:* ${custName}\n*Total bill:* ₹${grandTotal}\nWe are preparing your hot delicacies soon!`;
      const href = `https://api.whatsapp.com/send?phone=${encodeURIComponent(custWhatsapp)}&text=${encodeURIComponent(textMessage)}`;
      window.open(href, '_blank');
    } catch (err) {
      addNotification("Checkout failed.", "error");
    }
  };

  return (
    <div className={`min-h-screen ${darkMode ? "bg-zinc-950 text-white" : "bg-gradient-to-b from-[#FFF2F4] via-white to-[#FFCFD9]/20 text-gray-800"}`}>
      {/* Sticky Header Nav */}
      <nav id="customer_navbar" className="sticky top-0 z-[100] bg-white/95 backdrop-blur-md shadow-sm border-b border-brand-border duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <a href="#" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-brand rounded-xl flex items-center justify-center text-white font-serif font-black text-xl shadow-[0_4px_12px_rgba(219,2,1,0.2)]">
                JJ
              </div>
              <span className="font-serif font-black text-2xl tracking-tighter text-gray-900">
                JJ <span className="text-brand-primary">ROYAL</span>
              </span>
            </a>

            {/* Desktop Links */}
            <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
              <a href="#about" className="hover:text-brand-primary transition-colors">{dict.navAbout}</a>
              <a href="#menu" className="hover:text-brand-primary transition-colors">{dict.navMenu}</a>
              <a href="#gallery" className="hover:text-brand-primary transition-colors">Gallery</a>
              <a href="#faq" className="hover:text-brand-primary transition-colors">{dict.navFaq}</a>
              <a href="#contact" className="hover:text-brand-primary transition-colors">Contact</a>
            </div>

            {/* Utility / Languages / Cart */}
            <div className="flex items-center gap-3">
              {/* Language picker */}
              <div className="flex items-center gap-1.5 p-1 bg-gray-100 rounded-full text-xs font-semibold">
                <button 
                  onClick={() => setLanguage('en')}
                  className={`px-2.5 py-1 rounded-full transition-all ${language === 'en' ? 'bg-white shadow text-brand-primary' : 'text-gray-500'}`}
                >
                  EN
                </button>
                <button 
                  onClick={() => setLanguage('es')}
                  className={`px-2.5 py-1 rounded-full transition-all ${language === 'es' ? 'bg-white shadow text-brand-primary' : 'text-gray-500'}`}
                >
                  ES
                </button>
                <button 
                  onClick={() => setLanguage('hi')}
                  className={`px-2.5 py-1 rounded-full transition-all ${language === 'hi' ? 'bg-white shadow text-brand-primary' : 'text-gray-500'}`}
                >
                  HI
                </button>
              </div>

              {/* Cart trigger button */}
              <button 
                onClick={() => setShowCart(true)}
                className="p-3 bg-rose-50 hover:bg-rose-100 text-brand-primary rounded-full relative transition-all"
                id="landing_cart_trigger"
              >
                <ShoppingBag className="w-5 h-5" />
                {cart.length > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-gradient-brand text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center animate-bounce shadow">
                    {cart.reduce((a, b) => a + b.quantity, 0)}
                  </span>
                )}
              </button>

              <button 
                onClick={() => setShowReserveModal(true)}
                className="hidden sm:inline-flex bg-gradient-brand text-white font-semibold text-xs py-2.5 px-5 rounded-full hover:shadow-lg active:scale-95 transition-all text-center cursor-pointer"
                id="hero_nav_reserve"
              >
                {dict.btnReserve}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Real-time Diners Booked/Seated Active Status sub-bar */}
      {bookedTableId && (
        <div className="bg-gradient-to-r from-teal-50 to-emerald-50 border-b border-emerald-100 py-3 px-4 sticky top-20 z-40 shadow-sm animate-in fade-in duration-200">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-medium text-emerald-800">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>
                You are currently seated at <strong className="font-bold">{tables.find(t => t.id === bookedTableId)?.name || "Table"}</strong> (Booked by <strong>{bookedCustomerName}</strong>).
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-400 text-[10px] uppercase font-mono font-bold tracking-wider mr-2">🔒 Waiter Pin Required to Release</span>
              <button
                type="button"
                onClick={() => {
                  setReleaseModalCode("");
                  setShowCustomerReleaseModal(true);
                }}
                className="cursor-pointer bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-xl shadow-sm text-[10px] transition-all"
              >
                Release Table
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hero Block */}
      <header className="relative py-20 lg:py-32 px-4 overflow-hidden flex flex-col items-center justify-center text-center">
        {/* Decorative background visual elements */}
        <div className="absolute top-1/4 left-10 w-72 h-72 bg-rose-200 rounded-full filter blur-[100px] opacity-40 mix-blend-multiply animate-pulse" />
        <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-red-200 rounded-full filter blur-[120px] opacity-40 mix-blend-multiply delay-150 animate-pulse" />

        <div className="max-w-4xl mx-auto relative z-10">
          <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-brand-primary to-brand-secondary text-white text-xs font-bold tracking-widest uppercase px-4.5 py-1.5 rounded-full mb-6 shadow-md border border-white/20">
            <Sparkles className="w-4 h-4" /> {dict.tagline}
          </span>
          
          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-black text-gray-900 tracking-tight leading-none mb-6">
            Where Taste Meets <br />
            <span className="text-gradient">Culinary Royalty</span>
          </h1>

          <p className="text-gray-600 text-base md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed font-light">
            {dict.subHead}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a 
              href="#menu" 
              className="w-full sm:w-auto bg-gradient-brand text-white font-bold py-4 px-10 rounded-full text-base hover:shadow-[0_12px_24px_rgba(219,2,1,0.25)] transition-all cursor-pointer"
            >
              Order Gourmet Food
            </a>
            <button 
              onClick={() => setShowReserveModal(true)}
              className="w-full sm:w-auto bg-white hover:bg-gray-50 text-brand-primary font-bold py-4 px-10 rounded-full text-base border-2 border-brand-primary tracking-wide shadow-sm transition-all cursor-pointer"
              id="hero_center_reserve"
            >
              {dict.btnReserve}
            </button>
          </div>
        </div>

        {/* Hero Bottom Stats Banner */}
        <div className="w-full max-w-5xl mx-auto mt-20 pt-10 border-t border-brand-border grid grid-cols-2 md:grid-cols-4 gap-6 relative z-10" id="hero_metrics">
          <div className="text-center p-3">
            <div className="font-serif text-3xl md:text-4xl font-black text-brand-primary font-mono mb-1">4.9 ★</div>
            <div className="text-xs uppercase font-semibold text-gray-500 tracking-wider">Top Rated Dine-In</div>
          </div>
          <div className="text-center p-3">
            <div className="font-serif text-3xl md:text-4xl font-black text-brand-primary font-mono mb-1">15 min</div>
            <div className="text-xs uppercase font-semibold text-gray-500 tracking-wider">Average Dispatch</div>
          </div>
          <div className="text-center p-3">
            <div className="font-serif text-3xl md:text-4xl font-black text-brand-primary font-mono mb-1">100%</div>
            <div className="text-xs uppercase font-semibold text-gray-500 tracking-wider">Hygienic Isolation</div>
          </div>
          <div className="text-center p-3">
            <div className="font-serif text-3xl md:text-4xl font-black text-brand-primary font-mono mb-1">10+</div>
            <div className="text-xs uppercase font-semibold text-gray-500 tracking-wider">Master Chefs</div>
          </div>
        </div>
      </header>

      {/* Today's Special Highlights */}
      <section id="specials" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs uppercase font-mono font-bold tracking-widest text-brand-primary">Gourmet Showpieces</span>
            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-950 mt-1">{dict.todaySpecial}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {specialItems.map((item) => (
              <FoodCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Main Menu Selector */}
      <section id="menu" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-xs uppercase font-mono font-bold tracking-widest text-brand-primary">Culinary Vault</span>
          <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-950 mt-1">Connoisseur Menu</h2>
          <p className="text-gray-500 text-sm mt-2 max-w-xl mx-auto font-light">
            {dict.allCaps}
          </p>

          {/* Search bar & veg togglers */}
          <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 rounded-3xl shadow-sm border border-brand-border">
            <div className="w-full md:w-1/3 relative">
              <input 
                type="text" 
                placeholder="Search premium dish..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-50 border border-brand-border py-2.5 px-4 pl-10 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary font-medium"
              />
              <span className="absolute left-3.5 top-3.5 text-gray-400">🔍</span>
            </div>

            {/* Quick dietary classification filters */}
            <div className="flex gap-2">
              <button 
                onClick={() => { setVegOnly(!vegOnly); setNonVegOnly(false); }}
                className={`py-2 px-4 rounded-full text-xs font-bold transition-all ${vegOnly ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                🟢 Veg Only
              </button>
              <button 
                onClick={() => { setNonVegOnly(!nonVegOnly); setVegOnly(false); }}
                className={`py-2 px-4 rounded-full text-xs font-bold transition-all ${nonVegOnly ? 'bg-rose-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                🔴 Non-Veg Only
              </button>
            </div>
          </div>
        </div>

        {/* Categories Tab slider */}
        <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar mb-8" id="category_filter_list">
          <button
            onClick={() => setActiveCategory("All")}
            className={`cursor-pointer px-6 py-3 rounded-full text-xs font-bold shrink-0 transition-all ${
              activeCategory === "All" 
                ? 'bg-gradient-brand text-white shadow-md' 
                : 'bg-white text-gray-600 hover:bg-rose-50 border border-brand-border'
            }`}
          >
            All Menu
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.name)}
              className={`cursor-pointer px-6 py-3 rounded-full text-xs font-bold shrink-0 transition-all ${
                activeCategory === cat.name 
                  ? 'bg-gradient-brand text-white shadow-md' 
                  : 'bg-white text-gray-600 hover:bg-rose-50 border border-brand-border'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Food grid with Loading Shimmer States */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-brand-border p-8">
            <Utensils className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <span className="block font-bold text-gray-600 mb-1">No delicacies found</span>
            <span className="text-gray-400 text-xs">Try clearing some of your search or recipe filters.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" id="food_items_grid">
            {filteredItems.map((item) => (
              <FoodCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>

      {/* Creative About Section / Our Story */}
      <section id="about" className="py-24 bg-rose-50/40 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <div className="w-full h-[450px] rounded-3xl overflow-hidden shadow-2xl relative">
              <img 
                src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=80" 
                alt="JJ Restaurant Kitchen"
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-8 text-white">
                <div>
                  <h3 className="text-lg font-serif italic text-amber-300 mb-1">Established 1996</h3>
                  <p className="text-xs uppercase tracking-widest font-mono text-gray-200">The crown Jewel of Hyderabad hospitality</p>
                </div>
              </div>
            </div>
            {/* Tiny accent overlap */}
            <div className="absolute -bottom-6 -right-6 bg-gradient-brand p-6 rounded-3xl text-white shadow-lg hidden sm:block">
              <ChefHat className="w-10 h-10 mb-2" />
              <div className="font-bold text-lg font-mono leading-none">30+ Years</div>
              <div className="text-[10px] text-white/80 font-semibold tracking-wider uppercase">Culinary Excellence</div>
            </div>
          </div>

          <div>
            <span className="text-brand-primary text-xs uppercase font-bold tracking-widest font-mono">Our Heritage</span>
            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 mt-1 mb-6 leading-tight">
              Crafting Legacies of Royal Indian Gastronomy
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed mb-4">
              Our culinary lineage began inside royal private tandoors, where slow combustion charcoal and hand-ground spices created masterpieces fit only for nobility. Today, JJ Restaurant opens that vault to true food connoisseurs.
            </p>
            <p className="text-gray-600 text-sm leading-relaxed mb-6">
              Every cardamon pod verified, every butter naan flame-thrown, and every Dum Biryani locked with authentic mud-clay paste to preserve the aromatic notes of pure saffron and basmati wheat.
            </p>
            <div className="grid grid-cols-2 gap-6 pt-6 border-t border-brand-border">
              <div className="flex gap-2">
                <Check className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="block font-bold text-gray-900 text-sm">Certified Halal</span>
                  <span className="text-xs text-gray-400">Pure ethical sourcing</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Check className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="block font-bold text-gray-900 text-sm">Premium Ghee Only</span>
                  <span className="text-xs text-gray-400">Zero hydrogenated oils</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gorgeous Reviews section */}
      <section id="reviews" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="text-brand-primary text-xs uppercase font-bold tracking-widest font-mono">Endorsements</span>
          <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-950 mt-1">Diner Testimonials</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              name: "Sanjay Kumar",
              role: "Dine-in Guest",
              comment: "The Ghee Podi Idli and Chicken Dum Biryani are absolute masterpieces. Exceptional service and gorgeous, premium interior vibe!",
              rating: 5,
              image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80"
            },
            {
              name: "Aisha Rahman",
              role: "VIP Patron",
              comment: "Outstanding food and amazing live tracking! Visited with family and the digital integration makes ordering completely effortless.",
              rating: 5,
              image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80"
            },
            {
              name: "Rohan Das",
              role: "Tech Lead",
              comment: "Pure visual masterpiece of a POS! The quick waiter servicing system means food arrives steaming hot in under 10 minutes.",
              rating: 5,
              image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80"
            }
          ].map((rev, idx) => (
            <div key={idx} className="glass p-8 rounded-3xl relative">
              <div className="flex items-center gap-1 text-yellow-500 mb-4">
                {Array.from({ length: rev.rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-gray-600 text-sm leading-relaxed mb-6 italic">
                "{rev.comment}"
              </p>
              <div className="flex items-center gap-3">
                <img 
                  src={rev.image} 
                  alt={rev.name}
                  className="w-10 h-10 rounded-full object-cover border-2 border-brand-primary"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <span className="block font-bold text-gray-900 text-sm">{rev.name}</span>
                  <span className="text-gray-400 text-xs">{rev.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section id="faq" className="py-20 bg-rose-50/20 border-t border-brand-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <span className="text-xs font-bold text-brand-primary uppercase tracking-widest font-mono">Clarifications</span>
            <h2 className="font-serif text-3xl font-extrabold text-gray-950 mt-1">Frequently Answered</h2>
          </div>

          <div className="space-y-4" id="faq_accordion">
            {[
              { q: "Do you cater for private banquets or weddings?", a: "Yes, we have high-volume gourmet catering packages featuring custom live tandoors and premium setups." },
              { q: "Can I host corporate lunches inside private dining rooms?", a: "Yes, we feature 3 luxurious private dining cabins with dedicated guest hosts. Book via customer service." },
              { q: "Is home delivery sealed with safety tape?", a: "Yes, we apply 100% tamper-evident thermo-sealed seals across all food packages." }
            ].map((faq, i) => (
              <details key={i} className="group bg-white rounded-2xl border border-brand-border p-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex items-center justify-between cursor-pointer focus:outline-none">
                  <span className="font-bold text-gray-900 text-sm md:text-base flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-brand-primary shrink-0" />
                    {faq.q}
                  </span>
                  <span className="text-gray-400 group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <p className="mt-3 text-gray-500 text-sm leading-relaxed pl-7 border-t border-gray-100 pt-3">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Digital Mock Location Map & Contacts */}
      <section id="contact" className="py-20 bg-gray-900 text-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-brand-secondary text-xs uppercase font-mono font-bold tracking-widest">Connect With Us</span>
            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-extrabold mt-1 mb-8">Visit JJ Royalty</h2>
            
            <div className="space-y-6">
              <div className="flex gap-3">
                <MapPin className="w-6 h-6 text-brand-secondary shrink-0" />
                <div>
                  <h4 className="font-bold font-serif text-lg">Address Location</h4>
                  <p className="text-gray-400 text-sm leading-relaxed mt-1">{dict.address}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <Phone className="w-6 h-6 text-brand-secondary shrink-0" />
                <div>
                  <h4 className="font-bold font-serif text-lg">Direct Telephone</h4>
                  <p className="text-gray-400 text-sm mt-1">+91 40 4827 1214 (Landline)</p>
                  <p className="text-gray-400 text-sm">+91 95483 85912 (WhatsApp Support)</p>
                </div>
              </div>
              <div className="flex gap-3">
                <Clock className="w-6 h-6 text-brand-secondary shrink-0" />
                <div>
                  <h4 className="font-bold font-serif text-lg">Kitchen Operating Timings</h4>
                  <p className="text-gray-400 text-sm mt-1">7:00 AM – 11:30 PM (Daily)</p>
                </div>
              </div>
            </div>
          </div>

          <div className="h-[350px] bg-gray-800 rounded-3xl overflow-hidden border border-gray-700 relative shadow-2xl">
            {/* Visual aesthetic Google map placeholder render */}
            <div className="absolute inset-0 bg-gradient-brand/5 backdrop-blur-[1px] flex flex-col items-center justify-center p-8 text-center bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:16px_16px]">
              <div className="w-16 h-16 rounded-full bg-brand-primary flex items-center justify-center text-white mb-4 animate-bounce">
                <MapPin className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold font-serif">12, Royal Palace Enclave</h3>
              <p className="text-xs text-gray-400 mt-1 max-w-sm">Jubilee Hills Road No. 36, Hyderabad, TS, 500033</p>
              <div className="mt-5 text-xs text-brand-secondary font-bold tracking-widest uppercase border border-brand-secondary/30 px-4 py-2 rounded-full">
                Interactive Map Centered
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Credentials */}
      <footer className="bg-zinc-950 text-gray-500 text-xs py-10 border-t border-gray-800 text-center">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 JJ Royal Restaurant & POS Management. All Royal Rights Reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-brand-primary">Privacy Policy</a>
            <span>•</span>
            <a href="#" className="hover:text-brand-primary">Terms of Luxury Service</a>
          </div>
        </div>
      </footer>

      {/* Floating Action WhatsApp & Phone buttons */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
        <a 
          href="https://api.whatsapp.com/send?phone=954838591214&text=Hello%20JJ%20Restaurant!%20I%20would%20like%20to%20place%20an%20order."
          target="_blank"
          rel="noreferrer"
          className="p-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all flex items-center justify-center"
          title="Chat on WhatsApp"
        >
          <span className="font-extrabold uppercase text-[10px] tracking-widest mr-2 hidden md:inline">Contact WhatsApp</span>
          <Send className="w-5 h-5 fill-current" />
        </a>
      </div>

      {/* -------------------- Reservation Modal -------------------- */}
      {showReserveModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[999] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-brand-border animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-brand-border">
              <h3 className="font-serif text-xl font-bold text-gray-900 flex items-center gap-1.5">
                <Calendar className="w-5 h-5 text-brand-primary" /> Record Table Reservation
              </h3>
              <button 
                onClick={() => setShowReserveModal(false)}
                className="text-gray-400 hover:text-gray-600 text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleBooking} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Diner Name</label>
                <input 
                  type="text" 
                  value={resName}
                  onChange={(e) => setResName(e.target.value)}
                  placeholder="Sanjay Kumar" 
                  required
                  className="w-full bg-gray-50 border border-brand-border py-2 px-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/20 text-gray-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">WhatsApp Contact Number</label>
                <input 
                  type="tel" 
                  value={resWhatsapp}
                  onChange={(e) => setResWhatsapp(e.target.value)}
                  placeholder="+91 9548385912" 
                  required
                  className="w-full bg-gray-50 border border-brand-border py-2 px-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/20 text-gray-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Table Preferred</label>
                  <select 
                    value={resTableId}
                    onChange={(e) => setResTableId(e.target.value)}
                    className="w-full bg-gray-50 border border-brand-border py-2 px-3 rounded-xl text-sm focus:outline-none text-gray-800"
                  >
                    {tables.map(t => (
                      <option key={t.id} value={t.id} disabled={t.status !== 'available'}>
                        {t.name} {t.status !== 'available' ? '• Occupied' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Guests Count</label>
                  <input 
                    type="number" 
                    value={resPersons}
                    onChange={(e) => setResPersons(Number(e.target.value))}
                    min="1" 
                    max="12"
                    required
                    className="w-full bg-gray-50 border border-brand-border py-2 px-3 rounded-xl text-sm focus:outline-none text-gray-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Gourmet Food Notes / Requests</label>
                <textarea 
                  value={resNotes}
                  onChange={(e) => setResNotes(e.target.value)}
                  placeholder="E.g., Low spice tandoori preparation requested."
                  rows={3}
                  className="w-full bg-gray-50 border border-brand-border py-2 px-3 rounded-xl text-sm focus:outline-none text-gray-800"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-gradient-brand text-white font-bold py-3 mt-2 rounded-xl text-sm hover:shadow-lg transition-all"
              >
                Confirm Royal Table Reservation
              </button>
            </form>
          </div>
        </div>
      )}

      {/* -------------------- Dynamic Checkout Drawer -------------------- */}
      {showCart && (
        <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl z-[1000] p-6 border-l border-brand-border flex flex-col justify-between animate-in slide-in-from-right duration-300">
          <div className="flex items-center justify-between pb-4 border-b border-brand-border">
            <h3 className="font-serif text-xl font-bold text-gray-900 flex items-center gap-2">
              <ShoppingBag className="text-brand-primary" /> Your Gourmet Cart
            </h3>
            <button 
              onClick={() => setShowCart(false)} 
              className="text-gray-400 hover:text-gray-600 font-bold"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-4 space-y-4 no-scrollbar">
            {cart.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <Utensils className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                Diner, your culinary basket is empty.
              </div>
            ) : (
              cart.map(({ item, quantity, notes }) => (
                <div key={item.id} className="flex gap-3 bbg-gray-50 p-3 rounded-2xl border border-brand-border">
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1">
                    <span className="font-bold text-gray-900 text-sm block">{item.name}</span>
                    <span className="text-brand-primary font-mono text-xs font-semibold">₹{item.price} each</span>
                    
                    {/* Quantity Selector */}
                    <div className="flex items-center gap-2 mt-2">
                      <button 
                        onClick={() => updateCartQuantity(item.id, quantity - 1)}
                        className="w-6 h-6 bg-gray-100 text-gray-600 rounded-lg flex items-center justify-center text-xs font-bold hover:bg-gray-200"
                      >
                        -
                      </button>
                      <span className="text-xs font-mono font-bold text-gray-800">{quantity}</span>
                      <button 
                        onClick={() => updateCartQuantity(item.id, quantity + 1)}
                        className="w-6 h-6 bg-gray-100 text-gray-600 rounded-lg flex items-center justify-center text-xs font-bold hover:bg-gray-200"
                      >
                        +
                      </button>
                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="text-gray-400 hover:text-rose-500 ml-auto"
                        title="Remove Item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Form details & Checkout */}
          {cart.length > 0 && (
            <div className="pt-4 border-t border-brand-border space-y-4 bg-white">
              {/* Promotion entry */}
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Promo Code (Try JJROYAL10)" 
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-1 rounded-xl border border-brand-border px-3 py-1.5 text-xs text-gray-800 focus:outline-none"
                />
                {couponCode.toUpperCase() === "JJROYAL10" && (
                  <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-400/20 font-bold flex items-center">
                    Saved 10%!
                  </span>
                )}
              </div>

              {/* Cost ledger */}
              <div className="bg-rose-50/40 p-3 rounded-2xl border border-rose-100 text-xs space-y-1.5 font-medium text-gray-600">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-mono text-gray-900 font-bold">₹{subtotal}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>10% Royal Coupon Discount:</span>
                    <span className="font-mono font-bold">-₹{discount}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>GST Tax (5%):</span>
                  <span className="font-mono text-gray-900">₹{gst}</span>
                </div>
                <div className="flex justify-between">
                  <span>Packaging & Service Flat:</span>
                  <span className="font-mono text-gray-900">₹{serviceCharge}</span>
                </div>
                <div className="flex justify-between text-brand-primary text-sm font-bold pt-1.5 border-t border-rose-200">
                  <span>Total Payable:</span>
                  <span className="font-mono">₹{grandTotal}</span>
                </div>
              </div>

              {/* Guest Detail Form Fields */}
              <form onSubmit={handleCheckout} className="space-y-3">
                <input 
                  type="text" 
                  placeholder="Your Name" 
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  required
                  className="w-full bg-gray-50 border border-brand-border py-2 px-3 rounded-xl text-xs text-gray-800 focus:outline-none"
                />
                <input 
                  type="tel" 
                  placeholder="Your WhatsApp Number" 
                  value={custWhatsapp}
                  onChange={(e) => setCustWhatsapp(e.target.value)}
                  required
                  className="w-full bg-gray-50 border border-brand-border py-2 px-3 rounded-xl text-xs text-brand-800 focus:outline-none"
                />
                <input 
                  type="text" 
                  placeholder="Preparation Instructions (e.g. No onions)" 
                  value={custInstructions}
                  onChange={(e) => setCustInstructions(e.target.value)}
                  className="w-full bg-gray-50 border border-brand-border py-2 px-3 rounded-xl text-xs text-gray-850 focus:outline-none"
                />
                <button 
                  type="submit"
                  className="w-full bg-gradient-brand text-white font-bold py-3 px-4 rounded-xl text-xs hover:shadow-lg transition-all"
                >
                  Confirm Order Direct
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* Waiter Authorization PIN Overlay Modal */}
      {showCustomerReleaseModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-[99999] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-brand-border animate-in zoom-in-95 duration-200">
            <div className="text-center mb-5">
              <div className="w-12 h-12 bg-rose-50 rounded-2xl mx-auto flex items-center justify-center text-brand-primary mb-3 shadow-md">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-gray-900 tracking-tight">
                Waiter Release Authorization
              </h3>
              <p className="text-gray-500 text-xs mt-1">
                A waiter passcode is required to release <strong>{tables.find(t => t.id === bookedTableId)?.name}</strong>.
              </p>
            </div>

            <form onSubmit={handleCustomerReleaseConfirm} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 font-mono text-center">
                  Enter 4-Digit Waiter Passcode
                </label>
                <input 
                  type="password" 
                  value={releaseModalCode}
                  onChange={(e) => setReleaseModalCode(e.target.value)}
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
                      if (releaseModalCode.length < 4) {
                        setReleaseModalCode(prev => prev + num);
                      }
                    }}
                    className="w-12 h-12 rounded-full border border-gray-150 hover:bg-rose-50 active:scale-95 flex items-center justify-center font-bold text-gray-700 text-sm transition-all mx-auto cursor-pointer"
                  >
                    {num}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setReleaseModalCode("")}
                  className="w-12 h-12 rounded-full border border-gray-150 hover:bg-gray-150 flex items-center justify-center font-bold text-red-600 text-xs transition-all mx-auto cursor-pointer"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (releaseModalCode.length < 4) {
                      setReleaseModalCode(prev => prev + "0");
                    }
                  }}
                  className="w-12 h-12 rounded-full border border-gray-150 hover:bg-rose-50 active:scale-95 flex items-center justify-center font-bold text-gray-700 text-sm transition-all mx-auto cursor-pointer"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={() => setReleaseModalCode(prev => prev.slice(0, -1))}
                  className="w-12 h-12 rounded-full border border-gray-150 hover:bg-gray-150 flex items-center justify-center font-bold text-gray-600 text-[10px] transition-all mx-auto cursor-pointer"
                >
                  Back
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button 
                  type="button"
                  onClick={() => {
                    setShowCustomerReleaseModal(false);
                    setReleaseModalCode("");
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

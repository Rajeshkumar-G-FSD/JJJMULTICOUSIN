import React, { createContext, useContext, useState, useEffect } from "react";
import { FoodCategory, FoodItem, Table, Order, Customer, Testimonial, FAQItem } from "../types";
import { INITIAL_CATEGORIES, INITIAL_FOOD_ITEMS } from "../data";
import { db, handleFirestoreError, OperationType } from "../firebase/config";
import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot,
  query,
  where
} from "firebase/firestore";

interface RestaurantContextType {
  categories: FoodCategory[];
  foodItems: FoodItem[];
  tables: Table[];
  orders: Order[];
  customers: Customer[];
  
  // Auth state
  currentUserRole: 'customer' | 'admin' | 'waiter';
  currentUserEmail: string | null;
  setCurrentUserRole: (role: 'customer' | 'admin' | 'waiter') => void;
  setCurrentUserEmail: (email: string | null) => void;

  // Language & Theme (Multi-language & Dark Mode)
  language: 'en' | 'es' | 'hi';
  setLanguage: (lang: 'en' | 'es' | 'hi') => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;

  // Basket / Cart
  cart: { item: FoodItem; quantity: number; notes?: string }[];
  addToCart: (item: FoodItem) => void;
  removeFromCart: (itemId: string) => void;
  updateCartQuantity: (itemId: string, qty: number) => void;
  updateCartNotes: (itemId: string, notes: string) => void;
  clearCart: () => void;
  couponCode: string;
  setCouponCode: (code: string) => void;

  // Firebase CRUD operations
  addCategory: (cat: Omit<FoodCategory, 'id'>) => Promise<void>;
  updateCategory: (id: string, cat: Partial<FoodCategory>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;

  addFoodItem: (item: Omit<FoodItem, 'id'>) => Promise<void>;
  updateFoodItem: (id: string, item: Partial<FoodItem>) => Promise<void>;
  deleteFoodItem: (id: string) => Promise<void>;

  reserveTable: (tableId: string, details: { customerName: string; whatsappNumber: string; persons: number; notes?: string }) => Promise<void>;
  releaseTable: (tableId: string) => Promise<void>;
  updateTableStatus: (tableId: string, status: 'available' | 'occupied' | 'reserved') => Promise<void>;

  submitOrder: (order: Omit<Order, 'id' | 'createdAt'>) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
  
  upsertCustomer: (customer: Customer) => Promise<void>;
  searchCustomerByWhatsapp: (whatsapp: string) => Customer | null;
  
  // UI helper notifications state
  notifications: { id: string; message: string; type: 'success' | 'error' | 'info' }[];
  addNotification: (message: string, type: 'success' | 'error' | 'info') => void;
  removeNotification: (id: string) => void;
}

const RestaurantContext = createContext<RestaurantContextType | undefined>(undefined);

export const RestaurantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Database local mirroring (Offline mode, safe fallbacks if Firebase fails)
  const [categories, setCategories] = useState<FoodCategory[]>(INITIAL_CATEGORIES);
  const [foodItems, setFoodItems] = useState<FoodItem[]>(INITIAL_FOOD_ITEMS);
  
  // Tables 1 to 10
  const defaultTables: Table[] = Array.from({ length: 10 }, (_, i) => ({
    id: `table_${i + 1}`,
    name: `Table ${i + 1}`,
    status: 'available'
  }));
  const [tables, setTables] = useState<Table[]>(defaultTables);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  // Auth & Settings
  const [currentUserRole, setCurrentUserRole] = useState<'customer' | 'admin' | 'waiter'>(() => {
    return (localStorage.getItem('jj_role') as 'customer' | 'admin' | 'waiter') || 'customer';
  });
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(() => {
    return localStorage.getItem('jj_user_email') || null;
  });
  const [language, setLanguage] = useState<'en' | 'es' | 'hi'>('en');
  const [darkMode, setDarkMode] = useState<boolean>(false);

  // Cart / Order Pad
  const [cart, setCart] = useState<{ item: FoodItem; quantity: number; notes?: string }[]>([]);
  const [couponCode, setCouponCode] = useState<string>("");

  // Notification management
  const [notifications, setNotifications] = useState<{ id: string; message: string; type: 'success' | 'error' | 'info' }[]>([]);

  const addNotification = (message: string, type: 'success' | 'error' | 'info') => {
    const id = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Sync auth updates to local storage
  useEffect(() => {
    localStorage.setItem('jj_role', currentUserRole);
    if (currentUserEmail) {
      localStorage.setItem('jj_user_email', currentUserEmail);
    } else {
      localStorage.removeItem('jj_user_email');
    }
  }, [currentUserRole, currentUserEmail]);

  // Real-time listeners setup with safe try-catch wrapper (allowing demo to run offline or with barren Firestore permissions)
  useEffect(() => {
    // 1. Sync Categories
    const unsubCategories = onSnapshot(collection(db, "foodCategories"), (snapshot) => {
      if (!snapshot.empty) {
        const catList: FoodCategory[] = [];
        snapshot.forEach(doc => {
          catList.push({ id: doc.id, ...doc.data() } as FoodCategory);
        });
        setCategories(catList.sort((a,b) => a.order - b.order));
      } else {
        // Automatically seed/preset local if Firebase has none
        INITIAL_CATEGORIES.forEach(async (cat) => {
          try {
            await setDoc(doc(db, "foodCategories", cat.id), cat);
          } catch (e) {
            // Keep local
          }
        });
      }
    }, (error) => {
      console.warn("Categories listing blocked by security rules or network. Serving local seeds.", error);
    });

    // 2. Sync FoodItems
    const unsubFoodItems = onSnapshot(collection(db, "foodItems"), (snapshot) => {
      if (!snapshot.empty) {
        const itemList: FoodItem[] = [];
        snapshot.forEach(doc => {
          itemList.push({ id: doc.id, ...doc.data() } as FoodItem);
        });
        setFoodItems(itemList);
      } else {
        // Automatically seed menu if database is empty
        INITIAL_FOOD_ITEMS.forEach(async (item) => {
          try {
            await setDoc(doc(db, "foodItems", item.id), item);
          } catch (e) {
            // Seeding blocked
          }
        });
      }
    }, (error) => {
      console.warn("Food Items query blocked by security. Reverting to high-quality local cache.", error);
    });

    // 3. Sync Tables
    const unsubTables = onSnapshot(collection(db, "tables"), (snapshot) => {
      if (!snapshot.empty) {
        const tableList: Table[] = [];
        snapshot.forEach(doc => {
          tableList.push({ id: doc.id, ...doc.data() } as Table);
        });
        setTables(tableList.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true })));
      } else {
        // Automatically initialize standard tables
        defaultTables.forEach(async (table) => {
          try {
            await setDoc(doc(db, "tables", table.id), table);
          } catch (e) {}
        });
      }
    }, (error) => {
      console.warn("Table occupancy tracking working offline.", error);
    });

    // 4. Sync Orders
    const unsubOrders = onSnapshot(collection(db, "orders"), (snapshot) => {
      const orderList: Order[] = [];
      snapshot.forEach(doc => {
        orderList.push({ id: doc.id, ...doc.data() } as Order);
      });
      setOrders(orderList.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    }, (error) => {
      console.warn("Orders history synchronizing in local context.", error);
    });

    // 5. Sync Customers
    const unsubCustomers = onSnapshot(collection(db, "customers"), (snapshot) => {
      const custList: Customer[] = [];
      snapshot.forEach(doc => {
        custList.push({ id: doc.id, ...doc.data() } as Customer);
      });
      setCustomers(custList);
    }, (error) => {
      console.warn("Loyalty program running in offline context.", error);
    });

    return () => {
      unsubCategories();
      unsubFoodItems();
      unsubTables();
      unsubOrders();
      unsubCustomers();
    };
  }, []);

  // Cart operations implementation
  const addToCart = (item: FoodItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.item.id === item.id);
      if (existing) {
        return prev.map(i => i.item.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { item, quantity: 1, notes: "" }];
    });
    addNotification(`${item.name} added to cart!`, 'success');
  };

  const removeFromCart = (itemId: string) => {
    const item = cart.find(i => i.item.id === itemId);
    setCart(prev => prev.filter(i => i.item.id !== itemId));
    if (item) {
      addNotification(`${item.item.name} removed from cart`, 'info');
    }
  };

  const updateCartQuantity = (itemId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCart(prev => prev.map(i => i.item.id === itemId ? { ...i, quantity: qty } : i));
  };

  const updateCartNotes = (itemId: string, notes: string) => {
    setCart(prev => prev.map(i => i.item.id === itemId ? { ...i, notes } : i));
  };

  const clearCart = () => {
    setCart([]);
    setCouponCode("");
  };

  // Firebase CRUD operations implementation safely wrapped with custom errors
  const addCategory = async (cat: Omit<FoodCategory, 'id'>) => {
    const id = `cat_${Date.now()}`;
    const newCat = { id, ...cat };
    try {
      await setDoc(doc(db, "foodCategories", id), newCat);
      addNotification("Category added successfully!", "success");
    } catch (e) {
      setCategories(prev => [...prev, newCat]);
      addNotification("Added locally! Offline database state.", "success");
      handleFirestoreError(e, OperationType.WRITE, `foodCategories/${id}`);
    }
  };

  const updateCategory = async (id: string, cat: Partial<FoodCategory>) => {
    try {
      await updateDoc(doc(db, "foodCategories", id), cat);
      addNotification("Category updated successfully!", "success");
    } catch (e) {
      setCategories(prev => prev.map(c => c.id === id ? { ...c, ...cat } : c));
      addNotification("Updated internally in window.", "success");
      handleFirestoreError(e, OperationType.UPDATE, `foodCategories/${id}`);
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      await deleteDoc(doc(db, "foodCategories", id));
      addNotification("Category removed!", "info");
    } catch (e) {
      setCategories(prev => prev.filter(c => c.id !== id));
      addNotification("Removed locally.", "info");
      handleFirestoreError(e, OperationType.DELETE, `foodCategories/${id}`);
    }
  };

  const addFoodItem = async (item: Omit<FoodItem, 'id'>) => {
    const id = `item_${Date.now()}`;
    const newItem = { id, ...item };
    try {
      await setDoc(doc(db, "foodItems", id), newItem);
      addNotification("Food item created!", "success");
    } catch (e) {
      setFoodItems(prev => [...prev, newItem]);
      addNotification("Created in local list.", "success");
      handleFirestoreError(e, OperationType.WRITE, `foodItems/${id}`);
    }
  };

  const updateFoodItem = async (id: string, item: Partial<FoodItem>) => {
    try {
      await updateDoc(doc(db, "foodItems", id), item);
      addNotification("Food item details updated!", "success");
    } catch (e) {
      setFoodItems(prev => prev.map(f => f.id === id ? { ...f, ...item } : f));
      addNotification("Updated locally.", "success");
      handleFirestoreError(e, OperationType.UPDATE, `foodItems/${id}`);
    }
  };

  const deleteFoodItem = async (id: string) => {
    try {
      await deleteDoc(doc(db, "foodItems", id));
      addNotification("Food item removed from menu", "info");
    } catch (e) {
      setFoodItems(prev => prev.filter(f => f.id !== id));
      addNotification("Removed locally.", "info");
      handleFirestoreError(e, OperationType.DELETE, `foodItems/${id}`);
    }
  };

  const reserveTable = async (tableId: string, details: { customerName: string; whatsappNumber: string; persons: number; notes?: string }) => {
    const updatedTable: Table = {
      id: tableId,
      name: tables.find(t => t.id === tableId)?.name || "Table",
      status: 'occupied',
      currentBill: 0,
      customerName: details.customerName,
      whatsappNumber: details.whatsappNumber,
      persons: details.persons,
      notes: details.notes || "",
      timeStarted: new Date().toISOString()
    };
    try {
      await setDoc(doc(db, "tables", tableId), updatedTable);
      addNotification(`Table occupied by ${details.customerName}!`, 'success');
    } catch (e) {
      setTables(prev => prev.map(t => t.id === tableId ? updatedTable : t));
      addNotification("Occupied table locally.", "success");
      handleFirestoreError(e, OperationType.WRITE, `tables/${tableId}`);
    }
  };

  const releaseTable = async (tableId: string) => {
    const clearedTable: Table = {
      id: tableId,
      name: tables.find(t => t.id === tableId)?.name || "Table",
      status: 'available'
    };
    try {
      await setDoc(doc(db, "tables", tableId), clearedTable);
    } catch (e) {
      setTables(prev => prev.map(t => t.id === tableId ? clearedTable : t));
      handleFirestoreError(e, OperationType.WRITE, `tables/${tableId}`);
    }
  };

  const updateTableStatus = async (tableId: string, status: 'available' | 'occupied' | 'reserved') => {
    try {
      await updateDoc(doc(db, "tables", tableId), { status });
    } catch (e) {
      setTables(prev => prev.map(t => t.id === tableId ? { ...t, status } : t));
      handleFirestoreError(e, OperationType.UPDATE, `tables/${tableId}`);
    }
  };

  const submitOrder = async (order: Omit<Order, 'id' | 'createdAt'>) => {
    const id = `order_${Date.now()}`;
    const newOrder: Order = {
      id,
      ...order,
      createdAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, "orders", id), newOrder);

      // Link table cost
      if (order.tableId) {
        await updateDoc(doc(db, "tables", order.tableId), {
          currentBill: order.grandTotal
        });
      }

      // Record / Update Loyalty Customer profile
      if (order.whatsappNumber) {
        const normalized = order.whatsappNumber.trim().replace(/\s+/g, "");
        const existingCust = customers.find(c => c.whatsappNumber === normalized);
        const itemNames = order.items.map(i => i.name);
        
        let existingFavs = existingCust?.favouriteItems || [];
        const uniqueFavs = Array.from(new Set([...existingFavs, ...itemNames])).slice(0, 10);

        const updatedCust: Customer = {
          id: normalized,
          name: order.customerName || existingCust?.name || "Guest Diner",
          whatsappNumber: normalized,
          visitCount: (existingCust?.visitCount || 0) + 1,
          lifetimeSpend: (existingCust?.lifetimeSpend || 0) + order.grandTotal,
          favouriteItems: uniqueFavs,
          previousBills: [
            ...(existingCust?.previousBills || []),
            { id, amount: order.grandTotal, date: new Date().toLocaleDateString() }
          ].slice(-10) // store up to 10 receipts
        };
        await setDoc(doc(db, "customers", normalized), updatedCust);
      }

      addNotification("Order submitted, sent to kitchen! 🍳", 'success');
      return newOrder;
    } catch (e) {
      setOrders(prev => [newOrder, ...prev]);
      addNotification("Order created! Offline mode active.", 'success');
      return newOrder;
    }
  };

  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    try {
      const orderToUpdate = orders.find(o => o.id === orderId);
      await updateDoc(doc(db, "orders", orderId), { status });
      addNotification(`Order status is now: ${status.toUpperCase()}`, 'info');

      // Once customer leave after payment should release the table
      if (status === 'paid' && orderToUpdate?.tableId) {
        await releaseTable(orderToUpdate.tableId);
      }
    } catch (e) {
      const orderToUpdate = orders.find(o => o.id === orderId);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
      if (status === 'paid' && orderToUpdate?.tableId) {
        const clearedTable: Table = {
          id: orderToUpdate.tableId,
          name: tables.find(t => t.id === orderToUpdate.tableId)?.name || "Table",
          status: 'available'
        };
        setTables(prev => prev.map(t => t.id === orderToUpdate.tableId ? clearedTable : t));
      }
      handleFirestoreError(e, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const upsertCustomer = async (customer: Customer) => {
    try {
      await setDoc(doc(db, "customers", customer.id), customer);
    } catch (e) {
      setCustomers(prev => {
        const exists = prev.some(c => c.id === customer.id);
        if (exists) return prev.map(c => c.id === customer.id ? customer : c);
        return [customer, ...prev];
      });
      handleFirestoreError(e, OperationType.WRITE, `customers/${customer.id}`);
    }
  };

  const searchCustomerByWhatsapp = (whatsapp: string): Customer | null => {
    const raw = whatsapp.trim().replace(/\s+/g, "");
    if (!raw) return null;
    return customers.find(c => c.whatsappNumber.includes(raw) || raw.includes(c.whatsappNumber)) || null;
  };

  return (
    <RestaurantContext.Provider value={{
      categories,
      foodItems,
      tables,
      orders,
      customers,
      
      currentUserRole,
      currentUserEmail,
      setCurrentUserRole,
      setCurrentUserEmail,

      language,
      setLanguage,
      darkMode,
      setDarkMode,

      cart,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      updateCartNotes,
      clearCart,
      couponCode,
      setCouponCode,

      addCategory,
      updateCategory,
      deleteCategory,
      addFoodItem,
      updateFoodItem,
      deleteFoodItem,

      reserveTable,
      releaseTable,
      updateTableStatus,
      submitOrder,
      updateOrderStatus,
      upsertCustomer,
      searchCustomerByWhatsapp,

      notifications,
      addNotification,
      removeNotification
    }}>
      {children}
    </RestaurantContext.Provider>
  );
};

export const useRestaurant = () => {
  const context = useContext(RestaurantContext);
  if (!context) throw new Error("useRestaurant must be used inside RestaurantProvider");
  return context;
};

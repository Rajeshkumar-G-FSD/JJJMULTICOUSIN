import React, { useState } from "react";
import { FoodItem } from "../types";
import { useRestaurant } from "../context/RestaurantContext";
import { Clock, Star, Heart, Flame } from "lucide-react";

interface FoodCardProps {
  item: FoodItem;
}

export const FoodCard: React.FC<FoodCardProps> = ({ item }) => {
  const { addToCart } = useRestaurant();
  const [isFavorite, setIsFavorite] = useState<boolean>(() => {
    const favorites = JSON.parse(localStorage.getItem("jj_favs") || "[]");
    return favorites.includes(item.id);
  });

  const toggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    const favorites = JSON.parse(localStorage.getItem("jj_favs") || "[]");
    let updated;
    if (isFavorite) {
      updated = favorites.filter((id: string) => id !== item.id);
    } else {
      updated = [...favorites, item.id];
    }
    localStorage.setItem("jj_favs", JSON.stringify(updated));
    setIsFavorite(!isFavorite);
  };

  return (
    <div 
      className="glass overflow-hidden rounded-3xl relative flex flex-col group hover:shadow-[0_20px_40px_rgba(219,2,1,0.08)] transform hover:-translate-y-1 transition-all duration-300" 
      id={`food_card_${item.id}`}
    >
      {/* Visual Badges overlay */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5">
        <span className={`px-3 py-1 text-xs font-semibold uppercase tracking-wider rounded-full backdrop-blur-md ${
          item.isVeg 
            ? 'bg-emerald-500/90 text-white border border-emerald-400/20' 
            : 'bg-rose-500/90 text-white border border-rose-400/20'
        }`}>
          {item.isVeg ? "Veg" : "Non-Veg"}
        </span>
        {item.isSpecial && (
          <span className="bg-amber-500/90 text-white px-3 py-1 text-xs font-semibold uppercase tracking-wider rounded-full border border-amber-400/20 flex items-center gap-1 backdrop-blur-md">
            <Flame className="w-3 h-3 animate-pulse" /> Chef Special
          </span>
        )}
      </div>

      <button 
        onClick={toggleFavorite}
        className={`absolute top-4 right-4 z-10 p-2.5 rounded-full backdrop-blur-md transition-all duration-300 ${
          isFavorite 
            ? 'bg-rose-500 text-white scale-110 shadow-md' 
            : 'bg-white/85 text-gray-500 hover:text-rose-500 hover:bg-white'
        }`}
        aria-label="Toggle Favorite"
        id={`fav_btn_${item.id}`}
      >
        <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
      </button>

      {/* Image container */}
      <div className="relative h-52 overflow-hidden bg-gray-100">
        <img 
          src={item.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80"} 
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
          loading="lazy"
        />
        {!item.isAvailable && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="text-white font-bold tracking-wider uppercase text-sm border-2 border-white px-4 py-1.5 rounded-xl">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Product Information */}
      <div className="p-5 flex flex-col flex-1">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-xs uppercase font-semibold text-rose-500 tracking-wider">
            {item.category}
          </span>
          <div className="flex items-center gap-1 bg-yellow-400/10 text-yellow-700 font-bold text-xs px-2 py-0.5 rounded-md">
            <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
            {item.rating || "4.5"}
          </div>
        </div>

        <h3 className="font-serif text-lg font-bold text-gray-900 group-hover:text-brand-primary transition-colors mb-1.5">
          {item.name}
        </h3>
        
        <p className="text-gray-500 text-sm line-clamp-2 mb-4 leading-relaxed flex-1">
          {item.description}
        </p>

        {/* Footer Metrics */}
        <div className="flex items-center justify-between pt-4 border-t border-brand-border mt-auto">
          <div className="flex flex-col">
            <span className="text-xs text-gray-400 uppercase tracking-widest font-mono">Price</span>
            <span className="text-xl font-mono font-bold text-brand-primary">
              ₹{item.price}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-gray-500 text-xs font-mono font-medium">
            <Clock className="w-4 h-4 text-gray-400" />
            {item.preparationTime} min
          </div>
        </div>

        {/* Action Button */}
        {item.isAvailable ? (
          <button
            onClick={() => addToCart(item)}
            className="w-full bg-gradient-brand text-white font-semibold py-2.5 px-4 rounded-xl mt-4 hover:shadow-[0_8px_20px_rgba(219,2,1,0.25)] hover:scale-[1.01] active:translate-y-0 transition-all duration-200 text-sm cursor-pointer"
            id={`add_to_cart_${item.id}`}
          >
            Add to Order
          </button>
        ) : (
          <button
            disabled
            className="w-full bg-gray-100 text-gray-400 font-semibold py-2.5 px-4 rounded-xl mt-4 text-sm cursor-not-allowed"
          >
            Unavailable
          </button>
        )}
      </div>
    </div>
  );
};

import { Star, Download, ShoppingCart, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  previewUrl: string;
  creatorName: string;
  rating: number;
  downloadCount: number;
  type: string;
}

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm transition-all hover:shadow-xl hover:-translate-y-1">
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        <img 
          src={product.previewUrl} 
          alt={product.title}
          className="w-full h-full object-cover transition-transform group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-3 left-3">
          <span className="px-2 py-1 bg-white/90 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider rounded-md text-pi-purple border border-pi-purple/20">
            {product.category}
          </span>
        </div>
      </div>
      
      <div className="p-5 space-y-3">
        <div className="flex justify-between items-start gap-2">
          <h3 className="font-bold text-lg leading-tight text-pi-dark group-hover:text-pi-purple transition-colors">
            {product.title}
          </h3>
          <div className="flex items-center gap-1 text-pi-gold">
            <Star className="w-4 h-4 fill-current" />
            <span className="text-sm font-bold">{product.rating}</span>
          </div>
        </div>
        
        <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed">
          {product.description}
        </p>
        
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span className="font-medium text-gray-600">by {product.creatorName}</span>
          <span>•</span>
          <div className="flex items-center gap-1">
            <Download className="w-3 h-3" />
            {product.downloadCount}
          </div>
        </div>
        
        <div className="pt-4 flex items-center justify-between border-t border-gray-50">
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">Price</span>
            <div className="flex items-center gap-1">
              <span className="text-xl font-black text-pi-purple">π</span>
              <span className="text-xl font-black text-pi-dark">{product.price}</span>
            </div>
          </div>
          
          <button className="flex items-center justify-center w-10 h-10 bg-pi-purple text-white rounded-xl hover:bg-pi-purple/90 transition-colors shadow-lg shadow-pi-purple/20">
            <ShoppingCart className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

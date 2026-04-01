import { Search, Sparkles, TrendingUp, Zap, Filter } from 'lucide-react';
import ProductCard, { Product } from '@/components/marketplace/ProductCard';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    title: 'Advanced Gemini Prompt Pack',
    description: '100+ high-conversion prompts for marketing, coding, and creative writing optimized for Gemini 1.5 Pro.',
    price: 12.5,
    category: 'AI Prompts',
    previewUrl: 'https://picsum.photos/seed/ai/800/600',
    creatorName: 'PromptMaster',
    rating: 4.9,
    downloadCount: 1240,
    type: 'PDF/JSON'
  },
  {
    id: '2',
    title: 'SaaS UI Kit - Gold Edition',
    description: 'A comprehensive React UI kit with Pi-themed components, dark mode support, and responsive layouts.',
    price: 45.0,
    category: 'Templates',
    previewUrl: 'https://picsum.photos/seed/ui/800/600',
    creatorName: 'DesignFlow',
    rating: 4.8,
    downloadCount: 850,
    type: 'Figma/React'
  },
  {
    id: '3',
    title: 'Crypto Beats Vol. 1',
    description: 'Lo-fi hip hop tracks licensed for use in your Web3 projects and streams. 10 high-quality WAV files.',
    price: 8.0,
    category: 'Music',
    previewUrl: 'https://picsum.photos/seed/music/800/600',
    creatorName: 'AudioWeb',
    rating: 4.7,
    downloadCount: 420,
    type: 'WAV'
  },
  {
    id: '4',
    title: 'Automation Masterclass',
    description: 'Learn how to build automated workflows using Zapier and Make. Complete video course with templates.',
    price: 25.0,
    category: 'Courses',
    previewUrl: 'https://picsum.photos/seed/course/800/600',
    creatorName: 'AutoGuru',
    rating: 5.0,
    downloadCount: 310,
    type: 'Video'
  }
];

const CATEGORIES = ['All', 'AI Prompts', 'Templates', 'Courses', 'Music', 'Digital Art', 'Tools'];

export default function Home() {
  return (
    <div className="space-y-12 pb-20">
      {/* Hero Section */}
      <section className="relative py-16 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-pi-purple/5 to-pi-gold/5 -z-10" />
        <div className="max-w-7xl mx-auto text-center space-y-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-pi-purple/10 text-pi-purple rounded-full text-sm font-bold"
          >
            <Sparkles className="w-4 h-4" />
            The Premier Pi Web3 Marketplace
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-black tracking-tight text-pi-dark leading-[1.1]"
          >
            Digital Goods for the <br />
            <span className="text-pi-purple">Pi Ecosystem</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-2xl mx-auto text-lg text-gray-600 leading-relaxed"
          >
            Buy and sell AI prompts, templates, courses, and more. 
            Secure transactions powered by Pi Network.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="max-w-2xl mx-auto relative"
          >
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Search className="w-5 h-5 text-gray-400" />
            </div>
            <input 
              type="text" 
              placeholder="Search for templates, prompts, music..."
              className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-2xl shadow-xl focus:ring-2 focus:ring-pi-purple focus:border-transparent outline-none transition-all"
            />
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex items-center gap-4 overflow-x-auto pb-4 scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <button 
              key={cat}
              className={cn(
                "px-6 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all",
                cat === 'All' 
                  ? "bg-pi-purple text-white shadow-lg shadow-pi-purple/20" 
                  : "bg-white text-gray-600 border border-gray-100 hover:border-pi-purple/30"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 space-y-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-pi-purple" />
            <h2 className="text-2xl font-black text-pi-dark">Featured Products</h2>
          </div>
          <button className="text-sm font-bold text-pi-purple hover:underline">View all</button>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {MOCK_PRODUCTS.map((product, idx) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Trending Section */}
      <section className="max-w-7xl mx-auto px-4 py-12 bg-pi-dark rounded-[2.5rem] overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-pi-purple/20 blur-[100px] -z-0" />
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 px-8">
          <div className="space-y-4 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-pi-gold/20 text-pi-gold rounded-lg text-xs font-bold uppercase tracking-widest">
              <Zap className="w-3 h-3" />
              Limited Time
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-white">
              Join the Creator <br /> Revolution
            </h2>
            <p className="text-gray-400 max-w-md">
              Start selling your digital assets today and earn Pi. 
              Zero listing fees for the first 100 creators.
            </p>
            <button className="px-8 py-4 bg-pi-gold text-pi-dark font-black rounded-2xl hover:scale-105 transition-transform">
              Become a Creator
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="w-32 h-32 bg-white/5 rounded-3xl backdrop-blur-sm border border-white/10 flex flex-col items-center justify-center p-4 text-center">
              <span className="text-2xl font-black text-pi-gold">10k+</span>
              <span className="text-[10px] text-gray-400 uppercase font-bold">Users</span>
            </div>
            <div className="w-32 h-32 bg-white/5 rounded-3xl backdrop-blur-sm border border-white/10 flex flex-col items-center justify-center p-4 text-center">
              <span className="text-2xl font-black text-pi-gold">500+</span>
              <span className="text-[10px] text-gray-400 uppercase font-bold">Products</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

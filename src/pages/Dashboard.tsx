import { useState } from 'react';
import { Plus, Package, DollarSign, Download, BarChart3, UploadCloud } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function Dashboard() {
  const [isUploading, setIsUploading] = useState(false);

  const stats = [
    { label: 'Total Revenue', value: 'π 1,240', icon: DollarSign, color: 'text-green-600' },
    { label: 'Total Downloads', value: '428', icon: Download, color: 'text-blue-600' },
    { label: 'Active Products', value: '12', icon: Package, color: 'text-pi-purple' },
    { label: 'Avg. Rating', value: '4.8', icon: BarChart3, color: 'text-pi-gold' },
  ];

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      toast.success('Product listed successfully!');
    }, 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-12">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-pi-dark">Creator Dashboard</h1>
          <p className="text-gray-500">Manage your digital assets and track your earnings.</p>
        </div>
        <button className="flex items-center justify-center gap-2 px-6 py-3 bg-pi-purple text-white font-bold rounded-2xl hover:scale-105 transition-transform shadow-lg shadow-pi-purple/20">
          <Plus className="w-5 h-5" />
          New Product
        </button>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={cn("p-3 rounded-xl bg-gray-50", stat.color)}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{stat.label}</p>
              <p className="text-2xl font-black text-pi-dark">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Upload Form */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
            <h2 className="text-xl font-bold text-pi-dark flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-pi-purple" />
              List New Product
            </h2>
            
            <form onSubmit={handleUpload} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Product Title</label>
                  <input 
                    required
                    type="text" 
                    placeholder="e.g. Advanced AI Prompts"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-pi-purple outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Category</label>
                  <select className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-pi-purple outline-none transition-all">
                    <option>AI Prompts</option>
                    <option>Templates</option>
                    <option>Courses</option>
                    <option>Music</option>
                    <option>Tools</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Description</label>
                <textarea 
                  required
                  rows={4}
                  placeholder="Describe your product in detail..."
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-pi-purple outline-none transition-all resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Price (π)</label>
                  <input 
                    required
                    type="number" 
                    step="0.1"
                    placeholder="0.0"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-pi-purple outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Preview Image URL</label>
                  <input 
                    required
                    type="url" 
                    placeholder="https://..."
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-pi-purple outline-none transition-all"
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={isUploading}
                className="w-full py-4 bg-pi-purple text-white font-black rounded-2xl hover:bg-pi-purple/90 transition-all shadow-xl shadow-pi-purple/20 flex items-center justify-center gap-2"
              >
                {isUploading ? (
                  <span className="animate-pulse">Listing Product...</span>
                ) : (
                  <>
                    <UploadCloud className="w-5 h-5" />
                    List Product
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-pi-dark">Recent Activity</h2>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-pi-purple/10 rounded-xl flex items-center justify-center text-pi-purple">
                  <Download className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-pi-dark">New Download</p>
                  <p className="text-xs text-gray-500">Gemini Prompt Pack • 2m ago</p>
                </div>
                <div className="ml-auto text-sm font-black text-pi-purple">+π 12.5</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

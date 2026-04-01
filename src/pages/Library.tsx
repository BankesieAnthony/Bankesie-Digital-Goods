import { Download, FileText, Music, Layout, Code, PlayCircle } from 'lucide-react';
import { motion } from 'motion/react';

const PURCHASED_ITEMS = [
  {
    id: '1',
    title: 'Advanced Gemini Prompt Pack',
    type: 'AI Prompts',
    icon: FileText,
    date: 'Oct 24, 2025',
    size: '1.2 MB'
  },
  {
    id: '3',
    title: 'Crypto Beats Vol. 1',
    type: 'Music',
    icon: Music,
    date: 'Nov 12, 2025',
    size: '45 MB'
  }
];

export default function Library() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-8">
      <header>
        <h1 className="text-3xl font-black text-pi-dark">My Library</h1>
        <p className="text-gray-500">Access and download your purchased digital goods.</p>
      </header>

      {PURCHASED_ITEMS.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PURCHASED_ITEMS.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow group"
            >
              <div className="flex items-start justify-between mb-6">
                <div className="w-14 h-14 bg-pi-purple/10 rounded-2xl flex items-center justify-center text-pi-purple group-hover:scale-110 transition-transform">
                  <item.icon className="w-8 h-8" />
                </div>
                <button className="p-2 text-gray-400 hover:text-pi-purple transition-colors">
                  <Download className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-1 mb-6">
                <p className="text-[10px] font-bold text-pi-purple uppercase tracking-widest">{item.type}</p>
                <h3 className="text-lg font-bold text-pi-dark">{item.title}</h3>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <span>Purchased {item.date}</span>
                  <span>•</span>
                  <span>{item.size}</span>
                </div>
              </div>

              <button className="w-full py-3 bg-gray-50 text-pi-dark font-bold rounded-xl hover:bg-pi-purple hover:text-white transition-all flex items-center justify-center gap-2">
                <Download className="w-4 h-4" />
                Download Files
              </button>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center space-y-4">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto text-gray-400">
            <Layout className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-pi-dark">Your library is empty</h3>
            <p className="text-gray-500 max-w-xs mx-auto">Start exploring the marketplace to find amazing digital goods.</p>
          </div>
          <button className="px-8 py-3 bg-pi-purple text-white font-bold rounded-xl">
            Go to Marketplace
          </button>
        </div>
      )}
    </div>
  );
}

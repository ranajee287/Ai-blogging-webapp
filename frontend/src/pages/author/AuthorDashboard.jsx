import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { io } from 'socket.io-client';
import { Loader2, UserCircle, Edit2, Trash2, Eye, BellRing, Settings, FileText, Plus, ChevronRight, Activity, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

const AuthorDashboard = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState('just now');
  const [stats, setStats] = useState({ total: 0, drafts: 0 });

  useEffect(() => {
    if (window.AOS) window.AOS.init();
    if (!user?.id) return;

    fetchPosts();

    const socket = io('/', { withCredentials: true });
    socket.emit('join_author_room', user.id);

    socket.on('post_updated', (updatedPost) => {
      setIsSyncing(true);
      setPosts(prev => {
        const exists = prev.find(p => p.id === updatedPost.id);
        if (exists) {
          return prev.map(p => p.id === updatedPost.id ? updatedPost : p);
        }
        return [updatedPost, ...prev];
      });
      setLastSync('just now');
      setTimeout(() => setIsSyncing(false), 2000);
    });

    socket.on('post_deleted', (deletedId) => {
      setPosts(prev => prev.filter(p => p.id !== deletedId));
    });

    return () => socket.disconnect();
  }, [user]);

  useEffect(() => {
    setStats({
      total: posts.length,
      drafts: posts.filter(p => p.status === 'draft').length
    });
  }, [posts]);

  const fetchPosts = async () => {
    try {
      const res = await axios.get('/api/admin/posts');
      // res.data results in { success: true, posts: [...] }
      if (res.data.success) {
        setPosts(res.data.posts);
      }
    } catch (error) {
      console.error('Fetch dashboard error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      await axios.delete(`/api/admin/posts/${id}`);
      setPosts(posts.filter(p => p.id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12" data-aos="fade-right">
        <div>
          <div className="flex items-center gap-4 mb-2">
            <Zap className={`w-5 h-5 ${isSyncing ? 'text-emerald-500 animate-pulse' : 'text-blue-500'}`} />
            <h1 className="text-4xl font-extrabold text-white tracking-tight">Author <span className="gradient-text">Studio.</span></h1>
          </div>
          <p className="text-xs font-bold text-slate-500 tracking-[0.2em] flex items-center gap-2 uppercase">
            <Activity className="w-3 h-3" /> 
            Terminal Link Synchronized • last_sync: {lastSync}
          </p>
        </div>
        
        <Link to="/admin/posts/new" className="btn-premium btn-premium-primary px-8 py-4 group">
          <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
          Initialize New Publication
        </Link>
      </div>

      {/* Stats Quick View (Authors) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12" data-aos="fade-up">
         <div className="glass-card p-8 rounded-[2rem] border-blue-500/10 flex items-center justify-between">
            <div>
               <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Total Publications</p>
               <h3 className="text-4xl font-black text-white">{stats.total}</h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-600/10 flex items-center justify-center border border-blue-500/20">
               <FileText className="w-6 h-6 text-blue-500" />
            </div>
         </div>
         <div className="glass-card p-8 rounded-[2rem] border-amber-500/10 flex items-center justify-between">
            <div>
               <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Active Drafts</p>
               <h3 className="text-4xl font-black text-amber-500">{stats.drafts}</h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-600/10 flex items-center justify-center border border-amber-500/20">
               <Edit2 className="w-6 h-6 text-amber-500" />
            </div>
         </div>
      </div>

      <div className="glass-card rounded-[3rem] border-white/5 overflow-hidden" data-aos="fade-up">
        {posts.length === 0 ? (
          <div className="text-center py-32 text-slate-600">
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-8">
               <FileText className="w-10 h-10 opacity-10" />
            </div>
            <p className="text-lg font-bold text-slate-500 mb-6">No active publications detected in your local sector.</p> 
            <Link to="/admin/posts/new" className="btn-premium btn-premium-glass text-xs px-8 py-3 mx-auto">
               Begin First Transmission
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02]">
                  <th className="px-10 py-6 text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Article Identifier</th>
                  <th className="px-10 py-6 text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Category</th>
                  <th className="px-10 py-6 text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">State</th>
                  <th className="px-10 py-6 text-right text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Operations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {posts.map((post, idx) => (
                  <tr key={post.id} className="hover:bg-white/[0.03] transition-colors group" data-aos="fade-up" data-aos-delay={idx * 50}>
                    <td className="px-10 py-8">
                      <Link to={`/admin/posts/${post.id}/edit`} className="block font-extrabold text-white group-hover:text-blue-400 transition-colors text-lg mb-1">
                        {post.title}
                      </Link>
                      <div className="text-[10px] font-mono font-bold text-slate-600 uppercase tracking-widest">Modified: {new Date(post.updatedAt || post.createdAt).toLocaleDateString()}</div>
                    </td>
                    <td className="px-10 py-8">
                      <span className="px-4 py-1.5 rounded-full bg-blue-600/10 border border-blue-500/20 text-blue-400 text-[10px] font-bold uppercase tracking-widest">
                         {post.category?.name || 'General Policy'}
                      </span>
                    </td>
                    <td className="px-10 py-8">
                      <div className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest ${post.status === 'published' ? 'text-emerald-400' : 'text-amber-400'}`}>
                         <div className={`w-1.5 h-1.5 rounded-full ${post.status === 'published' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`}></div>
                         {post.status}
                      </div>
                    </td>
                    <td className="px-10 py-8 text-right">
                       <div className="flex justify-end gap-3">
                          <Link to={`/admin/posts/${post.id}/edit`} className="p-3 bg-white/5 border border-white/5 rounded-xl text-slate-400 hover:text-blue-400 hover:border-blue-500/30 transition-all shadow-sm">
                             <Edit2 className="w-4 h-4" />
                          </Link>
                          {post.status === 'published' && (
                             <Link to={`/article/${post.slug}`} target="_blank" className="p-3 bg-white/5 border border-white/5 rounded-xl text-slate-400 hover:text-white hover:border-white/20 transition-all shadow-sm">
                                <Eye className="w-4 h-4" />
                             </Link>
                          )}
                          <button onClick={() => handleDelete(post.id)} className="p-3 bg-white/5 border border-white/5 rounded-xl text-slate-400 hover:text-red-400 hover:border-red-500/30 transition-all shadow-sm">
                             <Trash2 className="w-4 h-4" />
                          </button>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-12 flex items-center justify-center gap-3">
         <BellRing className="w-4 h-4 text-slate-700" />
         <p className="text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em]">Real-time synchronization active • {posts.length} entries indexed</p>
      </div>
    </div>
  );
};

export default AuthorDashboard;


import React, { useState, useEffect, useMemo } from 'react';
import { Post, UserSession, Category, Location, ItemType } from './types';
import { MOCK_POSTS, APP_NAME } from './constants';
import PostCard from './components/PostCard';
import CreatePostModal from './components/CreatePostModal';

const App: React.FC = () => {
  // Session handling (Anonymous)
  const [session, setSession] = useState<UserSession | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Filters
  const [activeTab, setActiveTab] = useState<'ALL' | 'LOST' | 'FOUND'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLocation, setSelectedLocation] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Detail View
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [chatMessage, setChatMessage] = useState('');

  // Initial Data & Auth
  useEffect(() => {
    // Load local storage session or create one
    const savedUserId = localStorage.getItem('campus_user_id');
    const newSession = {
      userId: savedUserId || `user_${Math.random().toString(36).substr(2, 9)}`,
      displayName: `Student_${Math.floor(Math.random() * 9000 + 1000)}`
    };
    if (!savedUserId) localStorage.setItem('campus_user_id', newSession.userId);
    setSession(newSession);

    // Load posts from local storage or mock
    const savedPosts = localStorage.getItem('campus_posts');
    if (savedPosts) {
      setPosts(JSON.parse(savedPosts));
    } else {
      setPosts(MOCK_POSTS);
    }
  }, []);

  // Save posts when updated
  useEffect(() => {
    if (posts.length > 0) {
      localStorage.setItem('campus_posts', JSON.stringify(posts));
    }
  }, [posts]);

  // Filtering Logic
  const filteredPosts = useMemo(() => {
    return posts.filter(post => {
      const matchType = activeTab === 'ALL' || post.type === activeTab;
      const matchCategory = selectedCategory === 'All' || post.category === selectedCategory;
      const matchLocation = selectedLocation === 'All' || post.location === selectedLocation;
      const matchSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          post.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchType && matchCategory && matchLocation && matchSearch && post.status === 'ACTIVE';
    }).sort((a, b) => b.timestamp - a.timestamp);
  }, [posts, activeTab, selectedCategory, selectedLocation, searchQuery]);

  const handleCreatePost = (newPostData: Omit<Post, 'id' | 'timestamp' | 'reporterId' | 'status'>) => {
    const newPost: Post = {
      ...newPostData,
      id: Date.now().toString(),
      timestamp: Date.now(),
      reporterId: session?.userId || 'anon',
      status: 'ACTIVE'
    };
    setPosts([newPost, ...posts]);
  };

  const handleMarkRecovered = (postId: string) => {
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, status: 'RECOVERED' as const } : p));
    setSelectedPost(null);
  };

  const handleSendMessage = () => {
    if (!chatMessage.trim()) return;
    alert(`Message sent to reporter: "${chatMessage}"\n\n(In a real app, this would trigger a push notification to the reporter)`);
    setChatMessage('');
    setShowChat(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-40 px-4 py-3 shadow-sm">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <i className="fa-solid fa-magnifying-glass"></i>
            </div>
            <div>
              <h1 className="font-black text-xl tracking-tight text-gray-800">{APP_NAME}</h1>
              <p className="text-[10px] uppercase font-bold text-gray-400 tracking-widest leading-none">Safe Campus Exchange</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsModalOpen(true)}
              className="hidden md:flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-full font-bold text-sm transition-all shadow-md active:scale-95"
            >
              <i className="fa-solid fa-plus"></i> REPORT ITEM
            </button>
            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-200 cursor-pointer transition-colors border border-gray-200">
              <i className="fa-solid fa-user"></i>
            </div>
          </div>
        </div>
      </header>

      {/* Hero & Filters Section */}
      <section className="bg-white px-4 pt-8 pb-4 border-b">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-black text-gray-900 mb-2">Campus Lost & Found</h2>
          <p className="text-gray-500 mb-8 max-w-xl">A trusted place to recover lost items. Helping {session?.displayName || 'students'} reconnect with their belongings.</p>
          
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            {/* Search */}
            <div className="relative flex-1">
              <i className="fa-solid fa-search absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
              <input 
                type="text" 
                placeholder="Search items, keywords, colors..."
                className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            {/* Filter Pills */}
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
              <select 
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold"
              >
                <option value="All">All Categories</option>
                {Object.values(Category).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select 
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold"
              >
                <option value="All">All Locations</option>
                {Object.values(Location).map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>

          {/* Main Tabs */}
          <div className="flex border-b border-gray-100">
            {(['ALL', 'LOST', 'FOUND'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-8 py-4 font-bold text-sm tracking-wide transition-all border-b-2 ${activeTab === tab ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
              >
                {tab} ITEMS
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Content Grid */}
      <main className="flex-1 max-w-6xl mx-auto w-full p-4">
        {filteredPosts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredPosts.map(post => (
              <PostCard key={post.id} post={post} onClick={setSelectedPost} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center text-gray-300 text-4xl mb-4">
              <i className="fa-solid fa-box-open"></i>
            </div>
            <h3 className="text-xl font-bold text-gray-700">No items found</h3>
            <p className="text-gray-500 mt-2">Try adjusting your filters or be the first to report something!</p>
            <button 
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setSelectedLocation('All');
                setActiveTab('ALL');
              }}
              className="mt-6 text-blue-600 font-bold hover:underline"
            >
              Clear all filters
            </button>
          </div>
        )}
      </main>

      {/* Floating Action Button (Mobile) */}
      <button 
        onClick={() => setIsModalOpen(true)}
        className="md:hidden fixed bottom-6 right-6 w-16 h-16 bg-blue-600 text-white rounded-full shadow-2xl flex items-center justify-center text-2xl z-40 active:scale-90 transition-transform"
      >
        <i className="fa-solid fa-plus"></i>
      </button>

      {/* Detail Modal */}
      {selectedPost && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black bg-opacity-70 backdrop-blur-md">
          <div className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
            <div className="md:w-1/2 h-64 md:h-auto bg-gray-200 relative">
              {selectedPost.imageUrl ? (
                <img src={selectedPost.imageUrl} className="w-full h-full object-cover" />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  <i className="fa-solid fa-image text-5xl"></i>
                </div>
              )}
              <button 
                onClick={() => setSelectedPost(null)}
                className="absolute top-4 left-4 w-10 h-10 bg-white bg-opacity-80 rounded-full flex items-center justify-center text-gray-800 hover:bg-white transition-all shadow-md md:hidden"
              >
                <i className="fa-solid fa-arrow-left"></i>
              </button>
            </div>
            
            <div className="md:w-1/2 p-8 flex flex-col overflow-y-auto">
              <div className="flex justify-between items-start mb-2">
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-white ${selectedPost.type === 'LOST' ? 'bg-red-500' : 'bg-green-500'}`}>
                  {selectedPost.type}
                </span>
                <button 
                  onClick={() => setSelectedPost(null)}
                  className="hidden md:block text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <i className="fa-solid fa-xmark text-2xl"></i>
                </button>
              </div>
              
              <h2 className="text-2xl font-black text-gray-900 mb-4">{selectedPost.title}</h2>
              
              <div className="space-y-4 flex-1">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                    <i className="fa-solid fa-tag"></i>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Category</p>
                    <p className="text-sm font-semibold text-gray-800">{selectedPost.category}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-green-50 text-green-600 flex items-center justify-center flex-shrink-0">
                    <i className="fa-solid fa-location-dot"></i>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Location</p>
                    <p className="text-sm font-semibold text-gray-800">{selectedPost.location}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Details</p>
                  <p className="text-gray-600 text-sm leading-relaxed">{selectedPost.description}</p>
                </div>
              </div>

              <div className="mt-8 space-y-3">
                {selectedPost.reporterId === session?.userId ? (
                  <button 
                    onClick={() => handleMarkRecovered(selectedPost.id)}
                    className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold shadow-xl hover:bg-black transition-all"
                  >
                    MARK AS RECOVERED
                  </button>
                ) : (
                  <>
                    {!showChat ? (
                      <button 
                        onClick={() => setShowChat(true)}
                        className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                      >
                        <i className="fa-solid fa-message"></i> CONTACT REPORTER
                      </button>
                    ) : (
                      <div className="space-y-3">
                        <textarea 
                          className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                          placeholder="Hey! I think this belongs to me. Can we meet?"
                          rows={3}
                          value={chatMessage}
                          onChange={(e) => setChatMessage(e.target.value)}
                        />
                        <div className="flex gap-2">
                          <button 
                            onClick={() => setShowChat(false)}
                            className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-xl font-bold text-sm hover:bg-gray-200"
                          >
                            Cancel
                          </button>
                          <button 
                            onClick={handleSendMessage}
                            className="flex-[2] py-3 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700"
                          >
                            Send Message
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
                <p className="text-[10px] text-center text-gray-400 font-medium">Your contact details are hidden until you choose to reveal them.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <CreatePostModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={handleCreatePost}
        userId={session?.userId || 'anon'}
      />

      {/* Footer */}
      <footer className="bg-white border-t py-8 px-4 text-center">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 grayscale opacity-50">
            <div className="w-8 h-8 bg-gray-800 rounded-lg flex items-center justify-center text-white">
               <i className="fa-solid fa-magnifying-glass text-sm"></i>
            </div>
            <p className="font-bold text-gray-800">{APP_NAME}</p>
          </div>
          <p className="text-gray-400 text-xs">© 2024 Campus Digital Solutions. Built for Students, by Students.</p>
          <div className="flex gap-6 text-gray-400 text-sm font-bold">
            <a href="#" className="hover:text-blue-600">Privacy</a>
            <a href="#" className="hover:text-blue-600">Safety</a>
            <a href="#" className="hover:text-blue-600">Moderate</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;

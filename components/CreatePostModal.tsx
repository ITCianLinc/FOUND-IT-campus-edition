
import React, { useState, useRef } from 'react';
import { Category, Location, ItemType, Post } from '../types';
import { analyzeItemImage } from '../services/geminiService';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (post: Omit<Post, 'id' | 'timestamp' | 'reporterId' | 'status'>) => void;
  userId: string;
}

const CreatePostModal: React.FC<CreatePostModalProps> = ({ isOpen, onClose, onSubmit, userId }) => {
  const [type, setType] = useState<ItemType>('LOST');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>(Category.OTHER);
  const [location, setLocation] = useState<Location>(Location.OTHER);
  const [imageUrl, setImageUrl] = useState<string | undefined>();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        setImageUrl(base64);
        
        // Auto-analyze with Gemini if it's a FOUND item
        if (type === 'FOUND') {
          setIsAnalyzing(true);
          const analysis = await analyzeItemImage(base64);
          if (analysis.title) {
            setTitle(analysis.title);
            setDescription(analysis.description);
            setCategory(analysis.category);
          }
          setIsAnalyzing(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      type,
      title,
      description,
      category,
      location,
      imageUrl
    });
    // Reset
    setTitle('');
    setDescription('');
    setImageUrl(undefined);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="p-6 border-b flex justify-between items-center bg-gray-50">
          <h2 className="text-xl font-bold text-gray-800">Report an Item</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800 transition-colors">
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          {/* Toggle Type */}
          <div className="flex p-1 bg-gray-100 rounded-xl">
            <button
              type="button"
              onClick={() => setType('LOST')}
              className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${type === 'LOST' ? 'bg-red-500 text-white shadow-md' : 'text-gray-600'}`}
            >
              I LOST SOMETHING
            </button>
            <button
              type="button"
              onClick={() => setType('FOUND')}
              className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${type === 'FOUND' ? 'bg-green-500 text-white shadow-md' : 'text-gray-600'}`}
            >
              I FOUND SOMETHING
            </button>
          </div>

          {/* Photo Upload */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">Photo (Optional but Recommended)</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="relative aspect-video border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all overflow-hidden"
            >
              {imageUrl ? (
                <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <>
                  <i className="fa-solid fa-camera text-3xl text-gray-400 mb-2"></i>
                  <p className="text-sm text-gray-500">Tap to upload or take a photo</p>
                </>
              )}
              {isAnalyzing && (
                <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                  <div className="text-white text-center">
                    <i className="fa-solid fa-wand-sparkles fa-spin text-2xl mb-2"></i>
                    <p className="text-xs font-bold uppercase tracking-wider">AI is identifying item...</p>
                  </div>
                </div>
              )}
            </div>
            <input 
              type="file" 
              accept="image/*" 
              ref={fileInputRef} 
              onChange={handleImageChange} 
              className="hidden" 
            />
          </div>

          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Title</label>
              <input 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What did you lose/find? (e.g., iPhone 13, Black Wallet)"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add details (color, distinct marks, specific location)..."
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Category</label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Category)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none bg-white"
                >
                  {Object.values(Category).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Location</label>
                <select 
                  value={location}
                  onChange={(e) => setLocation(e.target.value as Location)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none bg-white"
                >
                  {Object.values(Location).map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>
          </div>

          <button 
            type="submit"
            className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-[0.98] transition-all mt-4"
          >
            POST TO CAMPUS FEED
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreatePostModal;

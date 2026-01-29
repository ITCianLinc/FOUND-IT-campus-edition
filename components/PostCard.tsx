
import React from 'react';
import { Post, Category, Location } from '../types';

interface PostCardProps {
  post: Post;
  onClick: (post: Post) => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, onClick }) => {
  const isLost = post.type === 'LOST';
  const timeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <div 
      onClick={() => onClick(post)}
      className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow cursor-pointer flex flex-col h-full"
    >
      <div className="relative h-48 w-full bg-gray-200">
        {post.imageUrl ? (
          <img 
            src={post.imageUrl} 
            alt={post.title} 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            <i className="fa-solid fa-image text-4xl"></i>
          </div>
        )}
        <div className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-white shadow-sm ${isLost ? 'bg-red-500' : 'bg-green-500'}`}>
          {post.type}
        </div>
      </div>
      
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-lg text-gray-800 line-clamp-1">{post.title}</h3>
          <span className="text-[10px] text-gray-500 font-medium whitespace-nowrap">{timeAgo(post.timestamp)}</span>
        </div>
        
        <p className="text-gray-600 text-sm line-clamp-2 mb-4 flex-1">
          {post.description}
        </p>
        
        <div className="flex flex-wrap gap-2 mt-auto">
          <span className="inline-flex items-center text-[11px] bg-blue-50 text-blue-700 px-2 py-1 rounded-md">
            <i className="fa-solid fa-tag mr-1 opacity-70"></i> {post.category}
          </span>
          <span className="inline-flex items-center text-[11px] bg-gray-100 text-gray-700 px-2 py-1 rounded-md">
            <i className="fa-solid fa-location-dot mr-1 opacity-70"></i> {post.location}
          </span>
        </div>
      </div>
    </div>
  );
};

export default PostCard;

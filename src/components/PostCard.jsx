import React from 'react';
import { supabase } from '../supabaseClient';
import Avatar from "./avatar";

const MediaDisplay = ({ url }) => {
  const isVideo = url.match(/\.(mp4|webm|ogg)$/i);
  const isImage = url.match(/\.(jpeg|jpg|gif|png|webp)$/i);

  if (isImage) {
    return (
      <img 
        src={url} 
        alt="Post content" 
        className="w-full mt-3 rounded-lg max-h-96 object-cover" // <-- Changed to object-cover
      />
    );
  }

  if (isVideo) {
    return (
      <video 
        src={url} 
        controls 
        className="w-full mt-3 rounded-lg max-h-96"
      >
        Your browser does not support the video tag.
      </video>
    );
  }
  return null;
};


function PostCard({ post, session, onUpdateOrDelete }) {
  const isAuthor = session.user.id === post.user_id;

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      const { error } = await supabase
        .from('posts')
        .delete()
        .match({ id: post.id }); 

      if (error) {
        console.error('Error deleting post:', error.message);
      } else {
        onUpdateOrDelete(); 
      }
    }
  };

  const handleEdit = async () => {
    const newText = window.prompt('Enter new text for your post:', post.text);

    if (newText && newText.trim() !== '') {
      const { error } = await supabase
        .from('posts')
        .update({ text: newText }) 
        .match({ id: post.id }); 

      if (error) {
        console.error('Error updating post:', error.message);
      } else {
        onUpdateOrDelete(); 
      }
    }
  };

  return (
    // New Card Layout
    <div className="p-4 bg-gray-800 rounded-lg shadow-sm border border-gray-700">
      {/* Post Header with Avatar and Email */}
      <div className="flex items-center gap-3">
        <Avatar name={post.user_email || 'A'} />
        <div>
          <h3 className="font-semibold text-white">
            {post.user_email || 'Anonymous'}
          </h3>
          <p className="text-xs text-gray-400">
            {new Date(post.created_at).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Post Body */}
      <div className="mt-4">
        {post.text && <p className="text-gray-100 whitespace-pre-wrap">{post.text}</p>}
        {post.file_url && <MediaDisplay url={post.file_url} />}
      </div>
      
      {/* Edit/Delete buttons (now more subtle) */}
      {isAuthor && (
        <div className="flex gap-4 mt-4 border-t border-gray-700 pt-2">
          <button
            onClick={handleEdit}
            className="text-xs font-medium text-gray-400 hover:text-yellow-500"
          >
            Edit
          </button>
          <button
            onClick={handleDelete}
            className="text-xs font-medium text-gray-400 hover:text-red-500"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

export default PostCard;
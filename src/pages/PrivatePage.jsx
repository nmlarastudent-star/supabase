import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import PostCard from '../components/PostCard';
import Avatar from '../components/avatar'; // <-- Import the new Avatar

function PrivatePage({ session }) {
  const [posts, setPosts] = useState([]);
  const [newPostText, setNewPostText] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchPosts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching posts:', error.message);
    } else {
      setPosts(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (newPostText.trim() === '' && !file) return;

    let fileUrl = null;

    if (file) {
      const fileName = `${session.user.id}-${Date.now()}-${file.name}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('media')
        .upload(fileName, file);

      if (uploadError) {
        console.error('Error uploading file:', uploadError.message);
        return;
      }

      const { data: urlData } = supabase.storage
        .from('media')
        .getPublicUrl(uploadData.path);
      
      fileUrl = urlData.publicUrl;
    }

    const { error: insertError } = await supabase
      .from('posts')
      .insert({
        text: newPostText,
        user_id: session.user.id,
        file_url: fileUrl,
        user_email: session.user.email, // <-- **ADD THIS LINE**
      });

    if (insertError) {
      console.error('Error creating post:', insertError.message);
    } else {
      setNewPostText('');
      setFile(null);
      // Clear the file input visually
      document.getElementById('file-input').value = null; 
      fetchPosts();
    }
  };

  return (
    // Remove old background color from here
    <div className="min-h-screen">
      {/* New Header */}
      <header className="flex items-center justify-between p-4 bg-gray-800 border-b border-gray-700 sticky top-0 z-10">
        <h1 className="text-2xl font-bold text-blue-600">
          MyFeed
        </h1>
        <div className="flex items-center gap-4">
          <span className='text-sm text-gray-300 hidden md:block'>{session.user.email}</span>
          <Avatar name={session.user.email} />
          <button
            onClick={handleSignOut}
            className="px-4 py-2 text-sm font-medium text-white bg-slate-700 rounded-md hover:bg-slate-800"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* New Form Layout */}
      <main className="max-w-2xl p-4 mx-auto">
        <div className="p-4 mb-6 bg-gray-800 rounded-lg shadow-sm border border-gray-700">
          <form onSubmit={handleCreatePost} className="flex items-start gap-4">
            <div className="hidden sm:block">
              <Avatar name={session.user.email} />
            </div>
            <div className="flex-1">
              <textarea
                className="w-full p-2 text-white bg-gray-800 rounded-md focus:outline-none focus:ring-0 border-none placeholder-gray-400"
                placeholder="What's on your mind?"
                rows="3"
                value={newPostText}
                onChange={(e) => setNewPostText(e.target.value)}
              />
              <div className="flex justify-between items-center mt-2">
                <input
                  type="file"
                  id="file-input" // <-- Add id to clear it
                  accept="image/*,video/*"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="w-full max-w-xs text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                <button
                  type="submit"
                  className="px-5 py-2 font-semibold text-white bg-blue-600 rounded-full hover:bg-blue-700"
                >
                  Post
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* List of posts */}
        <div className="space-y-4">
          {loading ? (
            <p className="text-white">Loading posts...</p>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                session={session}
                onUpdateOrDelete={fetchPosts}
              />
            ))
          )}
        </div>
      </main>
    </div>
  );
}

export default PrivatePage;
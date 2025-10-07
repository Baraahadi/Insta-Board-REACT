import React, { useEffect, useState } from 'react';
import api from '../API/axios';
import './UserCard.css';

const UserCard = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState(''); // search state

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.get('/', { params: { results: 12 } });
        const usersWithState = response.data.results.map(user => ({
          ...user,
          liked: false,
          showEmail: true,
          likeCount: 0,
        }));
        setUsers(usersWithState);
      } catch (err) {
        setError('Failed to fetch users');
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const toggleLike = index => {
    setUsers(prev =>
      prev.map((user, i) => {
        if (i === index) {
          const liked = !user.liked;
          return {
            ...user,
            liked,
            likeCount: liked ? user.likeCount + 1 : user.likeCount - 1,
          };
        }
        return user;
      })
    );
  };

  const toggleEmail = index => {
    setUsers(prev =>
      prev.map((user, i) =>
        i === index ? { ...user, showEmail: !user.showEmail } : user
      )
    );
  };

  // Filter users by search query
  const filteredUsers = users.filter(user =>
    `${user.name.first} ${user.name.last}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className={`app-container ${darkMode ? 'dark' : ''}`}>
      <div className="top-bar">
        {/* Dark Mode Toggle */}
        <button className="dark-mode-btn" onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
        </button>

        {/* Search Input */}
        <input
          type="text"
          placeholder="Search by name..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="user-list-container">
        {filteredUsers.map((user, index) => (
          <div key={index} className="user-card">
            <img src={user.picture.large} alt={user.name.first} className="user-image" />
            <h3 className="user-name">{user.name.first} {user.name.last}</h3>
            {user.showEmail && <p className="user-email">{user.email}</p>}
            <p className="user-location">{user.location.city}, {user.location.country}</p>

            <div className="card-actions">
              <button
                className={`like-btn ${user.liked ? 'liked' : ''}`}
                onClick={() => toggleLike(index)}
              >
                {user.liked ? '❤️ Liked' : '🤍 Like'}
              </button>
              <span className="like-count">{user.likeCount} {user.likeCount === 1 ? 'like' : 'likes'}</span>
              <button
                className="toggle-email-btn"
                onClick={() => toggleEmail(index)}
              >
                {user.showEmail ? 'Hide Email' : 'Show Email'}
              </button>
            </div>
          </div>
        ))}
        {filteredUsers.length === 0 && <p className="no-results">No users found.</p>}
      </div>
    </div>
  );
};

export default UserCard;

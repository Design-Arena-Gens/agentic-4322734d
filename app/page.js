'use client';

import { useState, useEffect } from 'react';

export default function Home() {
  const [articles, setArticles] = useState([]);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('readingList');
    if (saved) {
      setArticles(JSON.parse(saved));
    }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js');
    }

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    setIsOnline(navigator.onLine);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('readingList', JSON.stringify(articles));
  }, [articles]);

  const addArticle = (e) => {
    e.preventDefault();
    if (title.trim()) {
      const newArticle = {
        id: Date.now(),
        title: title.trim(),
        url: url.trim() || null,
        read: false,
        addedAt: new Date().toISOString()
      };
      setArticles([newArticle, ...articles]);
      setTitle('');
      setUrl('');
    }
  };

  const toggleRead = (id) => {
    setArticles(articles.map(article =>
      article.id === id ? { ...article, read: !article.read } : article
    ));
  };

  const deleteArticle = (id) => {
    setArticles(articles.filter(article => article.id !== id));
  };

  const unreadCount = articles.filter(a => !a.read).length;

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px', paddingBottom: '100px' }}>
      <header style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937', margin: '0 0 8px 0' }}>
          Reading List
        </h1>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', fontSize: '14px' }}>
          <span style={{ color: '#6b7280' }}>
            {unreadCount} unread
          </span>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 8px',
            borderRadius: '12px',
            backgroundColor: isOnline ? '#d1fae5' : '#fee2e2',
            color: isOnline ? '#065f46' : '#991b1b',
            fontSize: '12px'
          }}>
            <span style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              backgroundColor: isOnline ? '#10b981' : '#ef4444'
            }} />
            {isOnline ? 'Online' : 'Offline'}
          </div>
        </div>
      </header>

      <form onSubmit={addArticle} style={{ marginBottom: '24px' }}>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Article title"
          style={{
            width: '100%',
            padding: '12px',
            fontSize: '16px',
            border: '2px solid #e5e7eb',
            borderRadius: '8px',
            marginBottom: '8px',
            boxSizing: 'border-box'
          }}
        />
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="URL (optional)"
          style={{
            width: '100%',
            padding: '12px',
            fontSize: '16px',
            border: '2px solid #e5e7eb',
            borderRadius: '8px',
            marginBottom: '12px',
            boxSizing: 'border-box'
          }}
        />
        <button
          type="submit"
          style={{
            width: '100%',
            padding: '12px',
            fontSize: '16px',
            fontWeight: '600',
            color: 'white',
            backgroundColor: '#6366f1',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer'
          }}
        >
          Add to Reading List
        </button>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {articles.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#9ca3af' }}>
            <p style={{ fontSize: '18px', margin: 0 }}>No articles yet</p>
            <p style={{ fontSize: '14px', margin: '8px 0 0 0' }}>Add your first article above</p>
          </div>
        ) : (
          articles.map(article => (
            <div
              key={article.id}
              style={{
                padding: '16px',
                backgroundColor: article.read ? '#f9fafb' : 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                display: 'flex',
                gap: '12px',
                alignItems: 'start'
              }}
            >
              <input
                type="checkbox"
                checked={article.read}
                onChange={() => toggleRead(article.id)}
                style={{
                  marginTop: '4px',
                  width: '18px',
                  height: '18px',
                  cursor: 'pointer',
                  flexShrink: 0
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontSize: '16px',
                  fontWeight: '500',
                  color: article.read ? '#9ca3af' : '#1f2937',
                  textDecoration: article.read ? 'line-through' : 'none',
                  wordBreak: 'break-word',
                  marginBottom: article.url ? '4px' : 0
                }}>
                  {article.title}
                </div>
                {article.url && (
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      fontSize: '14px',
                      color: '#6366f1',
                      textDecoration: 'none',
                      wordBreak: 'break-all'
                    }}
                  >
                    {article.url.length > 50 ? article.url.substring(0, 50) + '...' : article.url}
                  </a>
                )}
              </div>
              <button
                onClick={() => deleteArticle(article.id)}
                style={{
                  padding: '6px 12px',
                  fontSize: '14px',
                  color: '#dc2626',
                  backgroundColor: 'transparent',
                  border: '1px solid #fecaca',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  flexShrink: 0
                }}
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

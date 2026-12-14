import { useMemo, useState } from 'react';
import { Bookmark, ExternalLink, Plus, Search, Trash2 } from 'lucide-react';
import { BOOKMARKS_STORAGE_KEY } from '../data/problems';
import { readLocalJson } from '../utils/platforms';

const EMPTY_FORM = {
  title: '',
  platform: 'LeetCode',
  topic: '',
  difficulty: 'Medium',
  url: '',
  notes: '',
};

/**
 * Revision bookmarks page: lets users save problem links with topics,
 * difficulty tags, and personal notes in localStorage.
 */
export default function Bookmarks() {
  const [items, setItems] = useState(() => readLocalJson(BOOKMARKS_STORAGE_KEY, []));
  const [form, setForm] = useState(EMPTY_FORM);
  const [query, setQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);

  function saveItems(nextItems) {
    setItems(nextItems);
    localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(nextItems));
  }

  function handleAddBookmark(e) {
    e.preventDefault();
    if (!form.title.trim()) return;

    const newBookmark = {
      ...form,
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      title: form.title.trim(),
      topic: form.topic.trim(),
      notes: form.notes.trim(),
      createdAt: new Date().toISOString(),
    };

    saveItems([newBookmark, ...items]);
    setForm(EMPTY_FORM);
    setShowForm(false);
  }

  function handleDeleteBookmark(id) {
    saveItems(items.filter((item) => item.id !== id));
  }

  const visibleItems = useMemo(() => {
    const normalizedQuery = query.toLowerCase();

    return items.filter((item) => {
      const matchesDifficulty =
        difficultyFilter === 'All' || item.difficulty === difficultyFilter;
      const matchesQuery = `${item.title} ${item.topic} ${item.platform} ${item.notes}`
        .toLowerCase()
        .includes(normalizedQuery);

      return matchesDifficulty && matchesQuery;
    });
  }, [items, difficultyFilter, query]);

  return (
    <div className="dashboard-page feature-page">
      <div className="page-heading-row">
        <div>
          <div className="eyebrow">YOUR REVISION LIST</div>
          <h1>Saved problems</h1>
          <p>Keep important questions, topics and revision notes together.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm((visible) => !visible)}
        >
          <Plus size={16} />
          {showForm ? ' Close' : ' Add problem'}
        </button>
      </div>

      {showForm && (
        <form className="bookmark-form feature-panel" onSubmit={handleAddBookmark}>
          <div className="section-title-row">
            <div>
              <h2>Save a problem</h2>
              <p>Add a link and a note for your next revision.</p>
            </div>
          </div>

          <div className="bookmark-form-grid">
            <label>
              Problem title
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Two Sum"
              />
            </label>

            <label>
              Platform
              <select
                value={form.platform}
                onChange={(e) => setForm({ ...form, platform: e.target.value })}
              >
                <option>LeetCode</option>
                <option>GeeksforGeeks</option>
                <option>Codeforces</option>
                <option>Other</option>
              </select>
            </label>

            <label>
              Topic
              <input
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
                placeholder="Arrays, DP, Trees..."
              />
            </label>

            <label>
              Difficulty
              <select
                value={form.difficulty}
                onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
              >
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </select>
            </label>

            <label className="bookmark-wide">
              Problem URL
              <input
                type="url"
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="https://..."
              />
            </label>

            <label className="bookmark-wide">
              Revision notes
              <textarea
                rows="3"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Approach, edge cases, what to revisit..."
              />
            </label>
          </div>

          <button className="primary-button" type="submit">
            <Bookmark size={15} /> Save bookmark
          </button>
        </form>
      )}

      <div className="bookmark-toolbar">
        <div className="bookmark-search">
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved problems or topics..."
          />
        </div>

        <select
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value)}
          aria-label="Filter by difficulty"
        >
          <option>All</option>
          <option>Easy</option>
          <option>Medium</option>
          <option>Hard</option>
        </select>

        <span className="subtle-tag">{items.length} saved</span>
      </div>

      {visibleItems.length ? (
        <div className="bookmark-list">
          {visibleItems.map((item) => (
            <article className="bookmark-card" key={item.id}>
              <div className="bookmark-card-main">
                <div className="bookmark-card-top">
                  <span className={`difficulty-pill ${item.difficulty.toLowerCase()}`}>
                    {item.difficulty}
                  </span>
                  <span className="bookmark-platform">{item.platform}</span>
                  {item.topic && <span className="bookmark-topic">{item.topic}</span>}
                </div>

                <h3>{item.title}</h3>
                {item.notes && <p>{item.notes}</p>}
                {item.url && (
                  <a href={item.url} target="_blank" rel="noreferrer">
                    Open problem <ExternalLink size={13} />
                  </a>
                )}
              </div>

              <button
                className="icon-button danger-button"
                title="Delete bookmark"
                onClick={() => handleDeleteBookmark(item.id)}
              >
                <Trash2 size={16} />
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-bookmarks">
          <div className="empty-bookmark-icon">
            <Bookmark size={25} />
          </div>
          <h2>
            {items.length ? 'No matching problems' : 'Your revision list is empty'}
          </h2>
          <p>
            {items.length
              ? 'Try another search or difficulty filter.'
              : 'Save a coding question with its topic, link and revision notes.'}
          </p>
          {!items.length && (
            <button className="primary-button" onClick={() => setShowForm(true)}>
              <Plus size={15} /> Save your first problem
            </button>
          )}
        </div>
      )}
    </div>
  );
}

import { ExternalLink, Search, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';

const problems = [
  ['Two Sum','Array · Hash Map','Easy','https://leetcode.com/problems/two-sum/','https://www.geeksforgeeks.org/problems/key-pair/'],
  ['Best Time to Buy and Sell Stock','Array · Dynamic Programming','Easy','https://leetcode.com/problems/best-time-to-buy-and-sell-stock/','https://www.geeksforgeeks.org/problems/stock-buy-and-sell-1587115621/'],
  ['Valid Parentheses','Stack · String','Easy','https://leetcode.com/problems/valid-parentheses/','https://www.geeksforgeeks.org/problems/parenthesis-checker2744/'],
  ['Longest Substring Without Repeating Characters','Sliding Window · Hash Map','Medium','https://leetcode.com/problems/longest-substring-without-repeating-characters/','https://www.geeksforgeeks.org/problems/length-of-the-longest-substring/'],
  ['Product of Array Except Self','Array · Prefix / Suffix','Medium','https://leetcode.com/problems/product-of-array-except-self/','https://www.geeksforgeeks.org/problems/product-array-puzzle4525/'],
  ['Number of Islands','Graph · BFS / DFS','Medium','https://leetcode.com/problems/number-of-islands/','https://www.geeksforgeeks.org/problems/find-the-number-of-islands/'],
  ['Binary Tree Level Order Traversal','Tree · BFS','Medium','https://leetcode.com/problems/binary-tree-level-order-traversal/','https://www.geeksforgeeks.org/problems/level-order-traversal/'],
  ['Coin Change','Dynamic Programming','Medium','https://leetcode.com/problems/coin-change/','https://www.geeksforgeeks.org/problems/number-of-coins/'],
];
export default function Problems() {
  const [query, setQuery] = useState(''); const [difficulty, setDifficulty] = useState('All');
  const filtered = useMemo(() => problems.filter(p => (difficulty === 'All' || p[2] === difficulty) && `${p[0]} ${p[1]}`.toLowerCase().includes(query.toLowerCase())), [query, difficulty]);
  return <div className="standard-page"><div className="eyebrow">PRACTICE WITH INTENTION</div><div className="page-heading-row"><div><h1>Problem set</h1><p>A curated set of problems to keep your fundamentals sharp.</p></div><span className="subtle-tag"><SlidersHorizontal size={14}/> {filtered.length} problems</span></div><div className="problem-toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search problems or topics…"/></div><select value={difficulty} onChange={e => setDifficulty(e.target.value)}><option>All</option><option>Easy</option><option>Medium</option><option>Hard</option></select></div><div className="problem-table-wrap"><table className="problem-table"><thead><tr><th>PROBLEM</th><th>TOPICS</th><th>LEVEL</th><th>PLATFORMS</th></tr></thead><tbody>{filtered.map(p => <tr key={p[0]}><td><strong>{p[0]}</strong></td><td><span className="topic-text">{p[1]}</span></td><td><span className={`difficulty ${p[2].toLowerCase()}`}>{p[2]}</span></td><td><div className="problem-links"><a href={p[3]} target="_blank" rel="noreferrer" title="Open LeetCode">LC <ExternalLink size={12}/></a><a href={p[4]} target="_blank" rel="noreferrer" title="Open GeeksforGeeks">GFG <ExternalLink size={12}/></a></div></td></tr>)}</tbody></table>{filtered.length === 0 && <div className="empty-state">No problems match that search.</div>}</div></div>;
}

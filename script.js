document.addEventListener('DOMContentLoaded', () => {
  // Set date
  const now = new Date();
  document.getElementById('currentDate').textContent = now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // RSS feeds via rss2json (public proxy, free tier)
  const feeds = [
    { url: 'https://cms.zerohedge.com/fullrss2.xml', name: 'ZeroHedge', color: 'red' },
    { url: 'https://justthenews.com/rss.xml', name: 'Just the News', color: '' },
    { url: 'https://feeds.bbci.co.uk/news/world/rss.xml', name: 'BBC World', color: '' }
  ];

  const proxy = 'https://api.rss2json.com/v1/api.json?rss_url=';

  let allItems = [];

  async function loadFeeds() {
    for (const feed of feeds) {
      try {
        const res = await fetch(proxy + encodeURIComponent(feed.url));
        const data = await res.json();
        if (data.status === 'ok' && data.items) {
          data.items.slice(0, 15).forEach(item => {
            allItems.push({
              title: item.title,
              link: item.link,
              source: feed.name,
              pubDate: new Date(item.pubDate || Date.now()),
              isRed: feed.color === 'red' || Math.random() > 0.7
            });
          });
        }
      } catch (e) {
        console.error('Feed failed:', feed.name, e);
      }
    }

    // Sort by date descending
    allItems.sort((a, b) => b.pubDate - a.pubDate);

    // Populate top stories (first 5, some red)
    const topEl = document.getElementById('topStories');
    allItems.slice(0, 5).forEach(item => {
      const a = document.createElement('a');
      a.href = item.link;
      a.target = '_blank';
      a.textContent = item.title.toUpperCase();
      if (item.isRed) a.classList.add('red');
      topEl.appendChild(a);
    });

    // Distribute rest into 3 columns
    const cols = [
      document.getElementById('col1'),
      document.getElementById('col2'),
      document.getElementById('col3')
    ];

    allItems.slice(5).forEach((item, i) => {
      const col = cols[i % 3];
      const a = document.createElement('a');
      a.href = item.link;
      a.target = '_blank';
      a.textContent = item.title;
      if (item.isRed) a.classList.add('red');
      col.appendChild(a);
    });

    // X section note
    document.getElementById('xFeeds').innerHTML = '<p style="font-size:12px;color:#666;">X feeds are best followed directly. Click the links above for live search and key accounts. Full aggregation requires API access.</p>';
  }

  loadFeeds();
});

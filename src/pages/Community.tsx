import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

interface Post {
  id: number;
  author: string;
  avatar: string;
  time: string;
  content: string;
  emoji: string;
  gradient: string;
  likes: number;
  comments: number;
  liked: boolean;
}

const INITIAL_POSTS: Post[] = [
  {
    id: 1,
    author: '橘子汽水',
    avatar: '🍊',
    time: '刚刚',
    content: '今天不想努力，于是允许自己在床上躺了一整个下午。醒来发现天还亮着，那一刻觉得：活着，其实不需要任何理由。',
    emoji: '🌿',
    gradient: 'from-amber-100 via-orange-100 to-rose-100',
    likes: 138,
    comments: 24,
    liked: false,
  },
  {
    id: 2,
    author: '慢半拍',
    avatar: '🐢',
    time: '3 小时前',
    content: '今天地铁挤到被撞了三次，换作以前我会很生气。但今天我只是看了窗外的云，数到 10 就到站了。原来我也可以这样温柔。',
    emoji: '☁️',
    gradient: 'from-sky-100 via-blue-100 to-indigo-100',
    likes: 89,
    comments: 15,
    liked: true,
  },
  {
    id: 3,
    author: '午夜小熊',
    avatar: '🐻',
    time: '6 小时前',
    content: '凌晨 2 点失眠，起来给自己泡了一杯温牛奶，看了半小时月亮。睡不着也没关系，我陪着自己。',
    emoji: '🌙',
    gradient: 'from-violet-100 via-purple-100 to-indigo-100',
    likes: 203,
    comments: 41,
    liked: false,
  },
  {
    id: 4,
    author: '青柠',
    avatar: '🍋',
    time: '昨天',
    content: '同事今天夸我"很乐观"，我笑了笑没说出口：我不是乐观，我只是允许自己偶尔难过，然后继续走。',
    emoji: '🌼',
    gradient: 'from-lime-100 via-green-100 to-emerald-100',
    likes: 56,
    comments: 9,
    liked: false,
  },
  {
    id: 5,
    author: '云朵',
    avatar: '☁️',
    time: '昨天',
    content: '今天又在厕所偷偷哭了 3 分钟。擦干眼泪出来时，阳光正好照到我。我跟自己说：「辛苦了，继续走。」',
    emoji: '☀️',
    gradient: 'from-yellow-100 via-amber-100 to-orange-100',
    likes: 312,
    comments: 78,
    liked: false,
  },
  {
    id: 6,
    author: '小鹿',
    avatar: '🦌',
    time: '2 天前',
    content: '学会拒绝后，生活反而轻松了。以前担心别人不开心，现在先问自己：「我想不想？」',
    emoji: '🛡',
    gradient: 'from-rose-100 via-pink-100 to-fuchsia-100',
    likes: 421,
    comments: 96,
    liked: false,
  },
];

export function Community() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [draft, setDraft] = useState('');
  const [showCompose, setShowCompose] = useState(false);

  // 进入时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggleLike = (id: number) => {
    setPosts(prev =>
      prev.map(p =>
        p.id === id
          ? { ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) }
          : p
      )
    );
  };

  const submitPost = () => {
    if (!draft.trim()) return;
    const newPost: Post = {
      id: Date.now(),
      author: '匿名的你',
      avatar: '🌸',
      time: '刚刚',
      content: draft.trim(),
      emoji: '🌷',
      gradient: 'from-rose-100 via-pink-100 to-fuchsia-100',
      likes: 0,
      comments: 0,
      liked: false,
    };
    setPosts([newPost, ...posts]);
    setDraft('');
    setShowCompose(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50/60 via-pink-50/40 to-violet-50/40 pb-24">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white px-6 pt-8 pb-4 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="p-2 -ml-2 text-textPrimary hover:bg-black/5 rounded-full transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex-1">
            <p className="text-xs text-textSecondary">温柔地交流</p>
            <h1 className="font-serif text-lg font-bold text-textPrimary">社群广场</h1>
          </div>
          <span className="text-3xl">🌸</span>
        </div>
      </header>

      {/* Community reminder */}
      <section className="px-6 mb-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-rose-200/60 via-pink-200/50 to-violet-200/50 rounded-2xl p-4 border border-white/80 shadow-sm"
        >
          <p className="text-xs text-textSecondary leading-relaxed font-serif">
            这里的每一条内容都是匿名的。请用你期待被对待的方式，对待其他每一个人。
          </p>
        </motion.div>
      </section>

      {/* Post feed */}
      <section className="px-6">
        <div className="space-y-4">
          {posts.map((post, i) => (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`bg-gradient-to-br ${post.gradient} rounded-3xl p-5 border border-white/80 shadow-sm`}
            >
              <header className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-white/60 flex items-center justify-center text-xl shadow-sm border border-white/80">
                  {post.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-800">{post.author}</p>
                  <p className="text-xs text-textSecondary">{post.time}</p>
                </div>
                <span className="text-2xl">{post.emoji}</span>
              </header>

              <p className="text-sm text-gray-800 leading-relaxed font-serif mb-4">
                {post.content}
              </p>

              <footer className="flex items-center gap-5 pt-2 border-t border-white/40">
                <button
                  onClick={() => toggleLike(post.id)}
                  className={`inline-flex items-center gap-1.5 text-xs font-medium transition-all ${
                    post.liked ? 'text-rose-500' : 'text-textSecondary hover:text-rose-400'
                  }`}
                >
                  <motion.span
                    key={post.liked ? 'y' : 'n'}
                    initial={{ scale: 1 }}
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 0.3 }}
                    className="text-lg"
                  >
                    {post.liked ? '❤️' : '🤍'}
                  </motion.span>
                  {post.likes}
                </button>

                <button className="inline-flex items-center gap-1.5 text-xs font-medium text-textSecondary hover:text-indigo-500 transition-colors">
                  <span className="text-lg">💬</span>
                  {post.comments}
                </button>

                <button className="ml-auto text-xs text-textSecondary hover:text-primary transition-colors">
                  拥抱一下
                </button>
              </footer>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Floating compose button */}
      <button
        onClick={() => setShowCompose(true)}
        className="fixed right-6 bottom-6 z-20 w-14 h-14 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 text-white shadow-lg shadow-rose-500/30 flex items-center justify-center text-2xl active:scale-95 transition-transform"
      >
        ✍️
      </button>

      {/* Compose modal */}
      {showCompose && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 flex items-end"
          onClick={() => setShowCompose(false)}
        >
          <motion.div
            initial={{ y: 300 }}
            animate={{ y: 0 }}
            exit={{ y: 300 }}
            onClick={e => e.stopPropagation()}
            className="bg-white rounded-t-3xl p-6 w-full max-w-full shadow-2xl"
          >
            <div className="w-12 h-1 bg-gray-200 rounded-full mx-auto mb-4" />

            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-200 to-pink-300 flex items-center justify-center text-base">
                🌸
              </div>
              <span className="text-xs text-textSecondary font-serif">匿名发布</span>
            </div>

            <textarea
              value={draft}
              onChange={e => setDraft(e.target.value)}
              placeholder="今天发生了什么小事，想分享给一个温柔的地方？"
              className="w-full h-36 bg-rose-50/30 rounded-2xl p-4 text-sm text-textPrimary placeholder:text-textSecondary/50 outline-none resize-none border border-rose-100 focus:border-rose-300 transition-colors font-serif"
            />

            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setShowCompose(false)}
                className="flex-1 py-3 rounded-2xl bg-gray-100 text-textSecondary text-sm font-medium"
              >
                取消
              </button>
              <button
                onClick={submitPost}
                disabled={!draft.trim()}
                className="flex-1 py-3 rounded-2xl bg-gradient-to-br from-rose-400 to-pink-500 text-white text-sm font-bold shadow-lg shadow-rose-500/20 disabled:opacity-50 disabled:shadow-none"
              >
                温柔地发送
              </button>
            </div>

            <p className="text-xs text-textSecondary/60 text-center mt-3 font-serif">
              发布即匿名 · 没有人能看到你的身份
            </p>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}

-- ============================================================
-- Kiwi瓜田 Database Schema
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- Tables
-- ============================================================

CREATE TABLE IF NOT EXISTS posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT,
  category TEXT NOT NULL CHECK (
    category IN ('food', 'housing', 'warning', 'checkin', 'tree-hollow', 'gossip', 'school')
  ),
  author_name TEXT NOT NULL,
  author_id TEXT NOT NULL,
  image_url TEXT,
  likes_count INTEGER DEFAULT 0 NOT NULL,
  comments_count INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  author_name TEXT NOT NULL,
  author_id TEXT NOT NULL,
  floor_number INTEGER NOT NULL DEFAULT 1,
  likes_count INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS post_likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE NOT NULL,
  author_id TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(post_id, author_id)
);

CREATE TABLE IF NOT EXISTS comment_likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  comment_id UUID REFERENCES comments(id) ON DELETE CASCADE NOT NULL,
  author_id TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(comment_id, author_id)
);

-- ============================================================
-- Indexes
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_posts_category ON posts(category);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_likes_count ON posts(likes_count DESC);
CREATE INDEX IF NOT EXISTS idx_comments_post_id ON comments(post_id);
CREATE INDEX IF NOT EXISTS idx_post_likes_post_author ON post_likes(post_id, author_id);

-- ============================================================
-- Auto-update updated_at trigger
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS posts_updated_at ON posts;
CREATE TRIGGER posts_updated_at
  BEFORE UPDATE ON posts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- Auto-increment comments_count trigger
-- ============================================================

CREATE OR REPLACE FUNCTION increment_post_comments_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE posts SET comments_count = comments_count + 1 WHERE id = NEW.post_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS after_comment_insert ON comments;
CREATE TRIGGER after_comment_insert
  AFTER INSERT ON comments
  FOR EACH ROW
  EXECUTE FUNCTION increment_post_comments_count();

-- ============================================================
-- RPC functions for likes
-- ============================================================

CREATE OR REPLACE FUNCTION increment_likes(row_id UUID, table_name TEXT)
RETURNS VOID AS $$
BEGIN
  IF table_name = 'posts' THEN
    UPDATE posts SET likes_count = likes_count + 1 WHERE id = row_id;
  ELSIF table_name = 'comments' THEN
    UPDATE comments SET likes_count = likes_count + 1 WHERE id = row_id;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION decrement_likes(row_id UUID, table_name TEXT)
RETURNS VOID AS $$
BEGIN
  IF table_name = 'posts' THEN
    UPDATE posts SET likes_count = GREATEST(likes_count - 1, 0) WHERE id = row_id;
  ELSIF table_name = 'comments' THEN
    UPDATE comments SET likes_count = GREATEST(likes_count - 1, 0) WHERE id = row_id;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- Row Level Security
-- ============================================================

ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE comment_likes ENABLE ROW LEVEL SECURITY;

-- Posts: public read and insert
DROP POLICY IF EXISTS "Public read posts" ON posts;
CREATE POLICY "Public read posts" ON posts FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public insert posts" ON posts;
CREATE POLICY "Public insert posts" ON posts FOR INSERT WITH CHECK (true);

-- Comments: public read and insert
DROP POLICY IF EXISTS "Public read comments" ON comments;
CREATE POLICY "Public read comments" ON comments FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public insert comments" ON comments;
CREATE POLICY "Public insert comments" ON comments FOR INSERT WITH CHECK (true);

-- Post likes: public CRUD
DROP POLICY IF EXISTS "Public read post_likes" ON post_likes;
CREATE POLICY "Public read post_likes" ON post_likes FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public insert post_likes" ON post_likes;
CREATE POLICY "Public insert post_likes" ON post_likes FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public delete post_likes" ON post_likes;
CREATE POLICY "Public delete post_likes" ON post_likes FOR DELETE USING (true);

-- Comment likes: public CRUD
DROP POLICY IF EXISTS "Public read comment_likes" ON comment_likes;
CREATE POLICY "Public read comment_likes" ON comment_likes FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public insert comment_likes" ON comment_likes;
CREATE POLICY "Public insert comment_likes" ON comment_likes FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public delete comment_likes" ON comment_likes;
CREATE POLICY "Public delete comment_likes" ON comment_likes FOR DELETE USING (true);

-- ============================================================
-- Storage bucket (run in Supabase Dashboard → Storage)
-- ============================================================
-- CREATE BUCKET post-images (public = true, file size limit = 5MB)
-- Policy: allow public read, allow authenticated+anon insert

-- ============================================================
-- Seed Data (Optional - for testing)
-- ============================================================

INSERT INTO posts (title, content, category, author_name, author_id, likes_count, comments_count)
VALUES
  (
    '奥克兰最好吃的奶茶店大盘点！',
    '在奥克兰待了两年，喝遍了大大小小的奶茶店，今天来分享一下我的心水推荐。第一名毫无疑问是Sky City附近那家，芋泥波波真的绝了！第二名是Queen St的那家，价格适中，量足！大家有什么推荐的也可以留言哦。',
    'food',
    '快乐的猕猴桃',
    'seed-user-1',
    42,
    8
  ),
  (
    '在奥克兰找到好房子了！分享一下经验',
    '找了整整两个月，终于找到满意的房子了！分享一些找房经验给大家：1. 提前一个月开始找，好房子被秒；2. 看房时注意检查采光和暖气；3. Trademe和Facebook Marketplace都要看；4. 押金最多4周，多于这个不合法。希望对大家有帮助！',
    'housing',
    '淡定的留学生',
    'seed-user-2',
    38,
    12
  ),
  (
    '【避雷】某中介坑了我押金，记录一下维权过程',
    '之前租了一间房，搬出去的时候中介无故扣押金说是地毯有污渍，但那个污渍在我入住之前就有了。最后通过Tenancy Tribunal成功追回了押金！流程：1. 联系Tenancy Services；2. 提交申请；3. 等待庭审。全程免费，大家遇到类似问题不要怕！',
    'warning',
    '坚强的打工人',
    'seed-user-3',
    95,
    23
  ),
  (
    '周末打卡Sky Tower！附360度全景照片',
    '终于上去了Sky Tower！360度的奥克兰真的太美了，天气好的时候可以看到很远。门票价格大概是NZD 32，学生有折扣记得带student ID！日落的时候最美，建议下午4-5点上去。',
    'checkin',
    '元气的猕猴桃',
    'seed-user-4',
    67,
    15
  ),
  (
    '深夜发帖：想家了怎么办',
    '今天特别想家，看到朋友圈妈妈做的饭忍不住哭了。在新西兰已经两年了，语言过了，学业过了，但就是那种孤独感没有消失过。有没有同感的朋友？你们都是怎么排解的？',
    'tree-hollow',
    '迷茫的游子',
    'seed-user-5',
    156,
    34
  ),
  (
    '听说UoA有人在图书馆睡着被保安发现了哈哈哈',
    '今天复习的时候旁边有个同学直接睡着了，然后保安来了以为有人晕倒，叫了好多人来，最后那个同学被叫醒说我只是睡着了哈哈哈。期末季大家都太累了！',
    'gossip',
    '好奇的奶茶控',
    'seed-user-6',
    88,
    19
  ),
  (
    'AUT vs UoA 到底哪个好？',
    '正在考虑读研究生，两所学校都录了我，有没有在读的同学分享一下各自的优缺点？我主要考虑的是商科方向。',
    'school',
    '迷糊的申请者',
    'seed-user-7',
    44,
    28
  ),
  (
    '基督城打卡必去！植物园真的美哭了',
    '这周末去了基督城，Christchurch Botanic Gardens真的超美！秋天的颜色太绝了，各种深红橙黄。而且完全免费！推荐大家一定要去，带上相机，随手一拍都是大片。',
    'checkin',
    '温柔的旅行者',
    'seed-user-8',
    73,
    11
  )
ON CONFLICT DO NOTHING;

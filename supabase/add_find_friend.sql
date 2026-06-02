-- ============================================================
-- 找共友功能 - 数据库更新
-- 在 Supabase Dashboard → SQL Editor 中运行此脚本
-- ============================================================

-- 1. 更新 category 字段的 CHECK 约束，允许 'find-friend'
ALTER TABLE posts DROP CONSTRAINT IF EXISTS posts_category_check;
ALTER TABLE posts ADD CONSTRAINT posts_category_check CHECK (
  category IN ('food', 'housing', 'warning', 'checkin', 'tree-hollow', 'gossip', 'school', 'find-friend')
);

-- 2. 添加 extra_data 列（存储兴趣、城市、联系方式）
ALTER TABLE posts ADD COLUMN IF NOT EXISTS extra_data JSONB DEFAULT NULL;

-- 验证
SELECT column_name, data_type FROM information_schema.columns
WHERE table_name = 'posts' AND column_name = 'extra_data';

export type Category = 'food' | 'housing' | 'warning' | 'checkin' | 'tree-hollow' | 'gossip' | 'school' | 'find-friend';

export interface CategoryConfig {
  id: Category;
  label: string;
  icon: string;
  color: string;
  bgColor: string;
  gradientFrom: string;
  gradientTo: string;
}

export const CATEGORIES: CategoryConfig[] = [
  {
    id: 'food',
    label: '美食',
    icon: '🍔',
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/20 border border-orange-500/30',
    gradientFrom: 'from-orange-500',
    gradientTo: 'to-red-500',
  },
  {
    id: 'housing',
    label: '租房',
    icon: '🏠',
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/20 border border-blue-500/30',
    gradientFrom: 'from-blue-500',
    gradientTo: 'to-cyan-500',
  },
  {
    id: 'warning',
    label: '避雷',
    icon: '⚡',
    color: 'text-red-400',
    bgColor: 'bg-red-500/20 border border-red-500/30',
    gradientFrom: 'from-red-500',
    gradientTo: 'to-pink-500',
  },
  {
    id: 'checkin',
    label: '打卡',
    icon: '📍',
    color: 'text-green-400',
    bgColor: 'bg-green-500/20 border border-green-500/30',
    gradientFrom: 'from-green-500',
    gradientTo: 'to-emerald-500',
  },
  {
    id: 'tree-hollow',
    label: '树洞',
    icon: '🌿',
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/20 border border-purple-500/30',
    gradientFrom: 'from-purple-500',
    gradientTo: 'to-violet-500',
  },
  {
    id: 'gossip',
    label: '八卦',
    icon: '💬',
    color: 'text-pink-400',
    bgColor: 'bg-pink-500/20 border border-pink-500/30',
    gradientFrom: 'from-pink-500',
    gradientTo: 'to-rose-500',
  },
  {
    id: 'school',
    label: '学校',
    icon: '📚',
    color: 'text-teal-400',
    bgColor: 'bg-teal-500/20 border border-teal-500/30',
    gradientFrom: 'from-teal-500',
    gradientTo: 'to-cyan-500',
  },
  {
    id: 'find-friend',
    label: '找共友',
    icon: '🤝',
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-500/20 border border-yellow-500/30',
    gradientFrom: 'from-yellow-500',
    gradientTo: 'to-amber-500',
  },
];

export function getCategoryConfig(id: string): CategoryConfig {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

export interface FindFriendExtra {
  interests?: string[];
  city?: string;
  contact?: string;
}

export interface Post {
  id: string;
  title: string;
  content: string | null;
  category: Category;
  author_name: string;
  author_id: string;           // 仅服务端使用，不传给客户端
  image_url: string | null;
  likes_count: number;
  comments_count: number;
  extra_data?: FindFriendExtra | null;
  created_at: string;
  updated_at: string;
}

// 传给客户端组件的精简类型，不含可追踪字段
export type PublicPost = Omit<Post, 'author_id'>;

export interface Comment {
  id: string;
  post_id: string;
  content: string;
  author_name: string;
  author_id: string;
  floor_number: number;
  likes_count: number;
  created_at: string;
}

export interface PostLike {
  id: string;
  post_id: string;
  author_id: string;
  created_at: string;
}

export interface CommentLike {
  id: string;
  comment_id: string;
  author_id: string;
  created_at: string;
}

export type ReportReason = '违规内容' | '广告spam' | '其他';

export interface Report {
  id: string;
  post_id: string;
  reason: ReportReason;
  reporter_id: string | null;
  created_at: string;
}

export interface ReportWithPost extends Report {
  posts: Pick<Post, 'id' | 'title' | 'category' | 'author_name' | 'created_at'> | null;
}

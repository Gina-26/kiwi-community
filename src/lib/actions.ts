'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { createServerSupabaseClient } from './supabase-server';
import { generateNickname, generateAuthorId } from './nicknames';
import type { Post, PublicPost, Comment, Category } from '@/types';

function toPublic(post: Post): PublicPost {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { author_id: _, ...pub } = post;
  return pub;
}

const PAGE_SIZE = 12;

async function getOrCreateAuthor(): Promise<{ author_id: string; author_name: string }> {
  const cookieStore = await cookies();
  let author_id = cookieStore.get('kiwi_author_id')?.value;
  let author_name = cookieStore.get('kiwi_author_name')?.value;

  if (!author_id || !author_name) {
    author_id = generateAuthorId();
    author_name = generateNickname();
    cookieStore.set('kiwi_author_id', author_id, {
      maxAge: 60 * 60 * 24 * 365,
      httpOnly: true,
      sameSite: 'lax',
    });
    cookieStore.set('kiwi_author_name', author_name, {
      maxAge: 60 * 60 * 24 * 365,
      httpOnly: false,
      sameSite: 'lax',
    });
  }

  return { author_id, author_name };
}

export async function getAuthorInfo(): Promise<{ author_id: string; author_name: string }> {
  const cookieStore = await cookies();
  const author_id = cookieStore.get('kiwi_author_id')?.value ?? '';
  const author_name = cookieStore.get('kiwi_author_name')?.value ?? '';
  return { author_id, author_name };
}

export async function getPosts({
  page = 0,
  category,
  sort = 'latest',
}: {
  page?: number;
  category?: string;
  sort?: 'latest' | 'hot';
}): Promise<{ posts: PublicPost[]; hasMore: boolean }> {
  const supabase = await createServerSupabaseClient();

  let query = supabase
    .from('posts')
    .select('*')
    .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);

  if (category) {
    query = query.eq('category', category);
  }

  if (sort === 'hot') {
    query = query.order('likes_count', { ascending: false }).order('created_at', { ascending: false });
  } else {
    query = query.order('created_at', { ascending: false });
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching posts:', error);
    return { posts: [], hasMore: false };
  }

  return {
    posts: ((data as Post[]) ?? []).map(toPublic),
    hasMore: (data?.length ?? 0) === PAGE_SIZE,
  };
}

export async function getPostById(id: string): Promise<PublicPost | null> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.from('posts').select('*').eq('id', id).single();

  if (error) return null;
  return toPublic(data as Post);
}

export async function getComments(postId: string): Promise<Comment[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('comments')
    .select('*')
    .eq('post_id', postId)
    .order('floor_number', { ascending: true });

  if (error) return [];
  return (data as Comment[]) ?? [];
}

export async function createPost(formData: FormData): Promise<void> {
  const supabase = await createServerSupabaseClient();
  const { author_id, author_name } = await getOrCreateAuthor();

  const title = (formData.get('title') as string)?.trim();
  const content = (formData.get('content') as string)?.trim() || null;
  const category = formData.get('category') as Category;
  const imageFile = formData.get('image') as File | null;

  if (!title || !category) {
    throw new Error('标题和分类不能为空');
  }

  let image_url: string | null = null;

  if (imageFile && imageFile.size > 0) {
    const fileExt = imageFile.name.split('.').pop();
    const fileName = `${author_id}-${Date.now()}.${fileExt}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('post-images')
      .upload(fileName, imageFile, { upsert: true });

    if (!uploadError && uploadData) {
      const { data: urlData } = supabase.storage.from('post-images').getPublicUrl(uploadData.path);
      image_url = urlData.publicUrl;
    }
  }

  // find-friend extra fields
  let extra_data = null;
  if (category === 'find-friend') {
    const interestsRaw = (formData.get('interests') as string)?.trim();
    const city = (formData.get('city') as string)?.trim() || null;
    const contact = (formData.get('contact') as string)?.trim() || null;
    const interests = interestsRaw
      ? interestsRaw.split(/[,，、\s]+/).map((s) => s.trim()).filter(Boolean)
      : [];
    extra_data = { interests, city, contact };
  }

  const { data, error } = await supabase
    .from('posts')
    .insert({
      title,
      content,
      category,
      author_name,
      author_id,
      image_url,
      likes_count: 0,
      comments_count: 0,
      ...(extra_data ? { extra_data } : {}),
    })
    .select()
    .single();

  if (error) {
    throw new Error('发帖失败，请重试');
  }

  revalidatePath('/');
  revalidatePath('/hot');
  revalidatePath(`/category/${category}`);
  redirect(`/post/${data.id}`);
}

export async function createComment(formData: FormData): Promise<{ success: boolean; error?: string }> {
  const supabase = await createServerSupabaseClient();
  const { author_id, author_name } = await getOrCreateAuthor();

  const post_id = formData.get('post_id') as string;
  const content = (formData.get('content') as string)?.trim();

  if (!content || !post_id) {
    return { success: false, error: '评论内容不能为空' };
  }

  const { data: existing } = await supabase
    .from('comments')
    .select('floor_number')
    .eq('post_id', post_id)
    .order('floor_number', { ascending: false })
    .limit(1)
    .single();

  const floor_number = (existing?.floor_number ?? 0) + 1;

  const { error } = await supabase.from('comments').insert({
    post_id,
    content,
    author_name,
    author_id,
    floor_number,
    likes_count: 0,
  });

  if (error) {
    return { success: false, error: '评论失败，请重试' };
  }

  revalidatePath(`/post/${post_id}`);
  return { success: true };
}

export async function togglePostLike(postId: string): Promise<{ liked: boolean; count: number }> {
  const supabase = await createServerSupabaseClient();
  const { author_id } = await getOrCreateAuthor();

  const { data: existing } = await supabase
    .from('post_likes')
    .select('id')
    .eq('post_id', postId)
    .eq('author_id', author_id)
    .single();

  if (existing) {
    await supabase.from('post_likes').delete().eq('post_id', postId).eq('author_id', author_id);
    await supabase.rpc('decrement_likes', { row_id: postId, table_name: 'posts' });

    const { data: post } = await supabase.from('posts').select('likes_count').eq('id', postId).single();
    revalidatePath(`/post/${postId}`);
    return { liked: false, count: post?.likes_count ?? 0 };
  } else {
    await supabase.from('post_likes').insert({ post_id: postId, author_id });
    await supabase.rpc('increment_likes', { row_id: postId, table_name: 'posts' });

    const { data: post } = await supabase.from('posts').select('likes_count').eq('id', postId).single();
    revalidatePath(`/post/${postId}`);
    return { liked: true, count: post?.likes_count ?? 0 };
  }
}

export async function checkPostLiked(postId: string): Promise<boolean> {
  const supabase = await createServerSupabaseClient();
  const { author_id } = await getAuthorInfo();

  if (!author_id) return false;

  const { data } = await supabase
    .from('post_likes')
    .select('id')
    .eq('post_id', postId)
    .eq('author_id', author_id)
    .single();

  return !!data;
}

export async function submitReport(postId: string, reason: string): Promise<void> {
  const supabase = await createServerSupabaseClient();
  const { author_id } = await getAuthorInfo();

  const { error } = await supabase.from('reports').insert({
    post_id: postId,
    reason,
    reporter_id: author_id || null,
  });

  if (error) throw new Error('举报失败');
}

export async function searchPosts(query: string): Promise<PublicPost[]> {
  if (!query.trim()) return [];

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .or(`title.ilike.%${query}%,content.ilike.%${query}%`)
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) return [];
  return ((data as Post[]) ?? []).map(toPublic);
}

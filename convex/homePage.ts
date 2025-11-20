import { query, mutation } from './_generated/server'
import { v } from 'convex/values'

// Get hot/latest post
export const getHotPost = query({
  handler: async (ctx) => {
    return await ctx.db
      .query('posts')
      .filter((q) =>
        q.and(
          q.eq(q.field('published'), true),
          q.eq(q.field('hot'), true)
        )
      )
      .first()
  },
})

// Get featured posts
export const getFeaturedPosts = query({
  handler: async (ctx) => {
    return await ctx.db
      .query('posts')
      .filter((q) =>
        q.and(
          q.eq(q.field('published'), true),
          q.eq(q.field('featured'), true)
        )
      )
      .order('desc')
      .take(6)
  },
})

// Get most visited posts
export const getMostVisitedPosts = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit || 5
    return await ctx.db
      .query('posts')
      .filter((q) => q.eq(q.field('published'), true))
      .order('desc')
      .take(100) // Get more to sort by views
      .then(posts =>
        posts
          .sort((a, b) => (b.views || 0) - (a.views || 0))
          .slice(0, limit)
      )
  },
})

// Search posts
export const searchPosts = query({
  args: { searchTerm: v.string() },
  handler: async (ctx, args) => {
    const allPosts = await ctx.db
      .query('posts')
      .filter((q) => q.eq(q.field('published'), true))
      .collect()

    if (!args.searchTerm) return allPosts

    const searchLower = args.searchTerm.toLowerCase()
    return allPosts.filter(post =>
      post.title.toLowerCase().includes(searchLower) ||
      post.content.toLowerCase().includes(searchLower)
    )
  },
})

// Increment view count
export const incrementViews = mutation({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const post = await ctx.db
      .query('posts')
      .withIndex('by_slug', (q) => q.eq('slug', args.slug))
      .first()

    if (post) {
      await ctx.db.patch(post._id, {
        views: (post.views || 0) + 1,
      })
    }
  },
})

// Toggle featured status
export const toggleFeatured = mutation({
  args: { id: v.id('posts') },
  handler: async (ctx, args) => {
    const post = await ctx.db.get(args.id)
    if (post) {
      await ctx.db.patch(args.id, {
        featured: !post.featured,
      })
    }
  },
})

// Toggle hot status
export const toggleHot = mutation({
  args: { id: v.id('posts') },
  handler: async (ctx, args) => {
    // First, remove hot from all other posts
    const allPosts = await ctx.db.query('posts').collect()
    for (const p of allPosts) {
      if (p.hot && p._id !== args.id) {
        await ctx.db.patch(p._id, { hot: false })
      }
    }

    // Toggle hot for this post
    const post = await ctx.db.get(args.id)
    if (post) {
      await ctx.db.patch(args.id, {
        hot: !post.hot,
      })
    }
  },
})

import { mutation, query } from './_generated/server'
import { v } from 'convex/values'

// Get all posts (for dashboard)
export const getAllPosts = query({
  handler: async (ctx) => {
    return await ctx.db.query('posts').order('desc').collect()
  },
})

// Get published posts (for blog home)
export const getPublishedPosts = query({
  handler: async (ctx) => {
    return await ctx.db
      .query('posts')
      .filter((q) => q.eq(q.field('published'), true))
      .order('desc')
      .collect()
  },
})

// Get post by slug
export const getPostBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('posts')
      .withIndex('by_slug', (q) => q.eq('slug', args.slug))
      .first()
  },
})

// Create or update post
export const savePost = mutation({
  args: {
    _id: v.optional(v.id('posts')),
    title: v.string(),
    slug: v.string(),
    content: v.string(),
    mainImage: v.optional(v.string()),
    headings: v.array(
      v.object({
        id: v.string(),
        text: v.string(),
        level: v.number(),
      })
    ),
    published: v.boolean(),
  },
  handler: async (ctx, args) => {
    const now = Date.now()

    if (args._id) {
      // Update existing post
      await ctx.db.patch(args._id, {
        title: args.title,
        slug: args.slug,
        content: args.content,
        mainImage: args.mainImage,
        headings: args.headings,
        published: args.published,
        updatedAt: now,
      })
      return args._id
    } else {
      // Create new post
      const postId = await ctx.db.insert('posts', {
        title: args.title,
        slug: args.slug,
        content: args.content,
        mainImage: args.mainImage,
        headings: args.headings,
        published: args.published,
        createdAt: now,
        updatedAt: now,
      })
      return postId
    }
  },
})

// Delete post
export const deletePost = mutation({
  args: { id: v.id('posts') },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id)
  },
})

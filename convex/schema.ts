import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export default defineSchema({
  users: defineTable({
    email: v.string(),
    passwordHash: v.string(),
    name: v.string(),
    role: v.string(), // 'admin'
  }).index('by_email', ['email']),

  posts: defineTable({
    title: v.string(),
    slug: v.string(),
    content: v.string(), // HTML from Tiptap
    mainImage: v.optional(v.string()), // URL or storage ID
    headings: v.array(
      v.object({
        id: v.string(),
        text: v.string(),
        level: v.number(), // 1, 2, 3
      })
    ),
    published: v.boolean(),
    featured: v.optional(v.boolean()), // For featured section
    hot: v.optional(v.boolean()), // For hot/latest highlight
    views: v.optional(v.number()), // View count for most visited
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index('by_slug', ['slug'])
    .index('by_featured', ['featured'])
    .index('by_hot', ['hot'])
    .index('by_views', ['views']),

  images: defineTable({
    storageId: v.id('_storage'),
    url: v.string(),
    postId: v.optional(v.id('posts')),
    uploadedAt: v.number(),
  }),
})

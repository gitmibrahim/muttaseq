import { mutation, query } from './_generated/server'
import { v } from 'convex/values'

// Generate upload URL
export const generateUploadUrl = mutation({
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl()
  },
})

// Save image metadata after upload
export const saveImage = mutation({
  args: {
    storageId: v.id('_storage'),
    postId: v.optional(v.id('posts')),
  },
  handler: async (ctx, args) => {
    const url = await ctx.storage.getUrl(args.storageId)
    if (!url) throw new Error('Failed to get image URL')

    const imageId = await ctx.db.insert('images', {
      storageId: args.storageId,
      url,
      postId: args.postId,
      uploadedAt: Date.now(),
    })

    return { imageId, url }
  },
})

// Get image URL by storage ID
export const getImageUrl = query({
  args: { storageId: v.id('_storage') },
  handler: async (ctx, args) => {
    return await ctx.storage.getUrl(args.storageId)
  },
})

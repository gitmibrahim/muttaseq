import { mutation, query } from './_generated/server'
import { v } from 'convex/values'

// Query to get user by email
export const getUserByEmail = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('users')
      .withIndex('by_email', (q) => q.eq('email', args.email))
      .first()
  },
})

// Query to verify login
export const verifyLogin = query({
  args: {
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query('users')
      .withIndex('by_email', (q) => q.eq('email', args.email))
      .first()

    if (!user) return null

    // In production, use proper password hashing (bcrypt, etc.)
    // For now, simple comparison
    if (user.passwordHash === args.password) {
      return {
        _id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
      }
    }

    return null
  },
})

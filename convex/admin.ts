import { internalMutation } from './_generated/server'
import { v } from 'convex/values'

// Internal function to create admin user
// Call this from Convex dashboard: npx convex run admin:createAdmin --email "admin@example.com" --password "yourpassword" --name "Admin"
export const createAdmin = internalMutation({
  args: {
    email: v.string(),
    password: v.string(),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    // Check if admin already exists
    const existing = await ctx.db
      .query('users')
      .withIndex('by_email', (q) => q.eq('email', args.email))
      .first()

    if (existing) {
      throw new Error('User with this email already exists')
    }

    // In production, hash the password properly
    const userId = await ctx.db.insert('users', {
      email: args.email,
      passwordHash: args.password, // Should be hashed in production
      name: args.name,
      role: 'admin',
    })

    return userId
  },
})

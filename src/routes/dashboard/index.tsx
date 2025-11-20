import { createFileRoute, Link } from '@tanstack/react-router'
import { useConvexQuery, useConvexMutation } from '@convex-dev/react-query'
import { api } from 'convex/_generated/api'
import { Plus, Edit, Trash2, Star, TrendingUp } from 'lucide-react'

export const Route = createFileRoute('/dashboard/')({
  component: DashboardHome,
})

function DashboardHome() {
  const posts = useConvexQuery(api.posts.getAllPosts, {})
  const deletePost = useConvexMutation(api.posts.deletePost)
  const toggleFeatured = useConvexMutation(api.homePage.toggleFeatured)
  const toggleHot = useConvexMutation(api.homePage.toggleHot)

  const handleDelete = async (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا المقال؟')) {
      await deletePost({ id: id as any })
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold">المقالات</h2>
        <Link
          to="/dashboard/create"
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
          search={{} as any}
        >
          <Plus className="h-5 w-5" />
          <span>مقال جديد</span>
        </Link>
      </div>

      {posts === undefined ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">جاري التحميل...</p>
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-12 border rounded-lg">
          <p className="text-muted-foreground mb-4">لا توجد مقالات بعد</p>
          <Link
            to="/dashboard/create"
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
            search={{} as any}
          >
            <Plus className="h-5 w-5" />
            <span>إنشاء أول مقال</span>
          </Link>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="text-right p-4 font-semibold">العنوان</th>
                <th className="text-right p-4 font-semibold">الحالة</th>
                <th className="text-right p-4 font-semibold">المشاهدات</th>
                <th className="text-right p-4 font-semibold">التاريخ</th>
                <th className="text-right p-4 font-semibold">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post._id} className="border-t hover:bg-muted/50">
                  <td className="p-4 font-medium">{post.title}</td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-1">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${post.published
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                          }`}
                      >
                        {post.published ? 'منشور' : 'مسودة'}
                      </span>
                      {post.featured && (
                        <span className="px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                          ⭐ مميز
                        </span>
                      )}
                      {post.hot && (
                        <span className="px-2 py-1 rounded-full text-xs bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                          🔥 ساخن
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-4 text-muted-foreground">
                    {(post.views || 0).toLocaleString('ar-EG')}
                  </td>
                  <td className="p-4 text-muted-foreground">
                    {new Date(post.createdAt).toLocaleDateString('ar-EG')}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleFeatured({ id: post._id })}
                        className={`p-2 rounded-lg transition-colors ${post.featured
                          ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                          : 'hover:bg-accent'
                          }`}
                        title="تبديل المميز"
                      >
                        <Star className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => toggleHot({ id: post._id })}
                        className={`p-2 rounded-lg transition-colors ${post.hot
                          ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                          : 'hover:bg-accent'
                          }`}
                        title="تبديل الساخن"
                      >
                        <TrendingUp className="h-4 w-4" />
                      </button>
                      <Link
                        to="/dashboard/create"
                        search={{ id: post._id as string }}
                        className="p-2 hover:bg-accent rounded-lg transition-colors"
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(post._id)}
                        className="p-2 hover:bg-destructive/10 text-destructive rounded-lg transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

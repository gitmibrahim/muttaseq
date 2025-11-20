import { createFileRoute, Link } from '@tanstack/react-router'
import { useConvexQuery } from '@convex-dev/react-query'
import { api } from 'convex/_generated/api'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Calendar, Star, Search } from 'lucide-react'
import { useState } from 'react'

export const Route = createFileRoute('/')({
  component: HomePage,
  head: () => ({
    meta: [
      {
        title: 'متسق - مدونة تربوية وطبية',
      },
      {
        name: 'description',
        content: 'مدونة متسق - مدونة تربوية وطبية تهتم بمشاركة المعرفة والخبرات في مجالات التقنية والطب',
      },
      // Open Graph tags
      {
        property: 'og:title',
        content: 'متسق - مدونة تربوية وطبية',
      },
      {
        property: 'og:description',
        content: 'مدونة تقنية وطبية تهتم بمشاركة المعرفة والخبرات في مجالات التقنية والطب',
      },
      {
        property: 'og:type',
        content: 'website',
      },
      {
        property: 'og:url',
        content: typeof window !== 'undefined' ? window.location.href : 'https://muttaseq.com',
      },
      {
        property: 'og:image',
        content: typeof window !== 'undefined'
          ? `${window.location.origin}/og-image.svg`
          : 'https://muttaseq.com/og-image.svg',
      },
      {
        property: 'og:image:width',
        content: '1200',
      },
      {
        property: 'og:image:height',
        content: '630',
      },
      {
        property: 'og:image:alt',
        content: 'متسق - مدونة تربوية وطبية',
      },
      // Twitter Card tags
      {
        name: 'twitter:card',
        content: 'summary_large_image',
      },
      {
        name: 'twitter:title',
        content: 'متسق - مدونة تربوية وطبية',
      },
      {
        name: 'twitter:description',
        content: 'مدونة تقنية وطبية تهتم بمشاركة المعرفة والخبرات في مجالات التقنية والطب',
      },
      {
        name: 'twitter:image',
        content: typeof window !== 'undefined'
          ? `${window.location.origin}/og-image.svg`
          : 'https://muttaseq.com/og-image.svg',
      },
      {
        name: 'twitter:image:alt',
        content: 'متسق - مدونة تربوية وطبية',
      },
    ],
  }),
})

function HomePage() {
  const [searchTerm, setSearchTerm] = useState('')
  const hotPost = useConvexQuery(api.homePage.getHotPost, {})
  const featuredPosts = useConvexQuery(api.homePage.getFeaturedPosts, {})
  const mostVisited = useConvexQuery(api.homePage.getMostVisitedPosts, { limit: 5 })
  const allPosts = useConvexQuery(api.homePage.searchPosts, { searchTerm })

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-3xl font-bold">متسق</h1>
          <ThemeToggle />
        </div>
      </header>

      {/* Hero Section */}
      <section className="border-b bg-gradient-to-b from-muted/50 to-background">
        <div className="container mx-auto px-4 py-12 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">مرحباً بك في متسق</h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            مدونة تقنية وطبية تهتم بمشاركة المعرفة والخبرات
          </p>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">
          {/* Main Content */}
          <div className="space-y-12">
            {/* Hot/Latest Article */}
            {hotPost && (
              <section>
                <Link
                  to="/posts/$slug"
                  params={{ slug: hotPost.slug }}
                  className="group block border-2 border-primary rounded-lg overflow-hidden hover:shadow-2xl transition-all bg-card"
                >
                  {hotPost.mainImage && (
                    <div className="aspect-[21/9] overflow-hidden">
                      <img
                        src={hotPost.mainImage}
                        alt={hotPost.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <h4 className="text-2xl md:text-3xl font-bold mb-3 group-hover:text-primary transition-colors">
                      {hotPost.title}
                    </h4>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <time>
                          {new Date(hotPost.createdAt).toLocaleDateString('ar-EG', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </time>
                      </div>
                      {hotPost.views && (
                        <span>{hotPost.views.toLocaleString('ar-EG')} مشاهدة</span>
                      )}
                    </div>
                  </div>
                </Link>
              </section>
            )}

            {/* Featured Articles */}
            {featuredPosts && featuredPosts.length > 0 && (
              <section>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {featuredPosts.map((post) => (
                    <Link
                      key={post._id}
                      to="/posts/$slug"
                      params={{ slug: post.slug }}
                      className="group border rounded-lg overflow-hidden hover:shadow-lg transition-all bg-card"
                    >
                      {post.mainImage && (
                        <div className="aspect-video overflow-hidden">
                          <img
                            src={post.mainImage}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      )}
                      <div className="p-4">
                        <h4 className="text-lg font-semibold mb-2 group-hover:text-primary transition-colors line-clamp-2">
                          {post.title}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          <time>
                            {new Date(post.createdAt).toLocaleDateString('ar-EG')}
                          </time>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* All Articles with Search */}
            <section>
              <div className="mb-6">
                <h3 className="text-2xl font-bold mb-4">جميع المقالات</h3>
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="ابحث في المقالات..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pr-10 pl-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
                  />
                </div>
              </div>

              {allPosts === undefined ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">جاري التحميل...</p>
                </div>
              ) : allPosts.length === 0 ? (
                <div className="text-center py-12 border rounded-lg">
                  <p className="text-muted-foreground">لا توجد نتائج</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {allPosts.map((post) => (
                    <Link
                      key={post._id}
                      to="/posts/$slug"
                      params={{ slug: post.slug }}
                      className="group border rounded-lg overflow-hidden hover:shadow-lg transition-all bg-card flex"
                    >
                      {post.mainImage && (
                        <div className="w-32 flex-shrink-0 overflow-hidden">
                          <img
                            src={post.mainImage}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      )}
                      <div className="p-4 flex-1">
                        <h4 className="font-semibold mb-2 group-hover:text-primary transition-colors line-clamp-2">
                          {post.title}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          <time>
                            {new Date(post.createdAt).toLocaleDateString('ar-EG')}
                          </time>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-8">
            {/* Most Visited */}
            {mostVisited && mostVisited.length > 0 && (
              <div className="border border-blue-200/30 dark:border-purple-500/20 rounded-2xl p-5 bg-gradient-to-br from-blue-50/50 via-purple-50/50 to-blue-50/50 dark:from-blue-950/20 dark:via-purple-950/20 dark:to-blue-950/20 backdrop-blur-md sticky top-24">
                <div className="flex items-center gap-3 mb-5 pb-4 border-b border-blue-200/30 dark:border-purple-500/20">
                  <div className="w-1 h-6 bg-gradient-to-b from-blue-400 via-purple-400 to-blue-400 rounded-full blur-[0.5px]"></div>
                  <h3 className="text-lg font-bold text-foreground">الأكثر مشاهدة</h3>
                </div>
                <div className="space-y-2">
                  {mostVisited.map((post) => (
                    <Link
                      key={post._id}
                      to="/posts/$slug"
                      params={{ slug: post.slug }}
                      className="group block"
                    >
                      <div className="p-2.5 rounded-xl hover:bg-gradient-to-r hover:from-blue-100/50 hover:to-purple-100/50 dark:hover:from-blue-900/20 dark:hover:to-purple-900/20 transition-all duration-300 group-hover:translate-x-[-2px]">
                        <h4 className="font-medium text-sm text-foreground/90 group-hover:text-foreground line-clamp-2 leading-relaxed">
                          <span className="inline-block pb-1 border-b-2" style={{
                            borderImage: 'linear-gradient(to right, rgb(96 165 250 / 0.6), rgb(192 132 252 / 0.6)) 1'
                          }}>
                            {post.title}
                          </span>
                        </h4>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t mt-20">
        <div className="container mx-auto px-4 py-8 text-center text-muted-foreground">
          <p>© 2025 متسق. جميع الحقوق محفوظة.</p>
        </div>
      </footer>
    </div>
  )
}

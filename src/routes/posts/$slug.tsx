import { createFileRoute, Link } from '@tanstack/react-router'
import { useConvexQuery } from '@convex-dev/react-query'
import { api } from 'convex/_generated/api'
import { ThemeToggle } from '@/components/ThemeToggle'
import { ArrowRight, Calendar } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useConvex } from 'convex/react'

export const Route = createFileRoute('/posts/$slug')({
  component: PostPage,
  head: ({ params }) => {
    const { slug } = params

    // Default meta tags - will be enhanced client-side when post data loads
    const defaultTitle = 'متسق - مدونة'
    const defaultDescription = 'مقال من مدونة متسق - مدونة تربوية وطبية'
    const defaultImage = '/og-image.svg'

    const articleUrl = typeof window !== 'undefined'
      ? window.location.href
      : `https://muttaseq.com/posts/${slug}`

    const fullImageUrl = typeof window !== 'undefined'
      ? `${window.location.origin}${defaultImage}`
      : `https://muttaseq.com${defaultImage}`

    return {
      meta: [
        {
          title: defaultTitle,
        },
        {
          name: 'description',
          content: defaultDescription,
        },
        // Open Graph tags
        {
          property: 'og:title',
          content: defaultTitle,
        },
        {
          property: 'og:description',
          content: defaultDescription,
        },
        {
          property: 'og:type',
          content: 'article',
        },
        {
          property: 'og:url',
          content: articleUrl,
        },
        {
          property: 'og:image',
          content: fullImageUrl,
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
          content: defaultTitle,
        },
        // Twitter Card tags
        {
          name: 'twitter:card',
          content: 'summary_large_image',
        },
        {
          name: 'twitter:title',
          content: defaultTitle,
        },
        {
          name: 'twitter:description',
          content: defaultDescription,
        },
        {
          name: 'twitter:image',
          content: fullImageUrl,
        },
        {
          name: 'twitter:image:alt',
          content: defaultTitle,
        },
      ],
    }
  },
})

function PostPage() {
  const { slug } = Route.useParams()
  const post = useConvexQuery(api.posts.getPostBySlug, { slug })
  const [activeHeading, setActiveHeading] = useState<string>('')
  const convex = useConvex()

  // Track view
  useEffect(() => {
    if (post && typeof window !== 'undefined') {
      convex.mutation(api.homePage.incrementViews, { slug })
    }
  }, [post, slug, convex])

  // Update meta tags dynamically when post loads
  useEffect(() => {
    if (!post || typeof document === 'undefined') return

    // Helper to update or create meta tag
    const updateMetaTag = (selector: string, content: string) => {
      let element = document.querySelector(selector)
      if (!element) {
        element = document.createElement('meta')
        const [attr, value] = selector.match(/\[(.*?)="(.*?)"\]/)?.slice(1, 3) || []
        if (attr && value) {
          element.setAttribute(attr, value)
          document.head.appendChild(element)
        }
      }
      element.setAttribute('content', content)
    }

    // Update title
    document.title = `${post.title} - متسق`

    // Extract description from content
    const getDescription = (htmlContent: string) => {
      const text = htmlContent.replace(/<[^>]*>/g, '').trim()
      return text.length > 160 ? text.substring(0, 157) + '...' : text
    }
    const description = getDescription(post.content)

    // Determine image URL
    const imageUrl = post.mainImage || '/og-image.svg'
    const fullImageUrl = imageUrl.startsWith('http')
      ? imageUrl
      : `${window.location.origin}${imageUrl}`

    // Update meta tags
    updateMetaTag('meta[name="description"]', description)
    updateMetaTag('meta[property="og:title"]', post.title)
    updateMetaTag('meta[property="og:description"]', description)
    updateMetaTag('meta[property="og:image"]', fullImageUrl)
    updateMetaTag('meta[property="og:image:alt"]', post.title)
    updateMetaTag('meta[property="og:url"]', window.location.href)
    updateMetaTag('meta[name="twitter:title"]', post.title)
    updateMetaTag('meta[name="twitter:description"]', description)
    updateMetaTag('meta[name="twitter:image"]', fullImageUrl)
    updateMetaTag('meta[name="twitter:image:alt"]', post.title)

    // Add published time if available
    if (post.createdAt) {
      updateMetaTag('meta[property="article:published_time"]', new Date(post.createdAt).toISOString())
    }
  }, [post])

  useEffect(() => {
    if (!post?.headings) return

    // Add IDs to headings in the rendered content
    const contentDiv = document.getElementById('article-content')
    if (!contentDiv) return

    const headingElements = contentDiv.querySelectorAll('h1, h2, h3, h4, h5, h6')
    headingElements.forEach((element, index) => {
      if (post.headings[index]) {
        element.id = post.headings[index].id
      }
    })

    // Set up intersection observer for active heading tracking
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveHeading(entry.target.id)
          }
        })
      },
      { rootMargin: '-100px 0px -80% 0px' }
    )

    post.headings.forEach((heading) => {
      const element = document.getElementById(heading.id)
      if (element) observer.observe(element)
    })

    return () => observer.disconnect()
  }, [post])

  if (post === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">جاري التحميل...</p>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">المقال غير موجود</h1>
          <Link to="/" className="text-primary hover:underline">
            العودة للرئيسية
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 hover:text-primary transition-colors">
            <ArrowRight className="h-5 w-5" />
            <span className="font-semibold">متسق</span>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_250px] gap-8">
          {/* Main Content */}
          <article className="max-w-3xl">
            {/* Post Header */}
            <header className="mb-8">
              <h1 className="text-4xl md:text-5xl font-bold mb-4">{post.title}</h1>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <time>
                  {new Date(post.createdAt).toLocaleDateString('ar-EG', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </time>
              </div>
            </header>

            {/* Main Image */}
            {post.mainImage && (
              <div className="mb-8 rounded-lg overflow-hidden">
                <img
                  src={post.mainImage}
                  alt={post.title}
                  className="w-full h-auto"
                />
              </div>
            )}

            {/* Content */}
            <div
              id="article-content"
              className="prose prose-lg dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </article>

          {/* Table of Contents Sidebar */}
          {post.headings && post.headings.length > 0 && (
            <aside className="hidden lg:block">
              <div className="sticky top-24 border rounded-lg p-4 bg-card">
                <h3 className="font-semibold mb-4 text-sm uppercase text-muted-foreground">
                  المحتويات
                </h3>
                <nav className="space-y-2">
                  {post.headings.map((heading) => (
                    <a
                      key={heading.id}
                      href={`#${heading.id}`}
                      className={`block text-sm transition-colors hover:text-primary ${activeHeading === heading.id
                        ? 'text-primary font-semibold'
                        : 'text-muted-foreground'
                        }`}
                      style={{
                        paddingRight: `${(heading.level - 1) * 12}px`,
                      }}
                    >
                      {heading.text}
                    </a>
                  ))}
                </nav>
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  )
}

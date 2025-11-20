import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useConvexQuery, useConvexMutation } from '@convex-dev/react-query'
import { api } from 'convex/_generated/api'
import { useForm } from '@tanstack/react-form'
import { Editor } from '@/components/Editor'
import { ImageUpload } from '@/components/ImageUpload'
import { useState, useEffect } from 'react'
import { Save } from 'lucide-react'

export const Route = createFileRoute('/dashboard/create')({
  component: CreatePostPage,
  validateSearch: (search: Record<string, unknown>) => {
    return {
      id: search.id as string | undefined,
    }
  },
})

function CreatePostPage() {
  const navigate = useNavigate()
  const { id } = Route.useSearch()
  const existingPost = useConvexQuery(
    api.posts.getPostBySlug,
    id ? { slug: id } : 'skip' as any
  )
  const savePost = useConvexMutation(api.posts.savePost)

  const [content, setContent] = useState('')
  const [headings, setHeadings] = useState<Array<{ id: string; text: string; level: number }>>([])
  const [isSaving, setIsSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)

  const form = useForm({
    defaultValues: {
      title: '',
      slug: '',
      mainImage: '',
      published: false,
      featured: false,
      hot: false,
    },
    onSubmit: async ({ value }) => {
      setIsSaving(true)
      try {
        await savePost({
          _id: id as any,
          title: value.title,
          slug: value.slug,
          content,
          mainImage: value.mainImage || undefined,
          headings,
          published: value.published,
          featured: value.featured,
          hot: value.hot,
        })
        setLastSaved(new Date())
        if (!id) {
          navigate({ to: '/dashboard' })
        }
      } catch (error) {
        console.error('Save failed:', error)
        alert('فشل حفظ المقال')
      } finally {
        setIsSaving(false)
      }
    },
  })

  // Auto-save every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (form.state.values.title && content) {
        form.handleSubmit()
      }
    }, 30000)

    return () => clearInterval(interval)
  }, [form.state.values.title, content])

  // Load existing post
  useEffect(() => {
    if (existingPost) {
      form.setFieldValue('title', existingPost.title)
      form.setFieldValue('slug', existingPost.slug)
      form.setFieldValue('mainImage', existingPost.mainImage || '')
      form.setFieldValue('published', existingPost.published)
      form.setFieldValue('featured', existingPost.featured || false)
      form.setFieldValue('hot', existingPost.hot || false)
      setContent(existingPost.content)
      setHeadings(existingPost.headings)
    }
  }, [existingPost])

  const handleEditorChange = (newContent: string, newHeadings: Array<{ id: string; text: string; level: number }>) => {
    setContent(newContent)
    setHeadings(newHeadings)
  }

  const handleImageUploaded = (url: string) => {
    // Insert image into editor
    const imgTag = `<img src="${url}" alt="صورة" />`
    setContent((prev) => prev + imgTag)
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold">
          {id ? 'تعديل المقال' : 'مقال جديد'}
        </h2>
        <div className="flex items-center gap-4">
          {lastSaved && (
            <span className="text-sm text-muted-foreground">
              آخر حفظ: {lastSaved.toLocaleTimeString('ar-EG')}
            </span>
          )}
          <button
            onClick={() => form.handleSubmit()}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{isSaving ? 'جاري الحفظ...' : 'حفظ'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">
        {/* Main Form */}
        <div className="space-y-6">
          <form.Field name="title">
            {(field) => (
              <div>
                <label className="block text-sm font-medium mb-2">العنوان</label>
                <input
                  type="text"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
                  placeholder="عنوان المقال..."
                />
              </div>
            )}
          </form.Field>

          <form.Field name="slug">
            {(field) => (
              <div>
                <label className="block text-sm font-medium mb-2">الرابط (Slug)</label>
                <input
                  type="text"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
                  placeholder="my-post-slug"
                  dir="ltr"
                />
              </div>
            )}
          </form.Field>

          <form.Field name="mainImage">
            {(field) => (
              <div>
                <label className="block text-sm font-medium mb-2">الصورة الرئيسية</label>
                <input
                  type="text"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
                  placeholder="رابط الصورة..."
                  dir="ltr"
                />
                {field.state.value && (
                  <img
                    src={field.state.value}
                    alt="Preview"
                    className="mt-2 w-full max-h-48 object-cover rounded-lg"
                  />
                )}
              </div>
            )}
          </form.Field>

          <div>
            <label className="block text-sm font-medium mb-2">المحتوى</label>
            <Editor content={content} onChange={handleEditorChange} />
          </div>

          <form.Field name="published">
            {(field) => (
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="published"
                  checked={field.state.value}
                  onChange={(e) => field.handleChange(e.target.checked)}
                  className="w-4 h-4"
                />
                <label htmlFor="published" className="text-sm font-medium cursor-pointer">
                  نشر المقال
                </label>
              </div>
            )}
          </form.Field>

          <form.Field name="featured">
            {(field) => (
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="featured"
                  checked={field.state.value}
                  onChange={(e) => field.handleChange(e.target.checked)}
                  className="w-4 h-4"
                />
                <label htmlFor="featured" className="text-sm font-medium cursor-pointer">
                  ⭐ مقال مميز (يظهر في قسم المميزة)
                </label>
              </div>
            )}
          </form.Field>

          <form.Field name="hot">
            {(field) => (
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="hot"
                  checked={field.state.value}
                  onChange={(e) => field.handleChange(e.target.checked)}
                  className="w-4 h-4"
                />
                <label htmlFor="hot" className="text-sm font-medium cursor-pointer">
                  🔥 مقال ساخن (يظهر في أعلى الصفحة)
                </label>
              </div>
            )}
          </form.Field>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          <ImageUpload
            onImageUploaded={(url) => {
              handleImageUploaded(url)
              if (!form.state.values.mainImage) {
                form.setFieldValue('mainImage', url)
              }
            }}
            postId={id}
          />

          {headings.length > 0 && (
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold mb-4">العناوين الفرعية</h3>
              <div className="space-y-2 text-sm">
                {headings.map((heading, idx) => (
                  <div
                    key={idx}
                    style={{ paddingRight: `${(heading.level - 1) * 12}px` }}
                    className="text-muted-foreground"
                  >
                    {heading.text}
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

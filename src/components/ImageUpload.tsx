import { useRef, useState } from 'react'
import { Upload, X, Image as ImageIcon } from 'lucide-react'
import { useConvexMutation } from '@convex-dev/react-query'
import { api } from 'convex/_generated/api'

interface ImageUploadProps {
  onImageUploaded: (url: string) => void
  postId?: string
}

export function ImageUpload({ onImageUploaded, postId }: ImageUploadProps) {
  const [uploadedImages, setUploadedImages] = useState<Array<{ url: string; id: string }>>([])
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const generateUploadUrl = useConvexMutation(api.images.generateUploadUrl)
  const saveImage = useConvexMutation(api.images.saveImage)

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      // Get upload URL
      const uploadUrl = await generateUploadUrl()

      // Upload file
      const result = await fetch(uploadUrl, {
        method: 'POST',
        headers: { 'Content-Type': file.type },
        body: file,
      })

      const { storageId } = await result.json()

      // Save image metadata
      const { url, imageId } = await saveImage({
        storageId,
        postId: postId as any,
      })

      setUploadedImages((prev) => [...prev, { url, id: imageId }])
    } catch (error) {
      console.error('Upload failed:', error)
      alert('فشل رفع الصورة')
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const copyImageUrl = (url: string) => {
    navigator.clipboard.writeText(url)
    onImageUploaded(url)
    alert('تم نسخ رابط الصورة!')
  }

  return (
    <div className="border rounded-lg p-4 space-y-4">
      <h3 className="font-semibold text-lg">رفع الصور</h3>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={uploading}
        className="w-full flex items-center justify-center gap-2 p-3 border-2 border-dashed rounded-lg hover:bg-accent transition-colors disabled:opacity-50"
      >
        {uploading ? (
          <span>جاري الرفع...</span>
        ) : (
          <>
            <Upload className="h-5 w-5" />
            <span>اختر صورة</span>
          </>
        )}
      </button>

      {uploadedImages.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">الصور المرفوعة:</p>
          {uploadedImages.map((img) => (
            <div
              key={img.id}
              className="relative group border rounded-lg overflow-hidden"
            >
              <img
                src={img.url}
                alt="Uploaded"
                className="w-full h-32 object-cover"
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => copyImageUrl(img.url)}
                  className="p-2 bg-white rounded-lg hover:bg-gray-100"
                >
                  <ImageIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

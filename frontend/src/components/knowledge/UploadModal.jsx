import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import { knowledgeService } from '@/services/knowledgeService'
import { formatFileSize } from '@/utils/formatters'
import { cn } from '@/utils/helpers'
import toast from 'react-hot-toast'

export default function UploadModal({ open, onClose, onSuccess }) {
  const [file, setFile] = useState(null)
  const [progress, setProgress] = useState(0)
  const [uploading, setUploading] = useState(false)

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles[0]) setFile(acceptedFiles[0])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'text/plain': ['.txt'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] },
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024,
  })

  const handleUpload = async () => {
    if (!file) return
    setUploading(true)
    setProgress(0)
    try {
      const result = await knowledgeService.upload(file, setProgress)
      toast.success(`"${file.name}" indexed successfully!`)
      onSuccess?.(result)
      onClose()
      setFile(null)
    } catch {
      // interceptor handles toast
    } finally {
      setUploading(false)
      setProgress(0)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Upload Knowledge Document" size="md">
      <div className="space-y-4">
        <div
          {...getRootProps()}
          className={cn(
            'border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors',
            isDragActive ? 'border-brand-500 bg-brand-500/10' : 'border-slate-700 hover:border-slate-500'
          )}
        >
          <input {...getInputProps()} />
          <div className="text-3xl mb-2">📄</div>
          {file ? (
            <div>
              <p className="text-sm font-medium text-slate-200">{file.name}</p>
              <p className="text-xs text-slate-400">{formatFileSize(file.size)}</p>
            </div>
          ) : (
            <div>
              <p className="text-sm text-slate-300">Drop a file here, or click to browse</p>
              <p className="text-xs text-slate-500 mt-1">PDF, TXT, DOCX — up to 20MB</p>
            </div>
          )}
        </div>

        {uploading && (
          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>Uploading & indexing...</span>
              <span>{progress}%</span>
            </div>
            <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full bg-brand-500 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose} disabled={uploading}>Cancel</Button>
          <Button onClick={handleUpload} disabled={!file || uploading} loading={uploading}>
            Upload & Index
          </Button>
        </div>
      </div>
    </Modal>
  )
}

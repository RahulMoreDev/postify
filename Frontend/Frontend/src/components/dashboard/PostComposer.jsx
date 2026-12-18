import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import ProfileAvatar from '../ProfileAvatar.jsx'
import { prepareImageForUpload } from '../../services/imageProcessing.js'

const MAX_IMAGE_SIZE = 10 * 1024 * 1024

export default function PostComposer({ onCreate, submitting }) {
  const [caption, setCaption] = useState('')
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [status, setStatus] = useState('published')
  const [cropRatio, setCropRatio] = useState('original')
  const [scheduledAt, setScheduledAt] = useState('')
  const [error, setError] = useState('')
  const [isPreparing, setIsPreparing] = useState(false)
  const fileInput = useRef(null)
  const previewRef = useRef('')
  const [minimumScheduleTime] = useState(() => (
    new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)
  ))

  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    }
  }, [])

  function chooseFile(selectedFile) {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    previewRef.current = selectedFile ? URL.createObjectURL(selectedFile) : ''
    setPreviewUrl(previewRef.current)
    setFile(selectedFile)
  }

  function handleFileChange(event) {
    const selectedFile = event.target.files?.[0] ?? null
    setError('')
    if (selectedFile && !selectedFile.type.startsWith('image/')) {
      chooseFile(null)
      setError('Choose an image file to continue.')
      event.target.value = ''
      return
    }
    if (selectedFile && selectedFile.size > MAX_IMAGE_SIZE) {
      chooseFile(null)
      setError('Your image must be smaller than 10 MB.')
      event.target.value = ''
      return
    }
    chooseFile(selectedFile)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (!caption.trim()) {
      setError('Add a caption before saving your post.')
      return
    }
    if (status === 'scheduled' && (!scheduledAt || new Date(scheduledAt) <= new Date())) {
      setError('Choose a future date and time for your post.')
      return
    }

    try {
      setIsPreparing(true)
      const uploadFile = await prepareImageForUpload(file, cropRatio)
      await onCreate({ file: uploadFile, caption: caption.trim(), status, scheduledAt })
      setCaption('')
      chooseFile(null)
      setCropRatio('original')
      setScheduledAt('')
      setStatus('published')
      if (fileInput.current) fileInput.current.value = ''
    } catch (requestError) {
      setError(requestError.message || 'Your post could not be saved.')
    } finally {
      setIsPreparing(false)
    }
  }

  const isBusy = submitting || isPreparing

  return (
    <form className="composer-card" onSubmit={handleSubmit}>
      <div className="composer-topline">
        <ProfileAvatar className="profile-avatar composer-avatar" alt="" />
        <label className="sr-only" htmlFor="post-caption">Write a caption</label>
        <textarea
          id="post-caption"
          value={caption}
          onChange={(event) => setCaption(event.target.value)}
          placeholder="Share something... add a caption, hashtags, and your best image"
          maxLength={500}
          rows={2}
        />
      </div>

      {previewUrl && (
        <>
          <div className="composer-preview-wrap" style={cropRatio === 'original' ? undefined : { aspectRatio: cropRatio }}>
            <img
              className="composer-preview"
              src={previewUrl}
              alt="Selected post preview"
              style={cropRatio === 'original' ? undefined : { height: '100%', objectFit: 'cover' }}
            />
            <button className="preview-remove" type="button" aria-label="Remove selected image" onClick={() => {
              chooseFile(null)
              setCropRatio('original')
              if (fileInput.current) fileInput.current.value = ''
            }}>
              <Icon name="close" size={15} />
            </button>
          </div>
          <label className="image-crop-control">
            Crop image
            <select aria-label="Image crop ratio" value={cropRatio} onChange={(event) => setCropRatio(event.target.value)}>
              <option value="original">Original</option>
              <option value="1">Square</option>
              <option value="0.8">Portrait (4:5)</option>
              <option value="1.7777778">Landscape (16:9)</option>
            </select>
          </label>
        </>
      )}

      {status === 'scheduled' && (
        <label className="schedule-input">
          <Icon name="calendar" size={15} />
          <span>Publish on</span>
          <input
            aria-label="Scheduled date and time"
            type="datetime-local"
            value={scheduledAt}
            min={minimumScheduleTime}
            onChange={(event) => setScheduledAt(event.target.value)}
            required
          />
        </label>
      )}

      {error && <p className="composer-error" role="alert">{error}</p>}

      <div className="composer-actions">
        <div className="composer-tools">
          <button type="button" className={`composer-tool${file ? ' selected' : ''}`} onClick={() => fileInput.current?.click()}>
            <Icon name="image" size={15} /> Photo
          </button>
          <input
            ref={fileInput}
            className="sr-only"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
          />
          <span className="composer-char-count">{caption.length}/500</span>
        </div>
        <div className="composer-publish-actions">
          <select aria-label="Post status" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="published">Publish now</option>
            <option value="draft">Save draft</option>
            <option value="scheduled">Schedule</option>
          </select>
          <button className="publish-button" type="submit" disabled={isBusy}>
            <Icon name={status === 'scheduled' ? 'calendar' : 'send'} size={14} />
            {isPreparing ? 'Preparing image...' : submitting ? 'Saving...' : status === 'draft' ? 'Save draft' : status === 'scheduled' ? 'Schedule post' : 'Publish post'}
          </button>
        </div>
      </div>
    </form>
  )
}

import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createPost } from '../services/posts.js'
import { prepareImageForUpload } from '../services/imageProcessing.js'

const MAX_IMAGE_SIZE = 10 * 1024 * 1024

export default function CreatePost() {
  const navigate = useNavigate()
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [cropRatio, setCropRatio] = useState('original')
  const [caption, setCaption] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const previewRef = useRef('')

  useEffect(() => () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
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
    if (!caption.trim()) {
      setError('Add a caption before publishing your post.')
      return
    }

    setError('')
    setIsSubmitting(true)
    try {
      const uploadFile = await prepareImageForUpload(file, cropRatio)
      await createPost({ file: uploadFile, caption: caption.trim() })
      navigate('/feed')
    } catch (requestError) {
      setError(requestError.message || 'Could not connect to the server. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="create-page">
      <div className="page-intro">
        <p className="eyebrow">MAKE A MOMENT</p>
        <h1>Create a post<span>.</span></h1>
        <p className="intro-copy">A photo, a thought, and a little piece of your day.</p>
      </div>

      <form className="post-form" onSubmit={handleSubmit}>
        <div className="form-section">
          <div className="section-heading">
            <span className="step-number">01</span>
            <div><h2>Choose your image</h2><p>Bring a moment into focus.</p></div>
          </div>
          <label className={`upload-area${previewUrl ? ' has-image' : ''}`} htmlFor="post-image">
            {previewUrl ? (
              <>
                <img
                  className="image-preview"
                  src={previewUrl}
                  alt="Selected image preview"
                  style={cropRatio === 'original' ? undefined : { aspectRatio: cropRatio, objectFit: 'cover' }}
                />
                <span className="change-image">Change image</span>
              </>
            ) : (
              <span className="upload-prompt">
                <span className="upload-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 15v4h14v-4" /></svg>
                </span>
                <strong>Drop an image here, or <span>browse</span></strong>
                <small>JPG, PNG, GIF or WEBP · up to 10 MB</small>
              </span>
            )}
            <input id="post-image" name="image" type="file" accept="image/*" onChange={handleFileChange} />
          </label>
          {previewUrl && (
            <label className="image-crop-control">
              Crop image
              <select aria-label="Image crop ratio" value={cropRatio} onChange={(event) => setCropRatio(event.target.value)}>
                <option value="original">Original</option>
                <option value="1">Square</option>
                <option value="0.8">Portrait (4:5)</option>
                <option value="1.7777778">Landscape (16:9)</option>
              </select>
            </label>
          )}
        </div>

        <div className="form-section caption-section">
          <div className="section-heading">
            <span className="step-number">02</span>
            <div><h2>Add a caption</h2><p>What would you like to say?</p></div>
          </div>
          <textarea
            id="caption"
            name="caption"
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            placeholder="Write a caption..."
            maxLength={500}
            required
            rows={4}
          />
          <div className="caption-meta"><span>Keep it yours.</span><span>{caption.length}/500</span></div>
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}

        <div className="form-actions">
          <span className="privacy-note">Shared with everyone</span>
          <button className="publish-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Preparing and publishing...' : 'Publish post'}
            {!isSubmitting && <span aria-hidden="true">↗</span>}
          </button>
        </div>
      </form>
    </section>
  )
}

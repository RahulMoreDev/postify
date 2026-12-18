const DEFAULT_API_URL = import.meta.env.DEV ? '/api' : 'https://postifyi-backend.vercel.app'
const API_URL = (import.meta.env.VITE_API_URL?.trim() || DEFAULT_API_URL).replace(/\/+$/, '')

export function getPostDate(post) {
  if (post?.createdAt) {
    const date = new Date(post.createdAt)
    if (!Number.isNaN(date.getTime())) return date
  }
  if (typeof post?._id === 'string' && /^[a-f\d]{24}$/i.test(post._id)) {
    return new Date(Number.parseInt(post._id.slice(0, 8), 16) * 1000)
  }
  return null
}

async function readResponse(response) {
  let result
  try {
    result = await response.json()
  } catch {
    throw new Error(response.ok
      ? 'The server returned an invalid response.'
      : `The request failed (HTTP ${response.status}).`)
  }

  if (!response.ok) {
    throw new Error(result?.message || 'The request could not be completed.')
  }

  return result
}

export async function getPosts(signal) {
  const response = await fetch(`${API_URL}/get-posts`, { signal })
  const result = await readResponse(response)
  if (!Array.isArray(result.posts)) {
    throw new Error('The server returned an invalid posts list.')
  }
  return result.posts
}

export async function createPost({ file, caption, status = 'published', scheduledAt }) {
  const formData = new FormData()
  if (file) formData.append('image', file)
  formData.append('caption', caption)
  formData.append('status', status)
  if (status === 'scheduled' && scheduledAt) {
    const date = new Date(scheduledAt)
    if (Number.isNaN(date.getTime())) {
      throw new Error('Choose a valid date and time for your post.')
    }
    formData.append('scheduledAt', date.toISOString())
  }

  const response = await fetch(`${API_URL}/create-post`, {
    method: 'POST',
    body: formData,
  })
  const result = await readResponse(response)
  if (!result.post || typeof result.post !== 'object') {
    throw new Error('The server returned an invalid post.')
  }
  return result.post
}

export async function deletePost(postId) {
  const response = await fetch(`${API_URL}/posts/${encodeURIComponent(postId)}`, {
    method: 'DELETE',
  })
  return readResponse(response)
}

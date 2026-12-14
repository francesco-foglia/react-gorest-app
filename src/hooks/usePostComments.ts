import { useCallback, useState } from 'react'
import { api } from '../api/client'
import type { Comment, NewComment } from '../api/types'
import { useSnackbar } from './useSnackbar'

const CLOSE_DELAY_MS = 300

/**
 * State of the comments panel, of which at most one is open per page.
 * When `closeOn` changes (e.g. a new page of posts is loaded) the panel is closed.
 */
export function usePostComments(closeOn?: unknown) {
  const { show } = useSnackbar()
  const [selectedPostId, setSelectedPostId] = useState<number | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const [lastCloseOn, setLastCloseOn] = useState(closeOn)
  if (lastCloseOn !== closeOn) {
    setLastCloseOn(closeOn)
    setIsOpen(false)
  }

  const open = useCallback(
    async (postId: number) => {
      setLoading(true)
      setSelectedPostId(postId)
      try {
        const { data } = await api.get<Comment[]>(`posts/${postId}/comments`)
        setComments(data)
        setIsOpen(true)
      } catch {
        show('Error getting comments')
      } finally {
        setLoading(false)
      }
    },
    [show],
  )

  const close = useCallback(() => {
    setLoading(true)
    setTimeout(() => {
      setIsOpen(false)
      setLoading(false)
    }, CLOSE_DELAY_MS)
  }, [])

  const addComment = useCallback(
    async (postId: number, comment: NewComment) => {
      try {
        await api.post(`posts/${postId}/comments`, comment)
      } catch {
        show('Error adding comment')
        return false
      }
      show('Comment added successfully')
      await open(postId)
      return true
    },
    [open, show],
  )

  const isOpenFor = (postId: number) => isOpen && selectedPostId === postId

  return { comments, isOpen, loading, open, close, addComment, isOpenFor }
}

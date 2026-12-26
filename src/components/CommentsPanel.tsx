import CloseIcon from '@mui/icons-material/Close'
import IconButton from '@mui/material/IconButton'
import type { ReactNode } from 'react'
import type { Comment, NewComment } from '../api/types'
import { CommentForm } from './CommentForm'
import { Comments } from './Comments'
import { FormAccordion } from './FormAccordion'

interface CommentsPanelProps {
  comments: Comment[]
  onClose: () => void
  onAddComment: (comment: NewComment) => Promise<boolean>
  extraForms?: ReactNode
}

export function CommentsPanel({ comments, onClose, onAddComment, extraForms }: CommentsPanelProps) {
  return (
    <div className="px-4 pb-4">
      <div className="flex justify-end mb-2">
        <IconButton aria-label="Close comments" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </div>

      <div className="max-w-2xl mb-6">
        {extraForms}
        <FormAccordion title="Add Comment">
          <CommentForm onSubmit={onAddComment} />
        </FormAccordion>
      </div>

      <Comments comments={comments} />
    </div>
  )
}

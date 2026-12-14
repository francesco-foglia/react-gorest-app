import CloseIcon from '@mui/icons-material/Close'
import type { ReactNode } from 'react'
import type { Comment, NewComment } from '../api/types'
import { CommentForm } from './CommentForm'
import { Comments } from './Comments'
import { FormAccordion } from './FormAccordion'

interface CommentsPanelProps {
  className: string
  comments: Comment[]
  onClose: () => void
  onAddComment: (comment: NewComment) => Promise<boolean>
  extraForms?: ReactNode
}

export function CommentsPanel({ className, comments, onClose, onAddComment, extraForms }: CommentsPanelProps) {
  return (
    <div className={`${className} relative`}>
      <div className="absolute top-[12px] left-[calc(100%-48px)] lg:left-[calc(50%-48px)] z-[1]">
        <button type="button" aria-label="Close comments" onClick={onClose} className="flex">
          <CloseIcon className="bg-[#c2185b] text-white rounded cursor-pointer" />
        </button>
      </div>

      <div className="w-full lg:w-1/2 mb-10">
        {extraForms}
        <FormAccordion title="Add Comment">
          <CommentForm onSubmit={onAddComment} />
        </FormAccordion>
      </div>

      <Comments comments={comments} />
    </div>
  )
}

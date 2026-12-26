import AddIcon from '@mui/icons-material/Add'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { useState, type FormEvent } from 'react'
import type { NewComment } from '../api/types'
import { isValidEmail } from '../utils/validation'

const EMPTY_COMMENT: NewComment = { name: '', email: '', body: '' }

interface CommentFormProps {
  onSubmit: (comment: NewComment) => Promise<boolean>
}

export function CommentForm({ onSubmit }: CommentFormProps) {
  const [comment, setComment] = useState<NewComment>(EMPTY_COMMENT)
  const [submitting, setSubmitting] = useState(false)
  const emailInvalid = comment.email !== '' && !isValidEmail(comment.email)
  const isValid = comment.name !== '' && comment.body !== '' && comment.email !== '' && !emailInvalid

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!isValid || submitting) return
    setSubmitting(true)
    if (await onSubmit(comment)) {
      setComment(EMPTY_COMMENT)
    }
    setSubmitting(false)
  }

  return (
    <Stack component="form" spacing={2} onSubmit={handleSubmit} noValidate>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField
          fullWidth
          label="Name"
          required
          value={comment.name}
          onChange={(event) => setComment({ ...comment, name: event.target.value })}
        />
        <TextField
          fullWidth
          label="Email"
          type="email"
          required
          error={emailInvalid}
          value={comment.email}
          onChange={(event) => setComment({ ...comment, email: event.target.value })}
        />
      </Stack>
      <TextField
        label="Comment"
        required
        multiline
        minRows={3}
        value={comment.body}
        onChange={(event) => setComment({ ...comment, body: event.target.value })}
      />
      <Button
        type="submit"
        variant="contained"
        startIcon={<AddIcon />}
        disabled={!isValid || submitting}
        className="self-start"
      >
        Add comment
      </Button>
    </Stack>
  )
}

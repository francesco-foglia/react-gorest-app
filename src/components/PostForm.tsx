import AddIcon from '@mui/icons-material/Add'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { useState, type FormEvent } from 'react'
import type { NewPost } from '../api/types'

const EMPTY_POST: NewPost = { title: '', body: '' }

interface PostFormProps {
  onSubmit: (post: NewPost) => Promise<boolean>
}

export function PostForm({ onSubmit }: PostFormProps) {
  const [post, setPost] = useState<NewPost>(EMPTY_POST)
  const [submitting, setSubmitting] = useState(false)
  const isValid = post.title !== '' && post.body !== ''

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!isValid || submitting) return
    setSubmitting(true)
    if (await onSubmit(post)) {
      setPost(EMPTY_POST)
    }
    setSubmitting(false)
  }

  return (
    <Stack component="form" spacing={2} onSubmit={handleSubmit} noValidate>
      <TextField
        label="Title"
        required
        value={post.title}
        onChange={(event) => setPost({ ...post, title: event.target.value })}
      />
      <TextField
        label="Text"
        required
        multiline
        minRows={3}
        value={post.body}
        onChange={(event) => setPost({ ...post, body: event.target.value })}
      />
      <Button
        type="submit"
        variant="contained"
        startIcon={<AddIcon />}
        disabled={!isValid || submitting}
        className="self-start"
      >
        Add post
      </Button>
    </Stack>
  )
}

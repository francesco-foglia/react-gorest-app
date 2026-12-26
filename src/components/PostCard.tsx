import CommentIcon from '@mui/icons-material/Comment'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardActions from '@mui/material/CardActions'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'
import type { Post } from '../api/types'

interface PostCardProps {
  post: Post
  titleComponent: 'h2' | 'h3'
  commentsDisabled: boolean
  onShowComments: () => void
  children?: ReactNode
}

export function PostCard({ post, titleComponent, commentsDisabled, onShowComments, children }: PostCardProps) {
  return (
    <Card variant="outlined">
      <CardContent component="article">
        <Typography variant="h6" component={titleComponent} gutterBottom>
          {post.title}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {post.body}
        </Typography>
      </CardContent>
      <CardActions>
        <Button startIcon={<CommentIcon />} disabled={commentsDisabled} onClick={onShowComments}>
          Show comments
        </Button>
      </CardActions>
      {children}
    </Card>
  )
}

import Container from '@mui/material/Container'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Fragment, useState } from 'react'
import { useParams } from 'react-router'
import { api } from '../api/client'
import type { NewPost, Post, User } from '../api/types'
import { CommentsPanel } from '../components/CommentsPanel'
import { PostCard } from '../components/PostCard'
import { PostForm } from '../components/PostForm'
import { Spinner } from '../components/Spinner'
import { useApiGet } from '../hooks/useApiGet'
import { usePostComments } from '../hooks/usePostComments'
import { useSnackbar } from '../hooks/useSnackbar'

const USER_FIELDS = [
  ['id', 'ID'],
  ['name', 'Name'],
  ['email', 'Email'],
  ['gender', 'Gender'],
  ['status', 'Status'],
] as const satisfies ReadonlyArray<readonly [keyof User, string]>

export default function UserPage() {
  const { id = '' } = useParams()
  const { show } = useSnackbar()
  const [postsReloadKey, setPostsReloadKey] = useState(0)

  const userRequest = useApiGet<User>(`users/${id}`, 'Error getting user')
  const postsRequest = useApiGet<Post[]>(`users/${id}/posts`, 'Error getting posts', postsReloadKey)
  const comments = usePostComments()

  const user = userRequest.response?.data
  const posts = postsRequest.response?.data ?? []
  const noPosts = !postsRequest.loading && postsRequest.response !== null && posts.length === 0

  const handleAddPost = async (post: NewPost) => {
    if (!user) return false
    try {
      await api.post(`users/${user.id}/posts`, post)
    } catch {
      show('Error adding post')
      return false
    }
    show('Post added successfully')
    setPostsReloadKey((key) => key + 1)
    return true
  }

  return (
    <Container component="main" maxWidth="xl" className="py-8">
      <Typography variant="h4" component="h1" gutterBottom>
        User
      </Typography>

      {user && (
        <>
          <div className="grid lg:grid-cols-2 items-start gap-4 mb-8">
            <Paper className="p-4">
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3">
                {USER_FIELDS.map(([field, label]) => (
                  <Fragment key={field}>
                    <Typography component="dt" sx={{ color: 'text.secondary' }}>
                      {label}
                    </Typography>
                    <Typography component="dd" className="wrap-anywhere">
                      {user[field]}
                    </Typography>
                  </Fragment>
                ))}
              </dl>
            </Paper>

            <Paper className="p-4">
              <Typography variant="h6" component="h2" className="mb-4">
                Add Post
              </Typography>
              <PostForm onSubmit={handleAddPost} />
            </Paper>
          </div>

          {noPosts && <Typography>There are no posts published by this user</Typography>}

          {posts.length > 0 && (
            <>
              <Typography variant="h5" component="h2" gutterBottom>
                Posts ({posts.length})
              </Typography>

              <Stack spacing={2}>
                {posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    titleComponent="h3"
                    commentsDisabled={comments.isOpen}
                    onShowComments={() => comments.open(post.id)}
                  >
                    {comments.isOpenFor(post.id) && (
                      <CommentsPanel
                        comments={comments.comments}
                        onClose={comments.close}
                        onAddComment={(comment) => comments.addComment(post.id, comment)}
                      />
                    )}
                  </PostCard>
                ))}
              </Stack>
            </>
          )}
        </>
      )}

      <Spinner show={userRequest.loading || postsRequest.loading || comments.loading} />
    </Container>
  )
}

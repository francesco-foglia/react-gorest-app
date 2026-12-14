import CommentIcon from '@mui/icons-material/Comment'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import { useState } from 'react'
import { useParams } from 'react-router'
import { api } from '../api/client'
import type { NewPost, Post, User } from '../api/types'
import { CommentsPanel } from '../components/CommentsPanel'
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
    <div className="2xl:container mx-auto">
      <div className="w-full min-h-[calc(100vh-60px)] mt-[60px] pt-12 pb-6 px-[5%] relative">
        <h1>User</h1>

        {user && (
          <div className="mt-10 mb-9">
            <div className="flex flex-wrap justify-center items-start">
              <div className="w-full lg:w-1/2 my-3">
                {USER_FIELDS.map(([field, label]) => (
                  <p key={field} className="flex justify-start items-start">
                    <span className="text-[#c2185b] break-all mr-1">{label}: &nbsp;</span>
                    <span className="break-all">{user[field]}</span>
                  </p>
                ))}
              </div>

              <div className="w-full lg:w-1/2 my-3">
                <small>Add Post</small>
                <PostForm onSubmit={handleAddPost} />
              </div>
            </div>

            {noPosts && (
              <div className="mt-10">
                <p>There are no posts published by this user</p>
              </div>
            )}

            {posts.length > 0 && (
              <div className="mt-10">
                <h2>
                  Posts <span>({posts.length})</span>
                </h2>

                {posts.map((post) => (
                  <div key={post.id} className="my-6">
                    <Divider />

                    <article className="my-6">
                      <h3>{post.title}</h3>
                      <p>{post.body}</p>
                    </article>

                    <Button
                      variant="contained"
                      aria-label="Show comments"
                      disabled={comments.isOpen}
                      onClick={() => comments.open(post.id)}
                    >
                      <CommentIcon />
                    </Button>

                    {comments.isOpenFor(post.id) && (
                      <CommentsPanel
                        className="mt-10"
                        comments={comments.comments}
                        onClose={comments.close}
                        onAddComment={(comment) => comments.addComment(post.id, comment)}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <Spinner show={userRequest.loading || postsRequest.loading || comments.loading} />
      </div>
    </div>
  )
}

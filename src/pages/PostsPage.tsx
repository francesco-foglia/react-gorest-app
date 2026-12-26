import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { api } from '../api/client'
import type { NewPost, Post } from '../api/types'
import { CommentsPanel } from '../components/CommentsPanel'
import { FormAccordion } from '../components/FormAccordion'
import { Pagination } from '../components/Pagination'
import { PostCard } from '../components/PostCard'
import { PostForm } from '../components/PostForm'
import { Search } from '../components/Search'
import { useSnackbar } from '../hooks/useSnackbar'
import { Spinner } from '../components/Spinner'
import { usePaginatedList } from '../hooks/usePaginatedList'
import { usePostComments } from '../hooks/usePostComments'

export default function PostsPage() {
  const { show } = useSnackbar()
  const [searchTitle, setSearchTitle] = useState('')
  const [searchText, setSearchText] = useState('')

  const posts = usePaginatedList<Post>(
    'posts',
    { title: searchTitle.trim(), body: searchText.trim() },
    'Error getting posts',
  )
  const comments = usePostComments(posts.items)

  const handleSearchTitle = (value: string) => {
    setSearchTitle(value)
    posts.setPage(1)
  }

  const handleSearchText = (value: string) => {
    setSearchText(value)
    posts.setPage(1)
  }

  const handleAddPost = async (userId: number, post: NewPost) => {
    try {
      await api.post(`users/${userId}/posts`, post)
    } catch {
      show('Error adding post')
      return false
    }
    show('Post added successfully')
    setSearchTitle('')
    setSearchText('')
    posts.setPage(1)
    posts.reload()
    return true
  }

  return (
    <Container component="main" maxWidth="xl" className="py-8">
      <Typography variant="h4" component="h1" gutterBottom>
        Posts
      </Typography>

      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <Search label="Search for the post by title" value={searchTitle} onChange={handleSearchTitle} />
        <Search label="Search for the post by text" value={searchText} onChange={handleSearchText} />
      </div>

      <Pagination
        itemCount={posts.items.length}
        loading={posts.loading}
        currentPage={posts.currentPage}
        pages={posts.pages}
        resultsPerPage={posts.resultsPerPage}
        total={posts.total}
        onPageChange={posts.setPage}
        onResultsPerPageChange={posts.setResultsPerPage}
      />

      {posts.items.length > 0 && (
        <Stack component="ul" spacing={2} className="mt-4">
          {posts.items.map((post) => (
            <li key={post.id}>
              <PostCard
                post={post}
                titleComponent="h2"
                commentsDisabled={comments.isOpen}
                onShowComments={() => comments.open(post.id)}
              >
                {comments.isOpenFor(post.id) && (
                  <CommentsPanel
                    comments={comments.comments}
                    onClose={comments.close}
                    onAddComment={(comment) => comments.addComment(post.id, comment)}
                    extraForms={
                      <FormAccordion title="Add Post">
                        <PostForm onSubmit={(newPost) => handleAddPost(post.user_id, newPost)} />
                      </FormAccordion>
                    }
                  />
                )}
              </PostCard>
            </li>
          ))}
        </Stack>
      )}

      <Spinner show={posts.loading || comments.loading} />
    </Container>
  )
}

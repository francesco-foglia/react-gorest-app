import CommentIcon from '@mui/icons-material/Comment'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import { useState } from 'react'
import { api } from '../api/client'
import type { NewPost, Post } from '../api/types'
import { CommentsPanel } from '../components/CommentsPanel'
import { FormAccordion } from '../components/FormAccordion'
import { Pagination } from '../components/Pagination'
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
    <div className="2xl:container mx-auto">
      <div className="w-full min-h-[calc(100vh-60px)] mt-[60px] pt-12 pb-9 px-[5%] relative">
        <h1>Posts</h1>

        <div className="flex flex-wrap justify-start items-start">
          <div className="w-full lg:w-1/2 max-w-[580px] py-4 pr-8">
            <Search label="Search for the post by title" value={searchTitle} onChange={handleSearchTitle} />
            <Search label="Search for the post by text" value={searchText} onChange={handleSearchText} />
          </div>

          <div className="w-full lg:w-1/2 max-w-[580px] py-4">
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
          </div>
        </div>

        {posts.items.length > 0 && (
          <div className="mt-10">
            <ul>
              {posts.items.map((post) => (
                <li key={post.id}>
                  <Divider />
                  <article className="my-6">
                    <h2>{post.title}</h2>
                    <p>{post.body}</p>
                  </article>

                  <div className="my-6">
                    <Button
                      variant="contained"
                      aria-label="Show comments"
                      disabled={comments.isOpen}
                      onClick={() => comments.open(post.id)}
                    >
                      <CommentIcon />
                    </Button>
                  </div>

                  {comments.isOpenFor(post.id) && (
                    <CommentsPanel
                      className="my-10"
                      comments={comments.comments}
                      onClose={comments.close}
                      onAddComment={(comment) => comments.addComment(post.id, comment)}
                      extraForms={
                        <>
                          <FormAccordion title="Add Post">
                            <PostForm onSubmit={(newPost) => handleAddPost(post.user_id, newPost)} />
                          </FormAccordion>
                          <Divider />
                        </>
                      }
                    />
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        <Spinner show={posts.loading || comments.loading} />
      </div>
    </div>
  )
}

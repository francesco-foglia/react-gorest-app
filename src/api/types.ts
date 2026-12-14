export type Gender = 'male' | 'female'
export type UserStatus = 'active' | 'inactive'

export interface User {
  id: number
  name: string
  email: string
  gender: Gender
  status: UserStatus
}

export interface Post {
  id: number
  user_id: number
  title: string
  body: string
}

export interface Comment {
  id: number
  post_id: number
  name: string
  email: string
  body: string
}

export type NewUser = Omit<User, 'id'>
export type NewPost = Pick<Post, 'title' | 'body'>
export type NewComment = Pick<Comment, 'name' | 'email' | 'body'>

export interface ApiValidationError {
  field: string
  message: string
}

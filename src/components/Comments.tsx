import PersonIcon from '@mui/icons-material/Person'
import type { Comment } from '../api/types'

export function Comments({ comments }: { comments: Comment[] }) {
  return (
    <>
      <h4 className="px-6">Comments ({comments.length})</h4>
      {comments.length > 0 && (
        <div className="px-6">
          {comments.map((comment) => (
            <div key={comment.id} className="mt-7 flex justify-start items-start">
              <div>
                <PersonIcon />
                &nbsp;
              </div>
              <div>
                <div className="mb-1">
                  <small className="bg-[#202124] break-all p-1 rounded">
                    {comment.name} - {comment.email}
                  </small>
                </div>
                <p>{comment.body}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

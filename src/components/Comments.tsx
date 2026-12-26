import PersonIcon from '@mui/icons-material/Person'
import Avatar from '@mui/material/Avatar'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemAvatar from '@mui/material/ListItemAvatar'
import ListItemText from '@mui/material/ListItemText'
import Typography from '@mui/material/Typography'
import type { Comment } from '../api/types'

export function Comments({ comments }: { comments: Comment[] }) {
  return (
    <>
      <Typography variant="subtitle1" component="h4">
        Comments ({comments.length})
      </Typography>
      {comments.length > 0 && (
        <List>
          {comments.map((comment) => (
            <ListItem key={comment.id} alignItems="flex-start" disableGutters>
              <ListItemAvatar>
                <Avatar>
                  <PersonIcon />
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                className="wrap-anywhere"
                primary={`${comment.name} - ${comment.email}`}
                secondary={comment.body}
              />
            </ListItem>
          ))}
        </List>
      )}
    </>
  )
}

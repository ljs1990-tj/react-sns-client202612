import { useEffect, useState } from 'react';
import {
  Typography, Container, Box, Card, CardActionArea, CardMedia, CardContent,
  Dialog, DialogTitle, DialogContent, IconButton, DialogActions, Button,
  TextField, List, ListItem, ListItemText, ListItemAvatar, Avatar, Stack,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { Favorite, FavoriteBorder } from '@mui/icons-material';
import { jwtDecode } from 'jwt-decode';


function Feed() {
  const token = localStorage.getItem("token"); // 로컬 스토리지에서 토큰 꺼내기
  const dToken = jwtDecode(token); // 디코딩
  const [list, setList] = useState([]);
  const [commentList, setCommentList] = useState([]);
  const serverUrl = import.meta.env.VITE_SERVER_URL;
  const [selectedFeed, setSelectedFeed] = useState(null);
  const [favorite, setFavorite] = useState(false);

  const [comment, setComment] = useState();

  function handleClose() {
    setSelectedFeed(null);
  }
  function getFeedList(){
    fetch(`${serverUrl}/feed/${dToken.userId}`)
      .then(res => res.json())
      .then(data => {
        console.log(data);
        setList(data.list);
      })
  }
  function getCommentList(feedId){
    fetch(`${serverUrl}/feed/comment?feedId=${feedId}&userId=${dToken.userId}`)
      .then(res => res.json())
      .then(data => {
        setCommentList(data.commentList);
        // console.log(data.commentList);
        
      })
  }
  function changeCommentLike(e, commentId, kind){
    setFavorite(!favorite);
    fetch(`${serverUrl}/feed/comment/like`, {
      method : "POST",
      headers : {"Content-type" : "application/json"},
      body : JSON.stringify({commentId, kind, userId : dToken.userId})
    })
      .then(res => res.json())
      .then(data => {
        getCommentList(selectedFeed.ID);
      })

  }
  

  useEffect(()=>{
    getFeedList();
  }, [])

  return (
    <Container maxWidth="xl" disableGutters>
      <Stack spacing={0.5} sx={{ mb: 3 }}>
        <Typography variant="h4" component="h1" fontWeight={700}>
          피드
        </Typography>
        <Typography variant="body2" color="text.secondary">
          게시물 {list.length}개
        </Typography>
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))',
          gap: { xs: 2, sm: 2.5 },
        }}
      >
        {list.map((feed) => (
          <Card
            key={feed.id}
            variant="outlined"
            sx={{
              borderRadius: 3,
              borderColor: 'divider',
              minWidth: 0,
              transition: 'box-shadow 0.2s, transform 0.2s',
              '&:hover': {
                boxShadow: '0 8px 24px rgba(15, 23, 42, 0.10)',
                transform: 'translateY(-3px)',
              },
            }}
          >
            <CardActionArea
              onClick={() => {
                  getCommentList(feed.ID);
                  setSelectedFeed(feed);
              }}
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'stretch',
                justifyContent: 'flex-start',
              }}
            >
              <Box sx={{ overflow: 'hidden', bgcolor: 'grey.100' }}>
                <CardMedia
                  component="img"
                  image={serverUrl + feed.IMGPATH}
                  alt={feed.TITLE}
                  loading="lazy"
                  decoding="async"
                  sx={{
                    width: '100%',
                    aspectRatio: '4 / 3',
                    objectFit: 'cover',
                    display: 'block',
                    transition: 'transform 0.3s',
                    '.MuiCardActionArea-root:hover &': { transform: 'scale(1.04)' },
                  }}
                />
              </Box>

              <CardContent sx={{ p: 2, minWidth: 0 }}>
                <Typography variant="subtitle1" fontWeight={700} noWrap>
                  {feed.TITLE}
                </Typography>
                <Typography variant="body2" color="text.secondary" noWrap sx={{ mt: 0.5 }}>
                  {feed.CONTENT}
                </Typography>
              </CardContent>
            </CardActionArea>
          </Card>
        ))}
      </Box>

      <Dialog
        open={selectedFeed !== null}
        onClose={handleClose}
        fullWidth
        maxWidth="lg"
        slotProps={{ paper: { sx: { borderRadius: 3 } } }}
      >
        <DialogTitle sx={{ pr: 6, fontWeight: 700 }}>
          {selectedFeed?.TITLE}
          <IconButton
            onClick={handleClose}
            aria-label="닫기"
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              {selectedFeed?.IMGPATH && (
                <Box
                  component="img"
                  src={serverUrl + selectedFeed.IMGPATH}
                  alt={selectedFeed.TITLE}
                  sx={{
                    display: 'block',
                    width: '100%',
                    maxHeight: '65vh',
                    objectFit: 'contain',
                    bgcolor: 'grey.100',
                    borderRadius: 2,
                  }}
                />
              )}
              <Typography variant="body1" sx={{ mt: 2 }}>
                {selectedFeed?.CONTENT}
              </Typography>
            </Box>

            <Box sx={{ width: { xs: '100%', md: 300 }, flexShrink: 0 }}>
              <Typography variant="h6" fontWeight={700}>댓글</Typography>
              <List>
                {commentList.map((comment) => (
                  <ListItem key={comment.COMMENTID} disableGutters>
                    <ListItemAvatar>
                      <Avatar>{comment.USERID.charAt(0).toUpperCase()}</Avatar>
                    </ListItemAvatar>
                    <ListItemText primary={comment.CONTENT} secondary={
                        <> {comment.USERID} | 
                        {comment.SELECTED == "1" ? 
                          <Favorite sx={{fontSize : 15, color : "red", cursor : "pointer"}} onClick={e => changeCommentLike(e, comment.COMMENTID, "D")} /> : 
                          <FavoriteBorder sx={{fontSize : 15, color : "red", cursor : "pointer"}} onClick={e => changeCommentLike(e, comment.COMMENTID, "I")} />
                        } 1
                        </>
                    } />
                  </ListItem>
                ))}
              </List>

              <TextField value={comment} onChange={e => setComment(e.target.value)} label="댓글을 입력하세요" fullWidth />
              <Button variant="contained" sx={{ mt: 1 }} onClick={()=>{
                console.log(selectedFeed);
                let param = {
                  content : comment,
                  userId : dToken.userId,
                  feedId : selectedFeed.ID
                }
                fetch(`${serverUrl}/feed/comment`, {
                  method : "POST",
                  headers : {"Content-type" : "application/json"},
                  body : JSON.stringify(param)
                })
                  .then(res => res.json())
                  .then(data => {
                    alert(data.message);
                    if(data.success){
                      setComment("");
                      getCommentList(selectedFeed.ID);
                    }
                  })
              }}>
                댓글 추가
              </Button>
            </Box>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose}>닫기</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default Feed;

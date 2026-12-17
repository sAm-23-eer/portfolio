const music=document.querySelector('#music')
const original=music.href
async function showTrack(){
 if(document.hidden)return
 try{
  const response=await fetch('/api/music',{signal:AbortSignal.timeout(9000)})
  if(response.status!==200)throw Error()
  const song=await response.json()
  music.href=song.url
  music.querySelector('small').textContent=song.playing?'Now playing on Spotify':'Last played on Spotify'
  music.querySelector('b').textContent=song.title
  music.querySelector('div > span').textContent=song.artist
  const image=music.querySelector('img')
  if(song.cover)image.src=song.cover
  image.hidden=!song.cover
  music.classList.toggle('playing',song.playing)
 }catch{
  music.href=original
  music.querySelector('small').textContent='Spotify'
  music.querySelector('b').textContent='My listening profile'
  music.querySelector('div > span').textContent=''
  music.querySelector('img').hidden=true
  music.classList.remove('playing')
 }
}
showTrack()
setInterval(showTrack,60000)
document.addEventListener('visibilitychange',showTrack)

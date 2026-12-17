export async function onRequestGet({env}){
 const client_id=env.SPOTIFY_CLIENT_ID,refresh_token=env.SPOTIFY_REFRESH_TOKEN
 const empty=()=>new Response(null,{status:204,headers:{'Cache-Control':'no-store'}})
 if(!client_id||!refresh_token)return empty()
 try{
  const token=await fetch('https://accounts.spotify.com/api/token',{method:'POST',
   body:new URLSearchParams({client_id,refresh_token,grant_type:'refresh_token'})})
  if(!token.ok)return empty()
  const {access_token}=await token.json()
  async function get(path){
   const result=await fetch('https://api.spotify.com/v1/me/player/'+path,
    {headers:{Authorization:'Bearer '+access_token}})
   return result.status===200?result.json():null
  }
  const now=await get('currently-playing')
  const playing=!!(now?.is_playing && now.item?.type==='track' && !now.item.is_local)
  const track=playing?now.item:(await get('recently-played?limit=1'))?.items?.[0]?.track
  if(!track?.id||!track.name)return empty()
  return Response.json({playing,title:track.name,artist:track.artists.map(a=>a.name).join(', '),
   cover:track.album?.images?.[0]?.url,url:'https://open.spotify.com/track/'+encodeURIComponent(track.id)},
   {headers:{'Cache-Control':'public, max-age=30'}})
 }catch{return empty()}
}

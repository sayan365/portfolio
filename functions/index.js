// Keep existing bookmarks working when the portfolio moves.
export function onRequest({request,next}){
 const url = new URL(request.url)
 if(url.hostname !== 'sayan365.pages.dev') return next()
 url.hostname = 'sayanv0.pages.dev'
 return Response.redirect(url.href, 301)
}

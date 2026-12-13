// Cache a public, anonymous calendar only. No GitHub token or visitor data.
export async function onRequestGet({request,env,waitUntil}){
 const cache=caches.default,key=new Request(new URL('/activity',request.url))
 const saved=await cache.match(key)
 if(saved)return saved
 try{
  const res=await fetch('https://github.com/users/sayan365/contributions',{headers:{'User-Agent':'Sayan365-Portfolio','Accept':'text/html'},signal:AbortSignal.timeout(4500)})
  if(!res.ok)throw Error('Calendar unavailable')
  const html=await res.text()
  const days=Array.from(html.matchAll(/data-date="([\d-]+)"[^>]+data-level="([0-4])"/g)).sort((a,b)=>a[1].localeCompare(b[1]))
  const total=Number(html.match(/([\d,]+)\s+contributions?\s+in the last year/i)?.[1]?.replaceAll(',',''))
  if(days.length<364||days.length>371||!Number.isFinite(total))throw Error('Calendar format changed')
  const data={total,through:days.at(-1)[1],levels:days.map(d=>d[2]).join('')}
  const response=Response.json(data,{headers:{'Cache-Control':'public, max-age=900, s-maxage=21600'}})
  waitUntil(cache.put(key,response.clone()))
  return response
 }catch{return env.ASSETS.fetch(new URL('/calendar.json',request.url))}
}

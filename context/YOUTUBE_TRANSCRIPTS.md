# YouTube Transcripts (Issue #33)

> Purpose: how to get a video's transcript and outline it. Delete this file when issue #33 is closed.

Abdul agreed (2026-12-24): the Chrome extension in his own Chrome, one video at a time, a few minutes apart. He presses Save for each file. Ask him to be at the computer first.

1. Open `https://www.youtube.com/watch?v=<id>` and wait 8 seconds.
2. Run the script below in the page. It opens the transcript and offers `youtube-<id>.txt` for saving. `n: 0` or a `lastAt` far from the video's length means the captions are missing or cut short.
3. Outline it: cut the file into parts under 185 KB (`split -n l/<parts>`), because the helper refuses more than 200,000 characters. Then run `helper ask --codex --file <part> --out <part>.md "<question>"` on each, three at a time.
4. Check facts against the current official docs, and run the code. The videos are often years old.

```js
const W=ms=>new Promise(r=>setTimeout(r,ms)); document.querySelector('video')?.pause(); document.querySelector('#description-inline-expander #expand')?.click(); await W(2500); [...document.querySelectorAll('button')].find(x=>/show transcript/i.test((x.innerText||'')+(x.ariaLabel||'')))?.click(); let S=[],p=-1; for(let i=0;i<12;i++){await W(2000); S=[...document.querySelectorAll('ytd-transcript-segment-renderer, transcript-segment-view-model')]; if(S.length&&S.length===p)break; p=S.length} let o=[],last=-99; for(const s of S){const m=s.textContent.replace(/\s+/g,' ').trim().match(/^(\d+:\d\d(?::\d\d)?)(?:\d+ hours?,? ?)?(?:\d+ minutes?,? ?)?(?:\d+ seconds?)?(.*)$/); if(!m)continue; const c=m[1].split(':').reduce((a,b)=>a*60+ +b,0); if(c-last>=60){o.push('\n['+m[1]+'] '+m[2]);last=c}else o.push(m[2])} const id=new URL(location.href).searchParams.get('v'), T=document.title.replace(/ - YouTube$/,''), txt='# '+T+'\n'+location.href+'\n\n'+(document.querySelector('#description-inline-expander')?.innerText||'').slice(0,12000)+'\n\n== TRANSCRIPT ==\n'+o.join(' '); if(S.length>50){const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([txt],{type:'text/plain'})); a.download='youtube-'+id+'.txt'; document.body.append(a); a.click(); a.remove()} ({id,T,n:S.length,chars:txt.length,len:document.querySelector('.ytp-time-duration')?.innerText,lastAt:o.length&&o.join(' ').match(/\[[\d:]+\]/g).pop(),date:document.querySelector('meta[itemprop=datePublished]')?.content})
```

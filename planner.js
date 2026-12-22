// Times are whole minutes since the Unix epoch. Intervals are half-open.
function plan(input, baseline=false) {
  const minute = value => Math.ceil(new Date(value).getTime()/60000)
  const now=minute(input.now)
  const windows=[]
  let overlaps=0
  for (const [start,end] of input.availability.map(pair=>pair.map(minute)).sort((a,b)=>a[0]-b[0])) {
    if(end<=now || end<=start) continue
    const last=windows.at(-1)
    if(last && start<last[1]){
      overlaps++
      last[1]=Math.max(last[1],end)
    } else windows.push([Math.max(now,start),end])
  }
  const tasks=input.tasks.filter(t=>t.remaining>0).map(t=>({...t,limit:minute(t.due)}))
  tasks.sort((a,b)=>a.limit-b.limit || (!baseline && (b.priority-a.priority || b.difficulty-a.difficulty)) || a.id.localeCompare(b.id))
  // Keep a feasible set at every deadline. Defer the longest job on overload.
  const keep=[],defer=[]
  let load=0
  for(const t of tasks){
    keep.push(t)
    load+=t.remaining
    const capacity=windows.reduce((s,[a,b])=>s+Math.max(0,Math.min(b,t.limit)-a),0)
    if(!baseline && load>capacity){
      const worst=keep.reduce((a,b)=>
        (a.remaining-b.remaining || b.priority-a.priority || b.difficulty-a.difficulty)>0?a:b)
      keep.splice(keep.indexOf(worst),1)
      load-=worst.remaining
      defer.push(worst)
    }
  }
  const sessions=[],missing=[]
  for(const task of keep.concat(defer.sort((a,b)=>a.limit-b.limit))){
    let left=task.remaining
    for(const slot of windows){
      const start=slot[0],length=Math.min(left,Math.min(slot[1],task.limit)-start)
      if(length<=0) continue
      slot[0]+=length
      sessions.push({task,start,end:slot[0]})
      left-=length
      if(!left) break
    }
    if(left) missing.push({task,left})
  }
  return {sessions,missing,overlaps}
}
if(typeof module!=='undefined') module.exports=plan

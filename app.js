const $=s=>document.querySelector(s), modal=$('dialog'), form=$('form')
const paths={
home:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
list:'M9 5h12M9 12h12M9 19h12M2 5l1 1 2-2M2 12l1 1 2-2M2 19l1 1 2-2',
cal:'M3 5h18v16H3z M7 3v4M17 3v4M3 10h18M8 14h2M14 14h2M8 17h2',
time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
add:'M12 5v14M5 12h14',left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',
wand:'M4 20l-1-1L15 7l2 2L5 21zM12 10l2 2M6 3v5M3.5 5.5h5M19 13v6M16 16h6M18 2v3M16.5 3.5h3',
edit:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4',close:'M6 6l12 12M18 6L6 18',
check:'M5 12l5 5L20 6',book:'M12 6Q8 3 2 5v14Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20'}
const icon=k=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const pad=n=>String(n).padStart(2,'0'), date=d=>new Date(d), day=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())
function offset(n,from=new Date()){let d=date(from);d.setDate(d.getDate()+n);return d}
const stamp=(n,h)=>day(offset(n))+'T'+pad(h)+':00', short=d=>english?date(d.slice(0,10)+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'}):d.slice(8,10)+'/'+d.slice(5,7), clock=m=>date(m*60000).toTimeString().slice(0,5)
const dur=n=>english?[n>=60?Math.floor(n/60)+'h':'',n%60||!n?n%60+'m':''].filter(Boolean).join(' '):(n>=60?Math.floor(n/60)+' giờ ':'')+(n%60||!n?n%60+' phút':'')
const id=()=>Math.random().toString(36).slice(2)
const colors=['#655ac4','#db752e','#16866c','#b24979','#2874b5']
const priority=['','Thấp','Vừa','Cao']
function seed(){
 const courses=['Công nghệ phần mềm','Cơ sở dữ liệu','Toán rời rạc'].map((name,i)=>({name,id:id(),color:colors[i]}))
 const tasks=[['Vẽ sơ đồ Use Case',0,1,90,3],['Viết truy vấn SQL',1,2,60,2],['Ôn tập lý thuyết đồ thị',2,3,120,2],['Đặc tả yêu cầu phần mềm',0,4,90,1],['Thiết kế mô hình ER',1,0,45,3]].map(([name,c,n,estimate,priority])=>({name,id:id(),course:courses[c].id,due:stamp(n,22),estimate,priority,difficulty:2,remaining:n?estimate:0,actual:n?0:estimate}))
 return {courses,tasks,availability:[0,1,2,3,4].flatMap(n=>[[stamp(n,14),stamp(n,16)],[stamp(n,19),stamp(n,21)]]),sample:true}
}
const key='studymate-v1'
let db=JSON.parse(localStorage.getItem(key)||'null')||seed(), page=0,filter='',selected=day(new Date()),status='open',result
const course=c=>db.courses.find(x=>x.id===c), task=t=>db.tasks.find(x=>x.id===t)
const navigation=()=>english?['Overview','Tasks','Schedule','Free time','Courses']:['Tổng quan','Bài tập','Lịch học','Giờ rảnh','Môn học']
function notify(s){$('#toast').textContent=s;clearTimeout(notify.timer);notify.timer=setTimeout(()=>$('#toast').textContent='',3200)}
function save(msg=tr('Đã lưu và cập nhật lịch học')){
 localStorage.setItem(key,JSON.stringify(db));modal.close();render();notify(msg)
}
function resetData(){
 const target=db.sample?'personal':'demo'
 localStorage.setItem(key+(db.sample?'demo':'personal'),JSON.stringify(db))
 db=JSON.parse(localStorage.getItem(key+target)||'null')||
   (target==='demo'?seed():{courses:[],tasks:[],availability:[],sample:false})
 filter='';page=0;status='open';selected=day(new Date())
 save(db.sample?tr('Đã mở bản mẫu'):tr('Đã mở dữ liệu cá nhân'))
}
function go(i,f=''){page=i;filter=f;status='open';render();window.scrollTo(0,0)}
function empty(s){return '<div class="empty">'+s+'</div>'}
function rows(){
 const list=db.tasks.filter(t=>(!filter||filter===t.course)&&(status==='all'||(status==='open'?t.remaining:!t.remaining))).sort((a,b)=>a.due.localeCompare(b.due))
 return list.map(t=>{
 const c=course(t.course),late=t.remaining>0&&date(t.due)<new Date()
 const when=t.due.startsWith(day(new Date()))?tr('Hôm nay'):t.due.startsWith(day(offset(1)))?tr('Ngày mai'):short(t.due)
 return `<div class="row" style="--tone:${c.color}">
 <button title="${tr('Cập nhật tiến độ')}" aria-label="${tr('Cập nhật ')}${esc(displayName(t))}" class="tick ${t.remaining?'':'done'}" onclick="logTime('${t.id}')">${icon('check')}</button>
 <button class="info" onclick="editTask('${t.id}')"><strong>${esc(displayName(t))}</strong><small><b class="tag">${esc(displayName(c))}</b><span class="${late?'red':''}">${icon('cal')}${late?tr('Quá hạn · '):''}${when}, ${t.due.slice(11)}</span></small></button>
 <span title="${tr('Ưu tiên ')}${tr(priority[t.priority])}" class="priority p${t.priority}">${icon('flag')}${tr(priority[t.priority])}</span>
 <button class="square" title="${tr('Ghi giờ học')}" aria-label="${tr('Ghi giờ học')}" onclick="logTime('${t.id}')">${icon('time')}${t.remaining?dur(t.remaining).trim().replace(' giờ','h').replace(' phút','p'):tr('Xong')}</button></div>`
 }).join('')||empty(tr('Không có bài tập trong mục này.'))
}
function tasksPanel(){
 return `<section class="tasks"><div class="line"><h2>${tr('Bài tập')}</h2>
 <button class="primary" onclick="${db.courses.length?'editTask()':'editCourse()'}">${icon('add')}${db.courses.length?tr('Thêm bài tập'):tr('Thêm môn')}</button></div>
 <div class="tabs">${[['open',tr('Cần làm')],['done',tr('Đã xong')],['all',tr('Tất cả')]].map(([k,v])=>`<button aria-pressed="${status===k}" onclick="status='${k}';render()">${v}${k==='open'?'<b>'+db.tasks.filter(t=>t.remaining&&(!filter||t.course===filter)).length+'</b>':''}</button>`).join('')}
 <select aria-label="${tr('Lọc môn học')}" onchange="filter=this.value;render()"><option value="">${tr('Mọi môn')}</option>${db.courses.map(c=>`<option value="${c.id}" ${filter===c.id?'selected':''}>${esc(displayName(c))}</option>`).join('')}</select></div>${rows()}</section>`
}
function agenda(){
 const d=date(selected+'T12:00'),start=offset(-((d.getDay()+6)%7),d)
 const blocks=result.sessions.filter(s=>day(date(s.start*60000))===selected)
 return `<section class="agenda"><div class="line"><h2>${tr('Lịch học')}</h2><div class="month"><button aria-label="${tr('Tuần trước')}" onclick="shift(-7)">${icon('left')}</button><button title="${tr('Về hôm nay')}" onclick="shift(0)">${english?d.toLocaleDateString('en-GB',{month:'short',year:'numeric'}):`Tháng ${d.getMonth()+1}, ${d.getFullYear()}`}</button><button aria-label="${tr('Tuần sau')}" onclick="shift(7)">${icon('right')}</button></div></div>
 <div class="days">${Array.from({length:7},(_,i)=>{let x=offset(i,start),y=day(x);return `<button onclick="selected='${y}';render()" class="${selected===y?'active':''}"><small>${english?['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]:i===6?'CN':'T'+(i+2)}</small>${x.getDate()}<i class="${result.sessions.some(s=>day(date(s.start*60000))===y)?'dot':''}"></i></button>`}).join('')}</div>
 <div class="line label">${selected===day(new Date())?tr('Hôm nay'):short(selected)} <span>${blocks.length} ${english?(blocks.length===1?'session':'sessions'):'buổi học'}</span></div>
 ${blocks.map(s=>`<button class="block" onclick="logTime('${s.task.id}')" style="--tone:${course(s.task.course).color}"><span>${clock(s.start)}<small>${clock(s.end)}</small></span><div><strong>${esc(displayName(s.task))}</strong><small>${dur(s.end-s.start)}</small></div></button>`).join('')||empty(tr('Chưa có buổi học trong ngày này.'))}
 <div class="line actions"><button onclick="go(3)">${icon('add')} ${tr('Giờ rảnh')}</button><button onclick="replan()">${icon('wand')} ${tr('Xếp lại lịch')}</button></div></section>`
}
function shift(n){selected=day(n?offset(n,date(selected+'T12:00')):new Date());render()}
function replan(){render();selected=day(result.sessions.length?date(result.sessions[0].start*60000):new Date());render();notify(result.sessions.length?tr('Đã chuyển đến buổi học tiếp theo'):tr('Hãy kiểm tra bài tập và giờ rảnh'))}
function dashboard(){
 const total=db.tasks.length,done=db.tasks.filter(t=>!t.remaining).length,actual=db.tasks.reduce((a,t)=>a+t.actual,0),pct=total?Math.round(done/total*100):0
 const h=new Date().getHours()
 const action=page===3?['editSlot()',tr('Thêm giờ rảnh')]:page===4?['editCourse()',tr('Thêm môn')]:[]
 return `<div class="hero"><div class="date">${new Date().toLocaleDateString(english?'en-GB':'vi-VN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div>
 <h1>${page?navigation()[page]:english?(h<12?'Good morning!':h<18?'Good afternoon!':'Good evening!'):'Chào buổi '+(h<5?'khuya':h<11?'sáng':h<14?'trưa':h<18?'chiều':'tối')+'!'}</h1>
 ${!page?`<div class="stats"><svg viewBox="0 0 36 36" role="img" aria-label="${pct}%"><circle cx="18" cy="18" r="15"/><circle cx="18" cy="18" r="15" pathLength="100" stroke-dasharray="${pct} 100"/></svg><span><b>${done}/${total}</b> ${tr('bài đã xong')}</span><em></em>${icon('time')} <span>${tr('Đã học')} <b>${dur(actual)}</b></span></div>`:action.length?`<button class="primary" onclick="${action[0]}">${icon('add')}${action[1]}</button>`:''}</div>`
}
let previous=-1
function render(){
 result=plan({...db,now:new Date()})
 $('nav').innerHTML=navigation().map((n,i)=>`<button class="${page===i?'chosen':''}" onclick="go(${i})">${icon(['home','list','cal','time','book'][i])}${n}</button>`).join('')
 $('#profileMenu').innerHTML=`<h2>${db.sample?tr('Bản mẫu'):tr('Góc cá nhân')}</h2><p>${tr('Dữ liệu lưu riêng trên trình duyệt này.')}</p><button id="reset" class="primary" onclick="$('#profileMenu').hidePopover();resetData()">${db.sample?tr('Dùng dữ liệu cá nhân'):tr('Xem bản mẫu')} ${icon('next')}</button>`
 const warn=result.missing.length?`<div class="warn"><strong>${english?`Not enough time before the deadline for ${result.missing.length} ${result.missing.length===1?'task':'tasks'}`:result.missing.length+' bài chưa đủ giờ trước hạn'}</strong> ${result.missing.map(m=>esc(displayName(m.task))+(english?' ('+dur(m.left)+' short)':' (thiếu '+dur(m.left)+')')).join(', ')}. <button onclick="go(3)">${tr('Thêm giờ rảnh')}</button> ${tr('hoặc chỉnh hạn nộp trong Bài tập.')}</div>`:''
 $('main').innerHTML=dashboard()+`<div class="content ${previous!==page?'enter':''}">
 ${warn}${result.overlaps?`<div class="warn">${tr('Giờ rảnh trùng nhau được gộp khi lập lịch.')}</div>`:''}
 ${page===0?`<div class="grid">${tasksPanel()}${agenda()}</div>`:page===1?tasksPanel():page===2?agenda():manage()}
 <footer>${db.sample?tr('Bản mẫu'):tr('Dữ liệu cá nhân')} <button onclick="resetData()">${db.sample?tr('Dùng dữ liệu cá nhân'):tr('Xem bản mẫu')} ${icon('next')}</button></footer></div>`
 previous=page
}
function manage(){
 const slots=page===3
 return '<section><h2>'+(slots?tr('Khung giờ có thể học'):tr('Danh sách môn học'))+'</h2><p>'+(slots?tr('Lịch tự điều chỉnh theo thời gian còn trống. Chọn một dòng để sửa hoặc xóa.'):tr('Chọn môn để đổi tên hoặc xóa.'))+'</p>'+((slots?db.availability:db.courses).map((x,i)=>slots?
 `<button class="item" onclick="editSlot(${i})">${short(x[0])}${english?" ":"/"}${x[0].slice(0,4)} &nbsp; ${x[0].slice(11)} – ${x[1].slice(11)} ${icon('edit')}</button>`:
 `<button class="item" onclick="editCourse('${x.id}')"><span><i style="background:${x.color}"></i>${esc(displayName(x))}</span>${icon('edit')}</button>`).join('')||empty(tr('Chưa có dữ liệu. Dùng nút thêm ở trên để bắt đầu.')))+'</section>'
}
function field(label,k,val='',type='text',extra=''){
 return `<label>${label}<input required type="${type}" name="${k}" value="${esc(val)}" ${extra}></label>`
}
function choose(label,k,items,val){
 return `<label>${label}<select name="${k}">${items.map(([a,b])=>`<option value="${a}" ${a===val?'selected':''}>${esc(b)}</option>`).join('')}</select></label>`
}
function show(title,html,submit,remove){
 form.innerHTML=`<div class="line"><h2>${title}</h2><button type="button" aria-label="${tr('Đóng')}" onclick="modal.close()">${icon('close')}</button></div>${html}<p class="red" id="error"></p><div class="line">${remove?`<button type="button" class="red" id="delete">${tr('Xóa')}</button>`:'<span></span>'}<button class="primary">${tr('Lưu')}</button></div>`
 form.onsubmit=e=>{e.preventDefault();const values=Object.fromEntries(new FormData(form));if(values.name!==undefined&&!(values.name=values.name.trim()))return fail(tr('Hãy nhập tên.'));submit(values)}
 if(remove)$('#delete').onclick=()=>{if(confirm(tr('Xóa mục này?')))remove()}
 modal.showModal()
}
function fail(s){$('#error').textContent=s}
function editCourse(k){
 const c=course(k)
 show(k?tr('Sửa môn học'):tr('Thêm môn học'),field(tr('Tên môn'),'name',displayName(c),'text','maxlength="55"'),v=>{
 if(db.courses.some(x=>x.id!==k&&displayName(x).toLowerCase()===v.name.toLowerCase()))return fail(tr('Tên môn đã tồn tại.'))
 if(c){if(v.name!==displayName(c))c.name=v.name}
 else db.courses.push({...v,id:id(),color:colors[db.courses.length%colors.length]})
 save(tr('Đã lưu môn học'))
 },k&&(()=>{if(db.tasks.some(t=>t.course===k))return fail(tr('Hãy chuyển hoặc xóa bài tập của môn này trước.'));db.courses=db.courses.filter(x=>x.id!==k);save()}))
}
function editSlot(i){
 const pair=db.availability[i]||[selected+'T19:00',selected+'T21:00']
 show(i==null?tr('Thêm giờ rảnh'):tr('Sửa giờ rảnh'),field(tr('Ngày'),'day',pair[0].slice(0,10),'date')+'<div class="pair">'+field(tr('Bắt đầu'),'start',pair[0].slice(11),'time')+field(tr('Kết thúc'),'end',pair[1].slice(11),'time')+'</div>',v=>{
 if(v.start>=v.end)return fail(tr('Giờ kết thúc phải sau giờ bắt đầu.'))
 let x=[v.day+'T'+v.start,v.day+'T'+v.end]
 if(db.availability.some(([a,b],j)=>j!==i&&a<x[1]&&b>x[0]))return fail(tr('Khung giờ trùng lịch rảnh đã có. Hãy sửa khung giờ cũ.'))
 db.availability[i??db.availability.length]=x;db.availability.sort();selected=v.day;save()
 },i!=null&&(()=>{db.availability.splice(i,1);save()}))
}
const mins=(label,k,v,min=0)=>field(label,k,v,'number','min="'+min+'" max="99999"')
function editTask(k){
 const t=task(k)
 show(k?tr('Sửa bài tập'):tr('Thêm bài tập'),field(tr('Tên bài tập'),'name',displayName(t),'text','maxlength="100"')+
 choose(tr('Môn học'),'course',db.courses.map(c=>[c.id,displayName(c)]),t?.course||filter)+field(tr('Hạn nộp'),'due',t?.due||stamp(1,22),'datetime-local')+
 '<div class="pair">'+mins(tr('Ước tính (phút)'),'estimate',t?.estimate??60,1)+(t?mins(tr('Còn lại (phút)'),'remaining',t.remaining):'')+'</div><div class="pair">'+choose(tr('Ưu tiên'),'priority',[[1,tr('Thấp')],[2,tr('Vừa')],[3,tr('Cao')]],t?.priority??2)+choose(tr('Độ khó'),'difficulty',[[1,tr('Dễ')],[2,tr('Vừa')],[3,tr('Khó')]],t?.difficulty??2)+'</div>',v=>{
 const obj={...v,priority:+v.priority,difficulty:+v.difficulty,estimate:+v.estimate,remaining:+(v.remaining??v.estimate)}
 if(t){if(obj.name===displayName(t))obj.name=t.name;Object.assign(t,obj)}
 else db.tasks.push({...obj,id:id(),actual:0})
 status='open';if(filter)filter=obj.course
 if(page===2)page=0
 save()
 },k&&(()=>{db.tasks=db.tasks.filter(x=>x.id!==k);save()}))
}
function logTime(k){
 const t=task(k)
 show(tr('Cập nhật tiến độ'),'<p>'+esc(displayName(t))+ ' · '+tr('Đã học')+' '+dur(t.actual)+'</p>'+mins(tr('Số phút học thêm'),'delta',0)+mins(tr('Số phút còn lại'),'left',t.remaining||t.estimate)+`<label class="check"><input type="checkbox" name="done"> ${tr('Đã hoàn thành bài tập')}</label>`,v=>{
 const wasOpen=t.remaining>0
 t.actual+=+v.delta;t.remaining=v.done?0:+v.left
 save(wasOpen&&!t.remaining?tr('Đã hoàn thành bài tập!'):tr('Đã lưu và cập nhật lịch học'))
 if(wasOpen&&!t.remaining&&prefs.motion)celebrate()
 })
 form.elements.delta.oninput=e=>form.elements.left.value=Math.max(0,t.remaining-Number(e.target.value))
 form.elements.done.onchange=e=>form.elements.left.disabled=e.target.checked
}
function celebrate(){
 const layer=document.createElement('div')
 layer.className='celebration'
 layer.setAttribute('aria-hidden','true')
 document.body.append(layer)
 for(let i=0;i<40;i++){
  const piece=document.createElement('i'),angle=i*2.4
  const x=Math.cos(angle)*(80+170*Math.random()),y=Math.sin(angle)*(60+110*Math.random())
  piece.style.background=['var(--tint)','#ffbc45','#e77db6','#66d7ac','#9382ff'][i%5]
  layer.append(piece)
  piece.animate([{transform:'scale(.3)'},{opacity:1,transform:`translate(${x}px,${y}px) rotate(180deg)`,offset:.45},
  {opacity:0,transform:`translate(${x*1.3}px,${y+170}px) rotate(360deg)`}],{duration:850+Math.random()*500,easing:'ease-out',fill:'both'})
 }
 setTimeout(()=>layer.remove(),1500)
}
const root=document.documentElement,reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
let prefs=JSON.parse(localStorage.getItem('studymate-view')||'null')||{world:0,light:'light',motion:!reduceMotion.matches}
const systemDark=matchMedia('(prefers-color-scheme: dark)')
Object.assign(paths,{
 moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
 palette:'M12 3a9 9 0 0 0 0 18c4 0 0-5 4-5 8 0 7-13-4-13ZM7 11h.4M10 7.5h.4M15 8h.4M17 12h.4',
 flag:'M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0',
 next:'M5 12h14m-6-6 6 6-6 6',
 screen:'M2 4h20v13H2zM12 17v3M8 21h8'
})
function avatar(){
 const a=$('#profile canvas').getContext('2d')
 const pixels=['##..........##','#o#........#o#','#po########op#','#ppoooooooopp#','#oooooboboooo#','#oooooooooooo#','#oo#oooooo#oo#','#oo#owwwwo#oo#','#ppwwbwwbwwpp#','.#wwwwbbwwww#.','..#wwwwwwww#..','...########...']
 pixels.forEach((row,y)=>[...row].forEach((s,x)=>{
 if(s!=='.'){a.fillStyle=({'#':'#402641',o:'#ffad57',p:'#ff8580',w:'#fff9dd',b:'#af583f'})[s];a.fillRect(x+5,y+6,1,1)}
 }))
}
function switchLight(){change('light',root.classList.contains('dark')?'light':'dark')}
function change(k,v){
 const focus=document.activeElement
 const index=[...$('#appearance').querySelectorAll('button')].indexOf(focus)
 if(k!=='motion'&&prefs.motion&&prefs[k]!==v){
  const old=document.createElement('canvas'),source=$('#sky canvas')
  old.width=source.width;old.height=source.height
  old.getContext('2d').drawImage(source,0,0)
  old.style.position='absolute';old.style.inset=0
  $('#sky').append(old)
  old.animate([{clipPath:'circle(155% at 0% 100%)'},{clipPath:'circle(0% at 0% 100%)'}],
    {duration:780,easing:'cubic-bezier(.55,.08,.32,1)'}).onfinish=()=>old.remove()
 }
 prefs[k]=v;localStorage.setItem('studymate-view',JSON.stringify(prefs));paint()
 if(index>=0)$('#appearance').querySelectorAll('button')[index].focus({preventScroll:true})
}
function paint(){
 const dark=prefs.light==='auto'?systemDark.matches:prefs.light==='dark'
 root.classList.toggle('dark',dark);root.classList.toggle('still',!prefs.motion)
 scene(worlds[prefs.world],dark,prefs.motion)
 const mode=$('#mode')
 mode.innerHTML=icon(dark?'sun':'moon')
 mode.title=dark?tr('Chế độ sáng'):tr('Chế độ tối');mode.setAttribute('aria-label',mode.title)
 $('#palette').innerHTML=icon('palette')
 $('#appearance').innerHTML=`<div class="line"><h2>${tr('Giao diện')}</h2><button aria-label="${tr('Đóng')}" onclick="$('#appearance').hidePopover()">${icon('close')}</button></div>
 <div class="options">${[['light',tr('Sáng'),'sun'],['dark',tr('Tối'),'moon'],['auto',tr('Máy'),'screen']].map(([key,title,i])=>`<button aria-pressed="${prefs.light===key}" onclick="change('light','${key}')">${icon(i)}${title}</button>`).join('')}</div>
 <h3>${tr('Bảng màu')}</h3><div class="swatches">${worlds.map((a,i)=>`<button aria-pressed="${prefs.world===i}" onclick="change('world',${i})"><i style="background:linear-gradient(135deg,${a[3]},${a[4]} 45%,${a[12]} 46% 68%,${a[9]} 69%)"></i>${tr(a[0])}${prefs.world===i?icon('check'):''}</button>`).join('')}</div>
 <button class="motion line" role="switch" aria-checked="${prefs.motion}" onclick="change('motion',${!prefs.motion})">${tr('Chuyển động')}<i></i></button>`
}
let resizeTimer
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(paint,130)})
systemDark.onchange=paint
reduceMotion.onchange=e=>{if(e.matches)change('motion',false)}
avatar();applyLanguage();paint()
localStorage.setItem(key,JSON.stringify(db))
render()
setInterval(()=>{if(!modal.open)render()},60000)

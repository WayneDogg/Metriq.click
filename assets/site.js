(() => {
 const header=document.querySelector('.mast')
 const menu=header.querySelector('.menu')
 function open(enabled,returnFocus=false) {
   header.classList.toggle('open',enabled)
   menu.setAttribute('aria-expanded',String(enabled))
   if(enabled)header.querySelector('nav a').focus({preventScroll:true})
   if(returnFocus)menu.focus({preventScroll:true})
 }
 menu.hidden=false
 document.documentElement.classList.add('enhanced')
 menu.addEventListener('click',()=>open(!header.classList.contains('open')))
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&header.classList.contains('open'))open(false,true)
 })
 document.addEventListener('click',e=>{
  if(!header.contains(e.target)||e.target.closest('a'))open(false)
 })
 document.addEventListener('focusin',e=>{
  if(!header.contains(e.target))open(false)
 })
 window.matchMedia('(max-width:950px)').addEventListener('change',()=>open(false))
 const topics=document.getElementById('topics')
 if(topics){
  const fromService=()=>{
   const topic=document.getElementById(location.hash.slice(1))
   if(topic && topics.contains(topic) && topic.tagName==='DETAILS'){
     topic.open=true
     document.getElementById('book').scrollIntoView({block:'start',behavior:'instant'})
   }
  }
  window.addEventListener('hashchange',fromService)
  window.addEventListener('load',fromService)
 }
})()

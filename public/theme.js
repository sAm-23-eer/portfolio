try{document.documentElement.classList.toggle('light',localStorage.getItem('theme')==='light')}catch{}
document.addEventListener('DOMContentLoaded',()=>{
 const button=document.querySelector('#theme')
 if(button)button.onclick=()=>{
  const light=document.documentElement.classList.toggle('light')
  try{localStorage.setItem('theme',light?'light':'dark')}catch{}
 }
})
document.addEventListener('DOMContentLoaded',()=>{
 const print=document.getElementById('print')
 if(print)print.onclick=()=>window.print()
})

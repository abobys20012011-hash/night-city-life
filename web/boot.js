// Keep the entry point independent of any particular release.
const entry=document.querySelector('#boot').dataset.entry
import(entry).catch(err=>{
 console.error(err)
 const main=document.querySelector('main')
 const retry=document.createElement('button')
 retry.className='primary'
 retry.textContent='Загрузить заново'
 retry.onclick=()=>location.reload()
 main.replaceChildren('Не удалось загрузить игру. Проверь подключение и обнови страницу. ',retry)
})

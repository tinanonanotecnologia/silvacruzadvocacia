import {HugeiconsIcon} from '@hugeicons/react'
import {ChevronDownIcon, Home01Icon, Building03Icon, JusticeScale01Icon, UserGroupIcon, Briefcase01Icon, Image01Icon, News01Icon, Call02Icon} from '@hugeicons/core-free-icons'
const icons = [Home01Icon, Building03Icon, JusticeScale01Icon, UserGroupIcon, Briefcase01Icon, Image01Icon, News01Icon, Call02Icon]
import {GlassDropdownMenu, GlassDropdownMenuTrigger, GlassDropdownMenuContent, GlassDropdownMenuItem, GlassDropdownMenuSeparator} from './components/liquid-glass/glass-dropdown-menu'
import {createRoot} from 'react-dom/client'
import {GlassActionButton} from './components/liquid-glass/glass-action-button'
import './index.css'
const SILVA_CRUZ = ['#101114','#51545a','#b7bbc1','#f6f6f5'] as const

function contact(destination: string, label: string, showArrow = true) {
  return (
    <GlassActionButton showArrow={showArrow} size="lg" material="tinted" className="bg-[#34363a] text-white"
      pendingLabel="Preparando" successLabel="Carregando WhatsApp" resetAfter={3000}
      onAction={()=>new Promise<void>(resolve=>setTimeout(resolve,1400))}
      sweep={{from:'center',colors:[...SILVA_CRUZ],change:()=>{
        window.setTimeout(()=>window.location.assign(destination),1450)
      }}}>{label}</GlassActionButton>
  )
}
const mobileLink = document.querySelector<HTMLAnchorElement>('.mobile-contact .glass-start')!
const mobileNumber = mobileLink.href
document.querySelectorAll<HTMLAnchorElement>('.sc-glass > .glass-start').forEach(link => {
  createRoot(link.parentElement!).render(contact(link.href, link.firstChild!.textContent!.trim(), !link.matches('.hero-actions .sc-general a')))
})


const phone = matchMedia('(max-width: 43rem)')
const trigger = document.querySelector('.nav-toggle')!
const slot = document.createElement('div')
slot.className = 'sc-mobile-nav'
trigger.before(slot)
const navRoot = createRoot(slot)
const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('#menu-principal li:not(.mobile-contact) a'))
function renderMenu(){
  navRoot.render(phone.matches ? (
    <GlassDropdownMenu over="center">
      <GlassDropdownMenuTrigger className="sc-menu-trigger h-12 px-6 text-[15px]">
        Menu <HugeiconsIcon icon={ChevronDownIcon} className="opacity-60"/>
      </GlassDropdownMenuTrigger>
      <GlassDropdownMenuContent align="end" className="sc-menu-panel" aria-label="Navegação principal">
        {links.map((a,i)=><GlassDropdownMenuItem key={a.href} onSelect={()=>window.location.assign(a.href)}><HugeiconsIcon icon={icons[i]} size={18}/>{a.textContent}</GlassDropdownMenuItem>)}
        <GlassDropdownMenuSeparator/>
        <div className="sc-glass sc-general">{contact(mobileNumber,'Fale com um advogado')}</div>
      </GlassDropdownMenuContent>
    </GlassDropdownMenu>
  ) : null)
}
phone.addEventListener('change',renderMenu)
renderMenu()

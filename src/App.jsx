import { useEffect,useRef,useState } from 'react';
import { ArrowRight,ChevronLeft,ChevronRight,Heart,Menu,Music,Navigation,Utensils,X } from 'lucide-react';
import { content } from './content.js';
import { Dialog } from './components/Dialogs.jsx';
import Rsvp from './components/Rsvp.jsx';
import { dateLabel,eventInstant,localeFor,mapsLink,remaining,timeLabel,visibleSchedule } from './utils/event.js';
import { whatsappUrl } from './utils/rsvp.js';
import en from './locales/en.json';
import ar from './locales/ar.json';

// ÉTOILE layout for the shared Event & Invitation engine.
// Data, countdown, RSVP, gallery and language logic are the master's; only the presentation differs.
const {event,settings,theme,venue,guestInfo,gallery}=content;
const start=eventInstant(event.localDateTime,event.timezone);
const deadline=settings.rsvpDeadline?eventInstant(settings.rsvpDeadline,event.timezone):NaN;
const schedule=visibleSchedule(content.schedule);
const key='safhatech:event:'+event.id+':language';
const themeStyle=Object.fromEntries(Object.entries(theme).filter(([name])=>name!=='botanical').map(([name,value])=>['--'+name,value]));
const scheduleIcons={rings:Heart,dinner:Utensils,music:Music};

// Animations only run when the visitor has not asked for reduced motion. The class is set before
// the first render so nothing flashes; without it every element is shown in its final state.
const motionAllowed=typeof window!=='undefined'&&'IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
if(motionAllowed)document.documentElement.classList.add('motion');

// Reveals [data-reveal] elements once, the first time they scroll into view.
function useReveal(){
  useEffect(()=>{
    if(!motionAllowed)return;
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('shown');observer.unobserve(entry.target);}
    }),{rootMargin:'0px 0px -8% 0px',threshold:.12});
    document.querySelectorAll('[data-reveal]').forEach(element=>observer.observe(element));
    return ()=>observer.disconnect();
  },[]);
}

// Decorative night sky (pure CSS dots) and the champagne corner frame of the invitation card.
const Sky=()=><span className="sky" aria-hidden="true" />;
const Frame=()=><span className="frame" aria-hidden="true"><i /><i /><i /><i /></span>;

function initialLanguage(){
  try {const value=localStorage.getItem(key);if(['en','ar'].includes(value))return value;} catch { /* Keep browser storage optional. */ }
  return settings.defaultLanguage;
}

function Photo({ image,lang,priority=false,className='photo' }) {
  return image&&<img src={image.src} alt={image.alt[lang]} decoding="async" loading={priority?'eager':'lazy'}
    fetchPriority={priority?'high':undefined} className={className} />;
}

// A small champagne star used as the only ornament between headings and text.
function Star() {
  return <svg className="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" /></svg>;
}

function Gallery({ lang,t }) {
  const [index,setIndex]=useState(null);
  const change=amount=>setIndex(current=>(current+amount+gallery.length)%gallery.length);
  const current=gallery[index];
  return <section id="gallery" className="section gallery-section"><div className="shell">
    <h2 className="section-title" data-reveal>{t.gallery}</h2>
    <div className="gallery-grid" data-count={Math.min(gallery.length,6)}>{gallery.map((image,i)=><button type="button" key={image.id} aria-label={image.alt[lang]} onClick={()=>setIndex(i)} data-reveal style={{'--i':i}}><Photo {...{image,lang}} /></button>)}</div>
    {current&&<Dialog title={t.gallery} t={t} close={()=>setIndex(null)} onKeyDown={event=>{
      if(gallery.length>1&&['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();change((event.key==='ArrowRight'?1:-1)*(lang==='ar'?-1:1));}
    }}><Photo image={current} lang={lang} className="photo viewer-photo" />
      <div className="gallery-controls">
        {gallery.length>1&&<button type="button" className="icon-button" aria-label={t.previous} onClick={()=>change(-1)}><ChevronLeft className="direction" /></button>}
        <p aria-live="polite">{current.caption?.[lang]??current.alt[lang]}</p>
        {gallery.length>1&&<button type="button" className="icon-button" aria-label={t.next} onClick={()=>change(1)}><ChevronRight className="direction" /></button>}
      </div></Dialog>}
  </div></section>;
}

export default function App(){
  const [lang,setLang]=useState(initialLanguage);
  const [menu,setMenu]=useState(false);
  const [now,setNow]=useState(Date.now);
  const [scrolled,setScrolled]=useState(false);
  const toggle=useRef(null);
  const t=lang==='ar'?ar:en;
  const {sections}=settings;
  const showGallery=sections.gallery&&gallery.length>0;
  const showSchedule=sections.celebration&&schedule.length>0;
  const nav=[sections.celebration&&'story',showSchedule&&'schedule',sections.venue&&'venue',showGallery&&'gallery',sections.rsvp&&'rsvp'].filter(Boolean);
  const date=dateLabel(start,event.timezone,lang);
  const startTime=timeLabel(event.localDateTime.slice(11),lang);
  const numbers=new Intl.NumberFormat(localeFor(lang),{minimumIntegerDigits:2,useGrouping:false});
  const eventImage=event.personalPhoto??event.heroFallback;
  const notes=sections.guestInfo?[guestInfo.dressCode&&[t.dress,guestInfo.dressCode],venue.parking&&[t.parking,venue.parking],
    venue.accessibility&&[t.accessibility,venue.accessibility],guestInfo.requirements&&['',guestInfo.requirements],guestInfo.notes&&['',guestInfo.notes]].filter(Boolean):[];
  const liveContact=whatsappUrl(settings);
  const deadlineText=Number.isFinite(deadline)?dateLabel(deadline,event.timezone,lang)+' · '+timeLabel(settings.rsvpDeadline.slice(11),lang):'';

  useEffect(()=>{
    document.documentElement.lang=lang;
    document.documentElement.dir=lang==='ar'?'rtl':'ltr';
    document.title=event.name[lang]+' | '+event.type[lang];
    document.querySelector('meta[name="description"]').content=event.message[lang];
    document.querySelector('meta[property="og:title"]').content=document.title;
    document.querySelector('meta[property="og:description"]').content=event.message[lang];
    document.querySelector('meta[property="og:image"]').content=new URL(eventImage.src,location.origin).href;
    try{localStorage.setItem(key,lang);}catch{ /* The current tab still works. */ }
  },[lang,eventImage]);
  useReveal();
  // The header is transparent over the opening photograph and turns solid once the page scrolls.
  useEffect(()=>{
    const update=()=>setScrolled(scrollY>40);
    update();
    addEventListener('scroll',update,{passive:true});
    return ()=>removeEventListener('scroll',update);
  },[]);
  useEffect(()=>{
    if(!sections.countdown&&!Number.isFinite(deadline))return;
    const id=setInterval(()=>setNow(Date.now()),1000);
    return ()=>clearInterval(id);
  },[sections.countdown]);

  return <div className="site" style={themeStyle}>
    <a className="skip" href="#main">{t.skip}</a>
    <header className={'topbar'+(scrolled?' is-scrolled':'')+(menu?' is-open':'')} onKeyDown={event=>{
      if(event.key==='Escape'&&menu){setMenu(false);toggle.current?.focus();}
    }}><div className="shell header-inner">
      <a className="monogram" href="#home" aria-label={event.name[lang]} onClick={()=>setMenu(false)}>
        {event.logo?<img src={event.logo} alt="" />:event.initials[lang]}</a>
      <nav id="event-navigation" className={menu?'navigation expanded':'navigation'} aria-label={t.menu}>
        {nav.map((item,i)=><a key={item} href={'#'+item} style={{'--i':i}} onClick={()=>setMenu(false)}>{t[item]}</a>)}
      </nav>
      <div className="header-actions"><button type="button" className="language" aria-label={t.language} onClick={()=>setLang(lang==='en'?'ar':'en')} dir="ltr">
        <span className={lang==='en'?'active':''}>EN</span><span aria-hidden="true">/</span><span className={lang==='ar'?'active':''}>AR</span></button>
        {!!nav.length&&<button type="button" className="icon-button menu-button" ref={toggle} aria-label={menu?t.close:t.menu}
          aria-expanded={menu} aria-controls="event-navigation" onClick={()=>setMenu(!menu)}>{menu?<X />:<Menu />}</button>}</div>
    </div></header>
    <main id="main" tabIndex={-1}>
      {/* Opening: names over the couple's photograph, then the date and live countdown. */}
      <section id="home" className="hero">
        <Photo image={eventImage} lang={lang} priority className="hero-photo" /><Sky /><Frame />
        <div className="shell hero-copy">
          <p className="eyebrow">{event.heading[lang]}</p>
          <h1>{event.name[lang]}</h1>
          <p className="hero-message">{event.message[lang]}</p>
          <p className="hero-date"><span>{date}</span><Star /><bdi>{startTime}</bdi>{sections.venue&&<><Star /><span>{venue.name[lang]}</span></>}</p>
          {sections.rsvp&&<a className="button champagne" href="#rsvp">{event.cta[lang]}<ArrowRight className="direction" size={18} aria-hidden="true" /></a>}
        </div>
      </section>
      {sections.countdown&&<section className="countdown-band" aria-label={t.until}><Sky /><div className="shell">
        {now>=start?<p role="status" className="event-started">{event.pastMessage[lang]}</p>:<>
          <p className="eyebrow">{t.until}</p>
          <dl className="countdown" aria-label={date}>{Object.entries(remaining(start,now)).map(([unit,value])=><div key={unit}>
            <dd><span key={value} className="tick">{numbers.format(value)}</span></dd><dt>{t[unit]}</dt></div>)}</dl></>}
      </div></section>}
      {sections.celebration&&<section id="story" className="section story"><div className="shell story-grid">
        {event.celebrationPhoto&&<figure className="story-photo" data-reveal><Photo image={event.celebrationPhoto} lang={lang} /></figure>}
        <div className="story-copy" data-reveal><p className="eyebrow">{t.story}</p><h2>{event.celebrationTitle[lang]}</h2>
          <p className="lead">{event.celebrationIntro[lang]}</p><p className="signature">{event.hosts[lang]}</p></div>
      </div></section>}
      {showSchedule&&<section id="schedule" className="section schedule"><Sky /><div className="shell">
        <div data-reveal><p className="eyebrow">{date}</p><h2 className="section-title">{t.evening}</h2></div>
        <ol className="timeline" data-reveal style={{'--n':schedule.length}}>{schedule.map((item,i)=>{
          const Icon=scheduleIcons[item.icon];
          return <li key={item.id} style={{'--i':i}}><span className="node" aria-hidden="true" /><span className="time"><bdi>{item.time?timeLabel(item.time,lang):t.afterwards}</bdi></span>
            <div><h3>{Icon&&<Icon size={18} aria-hidden="true" />}{item.title[lang]}</h3>{item.description&&<p>{item.description[lang]}</p>}</div></li>;
        })}</ol>
      </div></section>}
      {sections.venue&&<section id="venue" className="section venue">
        {venue.image&&<div className="venue-media" data-reveal><Photo image={venue.image} lang={lang} className="venue-photo" /></div>}
        <div className="shell venue-card-wrap"><div className="venue-card" data-reveal>
          <p className="eyebrow">{venue.heading[lang]}</p><h2>{venue.name[lang]}</h2><p className="venue-location">{venue.location[lang]}</p>
          <p>{venue.description[lang]}</p>
          {!!notes.length&&<dl className="details" aria-label={t.details}>{notes.map(([label,value])=><div key={value.en}>
            {label&&<dt>{label}</dt>}<dd>{value[lang]}</dd></div>)}</dl>}
          {mapsLink(venue.mapsUrl)&&<a className="button outline" href={venue.mapsUrl} target="_blank" rel="noopener noreferrer">{t.directions}<Navigation size={17} aria-hidden="true" /></a>}
        </div></div>
      </section>}
      {!sections.venue&&!!notes.length&&<div className="shell guest-info">{notes.map(([label,value])=><p key={value.en}>{label&&<strong>{label} · </strong>}{value[lang]}</p>)}</div>}
      {showGallery&&<Gallery {...{lang,t}} />}
      {sections.rsvp&&<Rsvp {...{event,settings,lang,t,deadline,now,deadlineText}} />}
    </main>
    <footer className="footer"><Sky /><div className="shell" data-reveal>
      <Star /><p className="closing">{event.closing[lang]}</p><p className="footer-names">{event.hosts[lang]}</p>
      <p className="footer-date">{date}</p>
      {liveContact&&<a href={liveContact} target="_blank" rel="noopener noreferrer">{t.contact}</a>}
    </div></footer>
  </div>;
}

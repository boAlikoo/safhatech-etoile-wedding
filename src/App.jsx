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
    <h2 className="section-title">{t.gallery}</h2>
    <div className="gallery-grid">{gallery.map((image,i)=><button type="button" key={image.id} aria-label={image.alt[lang]} onClick={()=>setIndex(i)}><Photo {...{image,lang}} /></button>)}</div>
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
  useEffect(()=>{
    if(!sections.countdown&&!Number.isFinite(deadline))return;
    const id=setInterval(()=>setNow(Date.now()),1000);
    return ()=>clearInterval(id);
  },[sections.countdown]);

  return <div className="site" style={themeStyle}>
    <a className="skip" href="#main">{t.skip}</a>
    <header className="topbar" onKeyDown={event=>{
      if(event.key==='Escape'&&menu){setMenu(false);toggle.current?.focus();}
    }}><div className="shell header-inner">
      <a className="monogram" href="#home" aria-label={event.name[lang]} onClick={()=>setMenu(false)}>
        {event.logo?<img src={event.logo} alt="" />:event.initials[lang]}</a>
      <nav id="event-navigation" className={menu?'navigation expanded':'navigation'} aria-label={t.menu}>
        {nav.map(item=><a key={item} href={'#'+item} onClick={()=>setMenu(false)}>{t[item]}</a>)}
      </nav>
      <div className="header-actions"><button type="button" className="language" aria-label={t.language} onClick={()=>setLang(lang==='en'?'ar':'en')} dir="ltr">
        <span className={lang==='en'?'active':''}>EN</span><span aria-hidden="true">/</span><span className={lang==='ar'?'active':''}>AR</span></button>
        {!!nav.length&&<button type="button" className="icon-button menu-button" ref={toggle} aria-label={menu?t.close:t.menu}
          aria-expanded={menu} aria-controls="event-navigation" onClick={()=>setMenu(!menu)}>{menu?<X />:<Menu />}</button>}</div>
    </div></header>
    <main id="main" tabIndex={-1}>
      {/* Opening: names over the couple's photograph, then the date and live countdown. */}
      <section id="home" className="hero">
        <Photo image={eventImage} lang={lang} priority className="hero-photo" />
        <div className="shell hero-copy">
          <p className="eyebrow">{event.heading[lang]}</p>
          <h1>{event.name[lang]}</h1>
          <p className="hero-message">{event.message[lang]}</p>
          <p className="hero-date"><span>{date}</span><Star /><bdi>{startTime}</bdi>{sections.venue&&<><Star /><span>{venue.name[lang]}</span></>}</p>
          {sections.rsvp&&<a className="button champagne" href="#rsvp">{event.cta[lang]}<ArrowRight className="direction" size={18} aria-hidden="true" /></a>}
        </div>
      </section>
      {sections.countdown&&<section className="countdown-band" aria-label={t.until}><div className="shell">
        {now>=start?<p role="status" className="event-started">{event.pastMessage[lang]}</p>:<>
          <p className="eyebrow">{t.until}</p>
          <dl className="countdown" aria-label={date}>{Object.entries(remaining(start,now)).map(([unit,value])=><div key={unit}>
            <dd>{numbers.format(value)}</dd><dt>{t[unit]}</dt></div>)}</dl></>}
      </div></section>}
      {sections.celebration&&<section id="story" className="section story"><div className="shell story-grid">
        {event.celebrationPhoto&&<figure className="story-photo"><Photo image={event.celebrationPhoto} lang={lang} /></figure>}
        <div className="story-copy"><p className="eyebrow">{t.story}</p><h2>{event.celebrationTitle[lang]}</h2>
          <p className="lead">{event.celebrationIntro[lang]}</p><p className="signature">{event.hosts[lang]}</p></div>
      </div></section>}
      {showSchedule&&<section id="schedule" className="section schedule"><div className="shell">
        <p className="eyebrow">{date}</p><h2 className="section-title">{t.evening}</h2>
        <ol className="timeline">{schedule.map(item=>{
          const Icon=scheduleIcons[item.icon];
          return <li key={item.id}><span className="time"><bdi>{item.time?timeLabel(item.time,lang):t.afterwards}</bdi></span>
            <div><h3>{Icon&&<Icon size={18} aria-hidden="true" />}{item.title[lang]}</h3>{item.description&&<p>{item.description[lang]}</p>}</div></li>;
        })}</ol>
      </div></section>}
      {sections.venue&&<section id="venue" className="section venue">
        {venue.image&&<Photo image={venue.image} lang={lang} className="venue-photo" />}
        <div className="shell venue-card-wrap"><div className="venue-card">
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
    <footer className="footer"><div className="shell">
      <Star /><p className="closing">{event.closing[lang]}</p><p className="footer-names">{event.hosts[lang]}</p>
      <p className="footer-date">{date}</p>
      {liveContact&&<a href={liveContact} target="_blank" rel="noopener noreferrer">{t.contact}</a>}
    </div></footer>
  </div>;
}

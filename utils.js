// Utilities
function shuffle(arr){
  for(let i=arr.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]]=[arr[j],arr[i]];
  }
  return arr;
}

function normalizeAnswer(s){
  return (s||'')
    .toString()
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'')
    .replace(/['’`]/g,'')
    .replace(/[^a-z0-9\s-]/g,'')
    .replace(/[-_]+/g,' ')
    .replace(/\s+/g,' ')
    .trim();
}

function formatTime(sec){
  const m = Math.floor(sec/60);
  const s = sec%60;
  return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');
}

async function loadJSON(path){
  const r = await fetch(path, {cache:'no-store'});
  if(!r.ok) throw new Error('Failed to load '+path);
  return await r.json();
}

function flagUrl(alpha2){
  const code = alpha2.toLowerCase();
  // FlagCDN supports ISO 3166-1 alpha-2 flags in PNG/SVG
  return `https://flagcdn.com/w640/${code}.png`;
}

function getDisplayNames(lang){
  try{
    if(typeof Intl !== 'undefined' && Intl.DisplayNames){
      return new Intl.DisplayNames([lang], {type:'region'});
    }
  }catch(e){}
  return null;
}

/* QUICK CUSTOMIZATION: replace the sample names, wedding date and event details below. */
const CONFIG = {
  bride: 'Munima',
  groom: 'Tanveer',
  weddingDate: '2027-03-11T17:30:00', // YYYY-MM-DDTHH:MM:SS (24-hour local time)
  weddingYear: '2027'
};

const $ = (id) => document.getElementById(id);
const audio = $('weddingSong');
const envelope = $('envelope');
let selectedSide = '';

function revealInvitation() {
  if (envelope.classList.contains('open')) return;
  envelope.classList.add('open');
  audio.volume = 0.55;
  audio.currentTime = 0;
  audio.play().then(() => { $('musicToggle').hidden = false; $('musicToggle').classList.add('playing'); }).catch(() => { $('musicToggle').hidden = false; });
  for (let n = 0; n < 90; n++) {
    const p = document.createElement('i');
    p.style.cssText = `left:${Math.random()*100}%;--s:${2+Math.random()*4}px;--t:${3+Math.random()*3}s;--d:${1+Math.random()*3}s`;
    $('dust').appendChild(p);
  }
  window.setTimeout(() => envelope.classList.add('closing'), 6200);
  window.setTimeout(() => {
    $('envelopeScreen').classList.add('hidden');
    $('sideScreen').classList.remove('hidden');
    $('sideScreen').classList.add('show');
  }, 7600);
}
$('unsealButton').addEventListener('click', revealInvitation);
$('musicToggle').addEventListener('click', async () => {
  if (audio.paused) { try { await audio.play(); $('musicToggle').classList.add('playing'); } catch {} }
  else { audio.pause(); $('musicToggle').classList.remove('playing'); }
});
function enterSite() {
  $('sideScreen').classList.add('hidden');
  $('site').classList.remove('hidden');
  $('site').classList.add('revealed');
  document.querySelectorAll('.script-heading').forEach(el => {
    el.innerHTML = el.innerHTML.replaceAll('Bride', CONFIG.bride).replaceAll('Groom', CONFIG.groom);
  });
  document.querySelector('.monogram').innerHTML = `${CONFIG.bride.charAt(0)} <span>&</span> ${CONFIG.groom.charAt(0)}`;
  document.querySelector('.footer-mark').innerHTML = `${CONFIG.bride.charAt(0)} <span>&</span> ${CONFIG.groom.charAt(0)}`;
  document.querySelector('.footer-small').textContent = `Made with love · ${CONFIG.weddingYear}`;
  updateCountdown();
}
document.querySelectorAll('.side-card').forEach(btn => btn.addEventListener('click', () => { selectedSide = btn.dataset.side; enterSite(); }));
$('skipSide').addEventListener('click', enterSite);

function updateCountdown() {
  const target = new Date(CONFIG.weddingDate).getTime();
  if (Number.isNaN(target)) { $('countdownNote').textContent = 'Add a valid wedding date in script.js'; return; }
  const diff = target - Date.now();
  if (diff <= 0) { $('countdownNote').textContent = 'The celebrations have begun!'; ['days','hours','minutes','seconds'].forEach(id => $(id).textContent = '00'); return; }
  $('days').textContent = Math.floor(diff / 86400000);
  $('hours').textContent = Math.floor(diff % 86400000 / 3600000).toString().padStart(2,'0');
  $('minutes').textContent = Math.floor(diff % 3600000 / 60000).toString().padStart(2,'0');
  $('seconds').textContent = Math.floor(diff % 60000 / 1000).toString().padStart(2,'0');
}
setInterval(updateCountdown, 1000);

$('shareButton').addEventListener('click', async () => {
  const shareData = { title: 'Wedding Invitation', text: `Join us to celebrate ${CONFIG.bride} & ${CONFIG.groom}!`, url: location.href };
  if (navigator.share) { try { await navigator.share(shareData); } catch {} }
  else if (navigator.clipboard) { await navigator.clipboard.writeText(location.href); $('shareButton').textContent = 'Link copied ✓'; }
});

document.querySelectorAll('.save-date').forEach(btn => btn.addEventListener('click', () => {
  const title = btn.dataset.event;
  const date = btn.dataset.date;
  const locationText = btn.dataset.location;
  const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nSUMMARY:${title}\nDTSTART:${date.replaceAll('-','').replaceAll(':','').replace(' ','T')}\nLOCATION:${locationText}\nEND:VEVENT\nEND:VCALENDAR`;
  const blob = new Blob([ics], {type:'text/calendar'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = `${title.toLowerCase().replaceAll(' ','-')}.ics`; a.click(); URL.revokeObjectURL(url);
}));

// Rose petals behind the side selection
const petalColours = ['#f4b6c2','#ee97a8','#f8cdd4','#d9667c','#fbe0dc','#e8808f'];
for (let n = 0; n < 60; n++) {
  const p = document.createElement('i');
  const t = 7 + Math.random() * 8;
  p.style.cssText = `left:${Math.random()*100}%;--s:${6+Math.random()*6}px;--c:${petalColours[n%6]};--t:${t}s;--d:${-Math.random()*t}s;--x:${Math.random()*120-60}px`;
  $('petals').appendChild(p);
}

// Function cards play only while on screen
const seen = new IntersectionObserver(list => list.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()), { threshold: 0.4 });
document.querySelectorAll('.event-page video').forEach(v => {
  seen.observe(v);
  if (v.src.startsWith('data:')) fetch(v.src).then(r => r.blob()).then(b => { v.src = URL.createObjectURL(b); });
});

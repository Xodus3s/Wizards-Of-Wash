
// Smooth scroll on nav links
document.querySelectorAll('header nav a').forEach(a=>{
  a.addEventListener('click', e=>{
    const href = a.getAttribute('href');
    if(href && href.startsWith('#')){
      e.preventDefault();
      document.querySelector(href)?.scrollIntoView({behavior:'smooth'});
    }
  });
});

// Beginner pricing packages
const PACKAGES = [
  {id:'winter', title:'Winter Package (Limited Time)', hours:6, startPrice:220, type:'full', img:'assets/photo_01.png'},
  {id:'basic-int', title:'Basic Interior', hours:2.5, startPrice:50, type:'interior', img:'assets/photo_02.png'},
  {id:'prem-int', title:'Premium Interior', hours:4, startPrice:100, type:'interior', img:'assets/photo_03.png'},
  {id:'basic-ext', title:'Basic Exterior', hours:1.5, startPrice:60, type:'exterior', img:'assets/photo_06.png'},
  {id:'prem-ext', title:'Premium Exterior', hours:3, startPrice:120, type:'exterior', img:'assets/photo_05.png'},
  {id:'basic-full', title:'Basic Full Detail', hours:4.5, startPrice:140, type:'full', img:'assets/photo_04.png'},
  {id:'prem-full', title:'Premium Full Detail', hours:7, startPrice:240, type:'full', img:'assets/photo_07.png'},
];

// Booking modal
const BOOKING_WEBHOOK_URL = 'https://script.google.com/macros/s/PASTE_YOUR_DEPLOYED_WEB_APP_URL/exec'; // Replace after you deploy GAS

const grid = document.getElementById('packageGrid');
const tabs = document.querySelectorAll('.tab');

function renderPackages(filter='all'){
  grid.innerHTML='';
  PACKAGES.filter(p=> filter==='all' || p.type===filter).forEach(p=>{
    const el = document.createElement('article');
    el.className = 'package';
    el.innerHTML = `
      <img src="${p.img}" alt="${p.title}">
      <div class="meta">${p.hours} hr • <span class="muted">Starting at</span></div>
      <div class="title">${p.title}</div>
      <div class="price">$${p.startPrice}</div>
      <button class="btn outline" data-book="${p.id}">Book</button>
    `;
    grid.appendChild(el);
  });
}
renderPackages();
tabs.forEach(t=> t.addEventListener('click', ()=>{
  tabs.forEach(x=>x.classList.remove('active'));
  t.classList.add('active');
  renderPackages(t.dataset.filter);
}));

const modal = document.getElementById('bookingModal');
const bookBtn = document.getElementById('bookBtn');
bookBtn?.addEventListener('click', ()=> openBooking());

grid.addEventListener('click', (e)=>{
  const btn = e.target.closest('[data-book]');
  if(!btn) return;
  const id = btn.getAttribute('data-book');
  openBooking(id);
});

function openBooking(pkgId){
  const select = document.getElementById('bookingPackage');
  select.innerHTML = PACKAGES.map(p=> `<option value="${p.id}">${p.title} — starting at $${p.startPrice}</option>`).join('');
  if(pkgId){ select.value = pkgId; }
  // Date min = today
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth()+1).padStart(2,'0');
  const dd = String(today.getDate()).padStart(2,'0');
  document.getElementById('bookingDate').min = `${yyyy}-${mm}-${dd}`;
  buildTimes();
  updateSummary();
  modal.showModal();
}

document.getElementById('bookingPackage').addEventListener('change', updateSummary);
document.getElementById('bookingDate').addEventListener('change', ()=>{ buildTimes(); updateSummary(); });
document.getElementById('bookingTime').addEventListener('change', updateSummary);

function buildTimes(){
  const select = document.getElementById('bookingTime');
  const times = ['08:00 AM','09:00 AM','10:00 AM','12:00 PM','01:00 PM','02:00 PM','03:00 PM'];
  select.innerHTML = '<option value=\"\">Select a time</option>' + times.map(t=> `<option>${t}</option>`).join('');
}

function updateSummary(){
  const p = PACKAGES.find(x=> x.id === document.getElementById('bookingPackage').value) || PACKAGES[0];
  const date = document.getElementById('bookingDate').value;
  const time = document.getElementById('bookingTime').value;
  const addr1 = document.getElementById('addr1').value;
  const city = document.getElementById('city').value;
  const state = document.getElementById('state').value;
  const zip = document.getElementById('zip').value;

  const summary = `
    <div><strong>Package:</strong> ${p.title}</div>
    <div><strong>Estimated time:</strong> ${p.hours} hr</div>
    <div><strong>Starting at:</strong> $${p.startPrice}</div>
    <hr>
    <div><strong>Date:</strong> ${date || '—'}</div>
    <div><strong>Time:</strong> ${time || '—'}</div>
    <div><strong>Address:</strong> ${addr1 ? addr1 + ', ' : ''}${city} ${state} ${zip}</div>
  `;
  document.getElementById('summaryContent').innerHTML = summary;
}

['addr1','addr2','city','state','zip'].forEach(id=>{
  const el = document.getElementById(id);
  el && el.addEventListener('input', updateSummary);
});

document.getElementById('confirmBooking').addEventListener('click', async ()=>{
  const pkg = document.getElementById('bookingPackage').value;
  const date = document.getElementById('bookingDate').value;
  const time = document.getElementById('bookingTime').value;
  if(!pkg || !date || !time){ alert('Please choose a package, date, and time.'); return; }

  const p = PACKAGES.find(x=> x.id === pkg);
  const payload = {
    packageId: pkg,
    packageTitle: p?.title,
    hours: p?.hours,
    startPrice: p?.startPrice,
    date,
    time,
    address: {
      line1: document.getElementById('addr1').value,
      line2: document.getElementById('addr2').value,
      city: document.getElementById('city').value,
      state: document.getElementById('state').value,
      zip: document.getElementById('zip').value,
    }
  };

  try{
    if(!BOOKING_WEBHOOK_URL.includes('PASTE_YOUR_DEPLOYED_WEB_APP_URL')){
      await fetch(BOOKING_WEBHOOK_URL, {
        method:'POST',
        mode:'no-cors',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify(payload)
      });
    } else {
      console.warn('Set BOOKING_WEBHOOK_URL in script.js to your Web App URL to create Google Calendar events.');
    }
  }catch(err){ console.error(err); }

  modal.close();
  alert('Thanks! Your booking request has been submitted. We will confirm final pricing and details via text/email.');
});

// Contact form (demo)
document.getElementById('contactForm').addEventListener('submit', (e)=>{
  e.preventDefault();
  alert('Thanks! We received your message and will get back to you shortly.');
  e.target.reset();
});

// Close modal on X
document.querySelector('#bookingModal .icon').addEventListener('click', ()=> modal.close());

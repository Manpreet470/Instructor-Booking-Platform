const params = new URLSearchParams(window.location.search);
const instructorId = params.get('id');

async function loadProfile() {
  const res = await fetch(`/api/student/instructors/${instructorId}`);
  const profile = await res.json();
  
  const userId = profile.userId?._id || '1234567890';
  const phoneHash = userId.toString().substring(0, 10);
  const fakePhone = '+91 ' + phoneHash.replace(/\D/g, '0').padEnd(10, '0');
  const fakeAddress = '123 Main Street, Studio ' + (parseInt(phoneHash.replace(/\D/g, '0').substring(0, 3), 10) % 100) + ', City Center';
  
  const mode = profile.mode || 'Online';

  document.getElementById('profileDetails').innerHTML = `
    <h1>${profile.userId.name}</h1>
    <p class="mb-2 text-lg text-secondary">${profile.bio || 'No bio available.'}</p>
    
    <div class="profile-stats">
      <div>
        <strong>Experience:</strong><br/>
        <span class="text-secondary">${profile.experience || 0} years</span>
      </div>
      <div>
        <strong>Languages:</strong><br/>
        <span class="text-secondary">${(profile.languages || []).join(', ')}</span>
      </div>
    </div>
    
    <div class="profile-card">
      <h3 class="profile-card-title">Contact Information</h3>
      <p class="contact-item contact-item-mb">
        <svg class="contact-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
        ${profile.userId?.email || 'Unavailable'}
      </p>
      <p class="contact-item ${mode === 'Offline' ? 'contact-item-mb' : 'mb-0'}">
        <svg class="contact-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
        ${fakePhone}
      </p>
      ${mode === 'Offline' || mode === 'Both' ? `
      <p class="contact-item mb-0">
        <svg class="contact-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.243-4.243a8 8 0 1111.314 0z"></path><path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
        ${fakeAddress}
      </p>` : ''}
    </div>
  `;
}

async function loadSlots() {
  const res = await fetch(`/api/student/instructors/${instructorId}/availability`);
  const slots = await res.json();
  const container = document.getElementById('slotsList');
  
  if (!Array.isArray(slots)) {
    let errorMsg = slots.message || 'Unknown error';
    if (errorMsg.includes('timed out') || errorMsg.includes('buffering') || errorMsg.includes('timeout') || errorMsg.includes('bufferCommands')) {
       errorMsg = 'Database connection failed. Please ensure MONGO_URI is set in your AI Studio secrets and the database is seeded.';
    }
    container.innerHTML = `<p class="error-message">Failed to load slots: ${errorMsg}</p>`;
    return;
  }

  if (slots.length === 0) {
    container.innerHTML = '<p>No available slots.</p>';
    return;
  }

  slots.forEach(slot => {
    const div = document.createElement('div');
    div.className = 'card';
    const slotService = slot.service || 'General Session';
    div.innerHTML = `
      <p class="mb-1"><strong>Service:</strong> ${slotService}</p>
      <p class="mb-1"><strong>Date:</strong> ${slot.date}</p>
      <p class="mb-1"><strong>Time:</strong> ${slot.startTime} - ${slot.endTime}</p>
      <p class="mb-2"><strong>Mode:</strong> ${slot.mode || 'Online'}</p>
      <button class="btn btn-primary" onclick="bookSlot('${slot._id}', '${slotService}')">Book Slot</button>
    `;
    container.appendChild(div);
  });
}

async function bookSlot(availabilityId, service) {
  const token = localStorage.getItem('token');
  if(!token) return window.location.href = '/login';

  const res = await fetch('/api/booking', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ instructorId, availabilityId, service })
  });

  if (res.ok) {
    alert('Booking Confirmed!');
    window.location.href = '/student/dashboard';
  } else {
    const err = await res.json();
    alert('Error: ' + err.message);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (instructorId) {
    loadProfile();
    loadSlots();
  }
});

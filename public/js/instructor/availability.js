async function loadSlots() {
  const token = localStorage.getItem('token');
  const res = await fetch('/api/instructor/availability', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const slots = await res.json();
  const container = document.getElementById('slotsList');
  container.innerHTML = '';
  
  if (!Array.isArray(slots)) {
    let errorMsg = slots.message || 'Unknown error';
    if (errorMsg.includes('timed out') || errorMsg.includes('buffering') || errorMsg.includes('timeout') || errorMsg.includes('bufferCommands')) {
       errorMsg = 'Database connection failed. Please ensure MONGO_URI is set in your AI Studio secrets and the database is seeded.';
    }
    container.innerHTML = `<p class="error-message">Failed to load slots: ${errorMsg}</p>`;
    return;
  }

  slots.forEach(slot => {
    const div = document.createElement('div');
    div.className = 'card';
    div.innerHTML = `
      <p><strong>Service:</strong> ${slot.service || 'General Session'}</p>
      <p><strong>Date:</strong> ${slot.date}</p>
      <p><strong>Time:</strong> ${slot.startTime} - ${slot.endTime}</p>
      <p><strong>Mode:</strong> ${slot.mode || 'Online'}</p>
      <p><strong>Status:</strong> ${slot.status}</p>
      <button onclick="deleteSlot('${slot._id}')" class="btn btn-outline btn-danger mt-1">Delete</button>
    `;
    container.appendChild(div);
  });
}

async function loadServices() {
  const token = localStorage.getItem('token');
  const res = await fetch('/api/instructor/profile', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (res.ok) {
    const profile = await res.json();
    const serviceSelect = document.getElementById('service');
    if (profile.services && profile.services.length > 0) {
      serviceSelect.innerHTML = '';
      profile.services.forEach(s => {
        const option = document.createElement('option');
        option.value = s.name;
        option.textContent = s.name;
        serviceSelect.appendChild(option);
      });
    }
  }
}

document.getElementById('slotForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const token = localStorage.getItem('token');
  const date = document.getElementById('date').value;
  const startTime = document.getElementById('startTime').value;
  const endTime = document.getElementById('endTime').value;
  const service = document.getElementById('service').value;
  const mode = document.getElementById('mode').value;

  await fetch('/api/instructor/availability', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ date, startTime, endTime, service, mode })
  });

  document.getElementById('slotForm').reset();
  loadSlots();
});

async function deleteSlot(id) {
  const token = localStorage.getItem('token');
  await fetch(`/api/instructor/availability/${id}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  loadSlots();
}

document.addEventListener('DOMContentLoaded', () => {
  loadSlots();
  loadServices();
});

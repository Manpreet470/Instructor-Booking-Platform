let currentFilter = 'upcoming';

function setFilter(filter) {
  currentFilter = filter;
  document.getElementById('tab-upcoming').className = filter === 'upcoming' ? 'btn btn-outline tab-active' : 'btn btn-outline tab-inactive';
  document.getElementById('tab-history').className = filter === 'history' ? 'btn btn-outline tab-active' : 'btn btn-outline tab-inactive';
  loadBookings();
}

async function loadBookings() {
  const token = localStorage.getItem('token');
  if(!token) return window.location.href = '/login';

  try {
    const res = await fetch('/api/booking', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const bookings = await res.json();
    const container = document.getElementById('bookingsList');
    container.innerHTML = '';
    
    if (!Array.isArray(bookings)) {
      let errorMsg = bookings.message || 'Unknown error';
      if (errorMsg.includes('timed out') || errorMsg.includes('buffering') || errorMsg.includes('timeout') || errorMsg.includes('bufferCommands')) {
         errorMsg = 'Database connection failed. Please ensure MONGO_URI is set in your AI Studio secrets and the database is seeded.';
      }
      container.innerHTML = `<p class="error-message">Failed to load bookings: ${errorMsg}</p>`;
      return;
    }

    const filteredBookings = bookings.filter(b => {
      if (currentFilter === 'upcoming') {
        return b.status === 'confirmed' || b.status === 'pending';
      } else {
        return b.status === 'completed' || b.status === 'cancelled';
      }
    });

    if (filteredBookings.length === 0) {
      container.innerHTML = '<p>No bookings found.</p>';
      return;
    }

    // Fetch instructors to get mode (profile)
    const profilesRes = await fetch('/api/student/instructors');
    const profiles = await profilesRes.json();
    const profileMap = {};
    if (Array.isArray(profiles)) {
      profiles.forEach(p => {
        if (p.userId && p.userId._id) {
          profileMap[p.userId._id] = p;
        }
      });
    }

    filteredBookings.forEach(b => {
      const div = document.createElement('div');
      div.className = 'card card-flex';
      
      let badgeClass = '';
      let badgeText = '';
      if (b.status === 'confirmed') {
        badgeClass = 'badge-success';
        badgeText = 'Confirmed';
      } else if (b.status === 'pending') {
        badgeClass = 'badge-warning';
        badgeText = 'Pending';
      } else if (b.status === 'cancelled') {
        badgeClass = 'badge-danger';
        badgeText = 'Cancelled';
      } else if (b.status === 'completed') {
        badgeClass = 'badge-info';
        badgeText = 'Completed';
      } else {
        badgeClass = '';
        badgeText = b.status;
      }
                       
      const profile = profileMap[b.instructorId?._id] || {};
      const mode = b.availabilityId?.mode || profile.mode || 'Online';
      const duration = calculateDuration(b.availabilityId?.startTime, b.availabilityId?.endTime);
      
      let contactInfo = '';
      // Generate consistent fake phone and address based on instructor ID
      const phoneHash = (b.instructorId?._id || '1234567890').toString().substring(0, 10);
      const fakePhone = '+91 ' + phoneHash.replace(/\D/g, '0').padEnd(10, '0');
      const fakeAddress = '123 Main Street, Studio ' + (parseInt(phoneHash.replace(/\D/g, '0').substring(0, 3), 10) % 100) + ', City Center';
      
      const emailMobileHtml = `
        <p class="contact-item">
          <svg class="contact-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
          ${b.instructorId?.email || 'Unavailable'} (Contact for link/code)
        </p>
        <p class="contact-item">
          <svg class="contact-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
          ${fakePhone}
        </p>
      `;

      if (mode === 'Online' || mode === 'Both') {
        contactInfo += `
          <div class="contact-info">
            ${emailMobileHtml}
            ${b.status === 'confirmed' ? `
            <a href="https://meet.google.com/" target="_blank" class="btn btn-primary btn-full mt-2">
              <svg class="contact-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
              Click to Join Google Meet
            </a>` : ''}
          </div>
        `;
      } else {
        contactInfo += `
          <div class="contact-info">
            ${emailMobileHtml}
            <p class="contact-item mt-1">
              <svg class="contact-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.243-4.243a8 8 0 1111.314 0z"></path><path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
              ${fakeAddress}
            </p>
          </div>
        `;
      }

      let actionButtons = '';
      if (b.status === 'confirmed' || b.status === 'pending') {
        actionButtons = `
          <div class="booking-actions">
            <a href="/student/instructorProfile?id=${b.instructorId?._id}" class="btn btn-outline flex-1">View Instructor</a>
            <button onclick="cancelBooking('${b._id}')" class="btn btn-outline btn-danger flex-1">Cancel Booking</button>
          </div>
        `;
      } else if (b.status === 'completed') {
        actionButtons = `
          <div class="booking-actions">
            <a href="/student/instructorProfile?id=${b.instructorId?._id}" class="btn btn-outline flex-1">View Instructor</a>
            <button onclick="leaveReview('${b._id}')" class="btn btn-primary flex-1">Leave Review</button>
          </div>
        `;
      } else {
        actionButtons = `
          <div class="booking-actions">
            <a href="/student/instructorProfile?id=${b.instructorId?._id}" class="btn btn-outline btn-full">View Instructor</a>
          </div>
        `;
      }

      div.innerHTML = `
        <div>
          <div class="booking-header">
            <h3 class="booking-title">${b.service}</h3>
            <span class="badge ${badgeClass} booking-badge">${badgeText}</span>
          </div>
          
          <p class="booking-instructor">
            <svg class="contact-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
            ${b.instructorId?.name || 'Unknown Instructor'}
          </p>
          
          <div class="booking-grid">
            <div class="booking-detail">
              <svg class="contact-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
              ${b.availabilityId?.date || 'N/A'}
            </div>
            <div class="booking-detail">
              <svg class="contact-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              ${b.availabilityId?.startTime || ''}
            </div>
            <div class="booking-detail">
              <svg class="contact-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              ${duration}
            </div>
            <div class="booking-detail">
              <svg class="contact-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"></path></svg>
              ${mode === 'Both' ? 'Online' : mode}
            </div>
          </div>
          
          ${contactInfo}
        </div>
        ${actionButtons}
      `;
      container.appendChild(div);
    });
  } catch (error) {
    console.error('Error loading bookings:', error);
  }
}

function calculateDuration(start, end) {
  if (!start || !end) return 'N/A';
  try {
    const [h1, m1] = start.split(':').map(Number);
    const [h2, m2] = end.split(':').map(Number);
    let diffMins = (h2 * 60 + m2) - (h1 * 60 + m1);
    if (diffMins < 0) diffMins += 24 * 60;
    
    if (diffMins === 60) return '1 Hour';
    if (diffMins > 60) return `${Math.floor(diffMins/60)} Hr ${diffMins%60} Min`;
    return `${diffMins} Mins`;
  } catch (e) {
    return 'Unknown';
  }
}

async function cancelBooking(id) {
  if (!confirm('Are you sure you want to cancel this booking?')) return;
  const token = localStorage.getItem('token');
  try {
    const res = await fetch(`/api/booking/${id}/status`, {
      method: 'PATCH',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({ status: 'cancelled' })
    });
    if (res.ok) {
      loadBookings();
    } else {
      const data = await res.json();
      alert(data.message || 'Error cancelling booking');
    }
  } catch (error) {
    alert('An error occurred');
  }
}

function leaveReview(id) {
  alert('Review functionality coming soon!');
}

document.addEventListener('DOMContentLoaded', loadBookings);

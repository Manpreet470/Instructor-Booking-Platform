async function loadInstructors(category = '') {
  try {
    const res = await fetch(`/api/student/instructors?category=${category}`);
    const data = await res.json();
    const container = document.getElementById('instructorsList');
    container.innerHTML = '';
    
    if (!Array.isArray(data)) {
      console.error('Expected array of instructors, got:', data);
      let errorMsg = data.message || 'Unknown error';
      if (errorMsg.includes('timed out') || errorMsg.includes('buffering') || errorMsg.includes('timeout') || errorMsg.includes('bufferCommands')) {
         errorMsg = 'Database connection failed. Please ensure MONGO_URI is set in your AI Studio secrets and the database is seeded.';
      }
      container.innerHTML = `<p class="error-message">Failed to load instructors: ${errorMsg}</p>`;
      return;
    }

    data.forEach(profile => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <h3 class="mb-1">${profile.userId.name}</h3>
        <p class="mb-2"><strong>Services:</strong> ${profile.services.map(s => s.name).join(', ') || 'N/A'}</p>
        <p class="mb-2">⭐ ${profile.rating} (${profile.experience} years exp)</p>
        <a href="/student/instructorProfile?id=${profile.userId._id}" class="btn btn-outline">View Profile</a>
      `;
      container.appendChild(card);
    });
  } catch(err) {
    console.error(err);
  }
}

function searchInstructors() {
  const query = document.getElementById('searchInput').value;
  loadInstructors(query);
}

document.addEventListener('DOMContentLoaded', () => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user) {
    document.getElementById('navLinks').innerHTML = `
      <a href="/${user.role}/dashboard" class="btn btn-outline">Dashboard</a>
      <button onclick="localStorage.clear(); window.location.reload();" class="btn btn-primary">Logout</button>
    `;
  }
  loadInstructors();
});

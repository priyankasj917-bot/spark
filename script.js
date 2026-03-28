/* script.js */

// State
const STATE = {
  currentView: 'view-swipe',
  matches: [],
  chats: []
};

// My Profile (Current User)
const currentUser = {
  id: 'me',
  name: 'Mystic Voyager',
  priorities: ['Career', 'Tech', 'Growth'],
  traits: ['Introvert', 'Creative', 'Analytical'],
  lookingFor: 'Love'
};

// Mock Profiles Database
const mockUsers = [
  { id: 1, name: 'Neon Dreamer', avatarSeed: 'Neon', priorities: ['Tech', 'Art', 'Growth'], traits: ['Creative', 'Extrovert', 'Spontaneous'], lookingFor: 'Love', bio: 'Synthesizing life one frame at a time. 🎨' },
  { id: 2, name: 'Cyber Nomad', avatarSeed: 'Cyber', priorities: ['Career', 'Travel', 'Tech'], traits: ['Introvert', 'Analytical', 'Focused'], lookingFor: 'Friendship', bio: 'Coding from the edge of the world. 🌍' },
  { id: 3, name: 'Glitch Entity', avatarSeed: 'Glitch', priorities: ['Art', 'Music', 'Freedom'], traits: ['Spontaneous', 'Extrovert', 'Creative'], lookingFor: 'Networking', bio: 'Find me where the signal breaks. 🎧' },
  { id: 4, name: 'Quantum Leap', avatarSeed: 'Quantum', priorities: ['Growth', 'Tech', 'Career'], traits: ['Introvert', 'Focused', 'Analytical'], lookingFor: 'Love', bio: 'Building the future without looking back. 🚀' },
  { id: 5, name: 'Solar Flare', avatarSeed: 'Solar', priorities: ['Fitness', 'Growth', 'Nature'], traits: ['Extrovert', 'Energetic', 'Optimistic'], lookingFor: 'Love', bio: 'Chasing the sun, always online. ☀️' },
  { id: 6, name: 'Echo Pulse', avatarSeed: 'Echo', priorities: ['Career', 'Tech', 'Growth'], traits: ['Introvert', 'Creative', 'Analytical'], lookingFor: 'Love', bio: 'Synchronizing with the rhythm of the city. 🌆' }
];

// AI Matching Logic (Similarity Scoring)
function calculateMatchScore(userA, userB) {
  let score = 50; // Base score
  
  // Compare Priorities
  const sharedPriorities = userA.priorities.filter(p => userB.priorities.includes(p)).length;
  score += sharedPriorities * 12;
  
  // Compare Traits
  const sharedTraits = userA.traits.filter(t => userB.traits.includes(t)).length;
  score += sharedTraits * 6.6;
  
  return Math.min(Math.round(score), 99); // Max 99%
}

// Generate stack
let cardStack = [];
function generateStack() {
  cardStack = mockUsers.map(u => ({
    ...u,
    score: calculateMatchScore(currentUser, u),
    avatar: `https://api.dicebear.com/7.x/notionists/svg?seed=${u.avatarSeed}`
  })).sort((a, b) => b.score - a.score); // Highest score first
}

// UI Elements
const els = {
  navBtns: document.querySelectorAll('.nav-btn'),
  views: document.querySelectorAll('.view'),
  cardStack: document.getElementById('card-stack'),
  btnAccept: document.getElementById('btn-accept'),
  btnReject: document.getElementById('btn-reject'),
  matchOverlay: document.getElementById('match-overlay'),
  btnStartChat: document.getElementById('btn-start-chat'),
  btnKeepSwiping: document.getElementById('btn-keep-swiping'),
  matchedUserImg: document.getElementById('matched-user-img'),
  newMatchesList: document.getElementById('new-matches-list'),
  chatList: document.getElementById('chat-list'),
  chatBadge: document.getElementById('chat-badge'),
  btnFilter: document.getElementById('btn-filter'),
  filterModal: document.getElementById('filter-modal'),
  closeFilter: document.getElementById('close-filter'),
  applyFilters: document.getElementById('apply-filters')
};

// View Management
els.navBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.target;
    switchView(target);
    els.navBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

function switchView(viewId) {
  STATE.currentView = viewId;
  els.views.forEach(v => {
    if (v.id === viewId) v.classList.add('active');
    else v.classList.remove('active');
  });
  if (viewId === 'view-chat') {
    els.chatBadge.classList.add('hidden');
  }
}

// Custom Chips Logic (UI Only)
document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    chip.parentElement.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
  });
});

// Filter Modal
els.btnFilter.addEventListener('click', () => els.filterModal.classList.add('active'));
els.closeFilter.addEventListener('click', () => els.filterModal.classList.remove('active'));
els.applyFilters.addEventListener('click', () => {
  els.filterModal.classList.remove('active');
  // Re-render stack as mock feedback
  renderCards();
});

// Card Rendering & Swiping
function renderCards() {
  els.cardStack.innerHTML = '';
  if (cardStack.length === 0) {
    els.cardStack.innerHTML = '<p class="text-secondary" style="text-align:center;color:var(--text-secondary);margin-top:2rem;">No more profiles.<br>Adjust filters to find more Auras.</p>';
    return;
  }
  
  // Render cards from bottom to top so the first is on top
  [...cardStack].reverse().forEach((user, index) => {
    const card = document.createElement('div');
    card.className = 'tinder-card';
    card.dataset.id = user.id;
    
    // Scale and visual depth
    const stackIndex = cardStack.length - 1 - index;
    if (stackIndex > 0) {
      card.style.transform = `scale(${1 - stackIndex * 0.05}) translateY(${stackIndex * 15}px)`;
      card.style.zIndex = -stackIndex;
      card.style.pointerEvents = 'none';
      card.style.opacity = stackIndex > 2 ? 0 : 1 - stackIndex * 0.2;
    } else {
      card.style.zIndex = 10;
      initDrag(card);
    }
    
    card.innerHTML = `
      <div class="card-image-bg">
        <img src="${user.avatar}" alt="${user.name}" class="card-avatar">
      </div>
      <div class="card-info">
        <div class="card-title">
          <h2>${user.name}</h2>
          <span class="match-pct">${user.score}% Match</span>
        </div>
        <p class="card-description">${user.bio}</p>
        <div class="chips">
          ${user.priorities.map(p => `<span class="chip">${p}</span>`).join('')}
        </div>
      </div>
    `;
    els.cardStack.appendChild(card);
  });
}

// Drag Logic for the top card
function initDrag(card) {
  let isDragging = false;
  let startX = 0;
  let currentX = 0;
  
  const onPointerDown = (e) => {
    isDragging = true;
    startX = e.type.includes('mouse') ? e.pageX : e.touches[0].pageX;
    card.classList.add('moving');
  };
  
  const onPointerMove = (e) => {
    if (!isDragging) return;
    const x = e.type.includes('mouse') ? e.pageX : e.touches[0].pageX;
    currentX = x - startX;
    const rotate = currentX * 0.05;
    card.style.transform = `translateX(${currentX}px) rotate(${rotate}deg)`;
  };
  
  const onPointerUp = () => {
    if (!isDragging) return;
    isDragging = false;
    card.classList.remove('moving');
    
    if (currentX > 100) {
      handleSwipe(card, 'right');
    } else if (currentX < -100) {
      handleSwipe(card, 'left');
    } else {
      card.style.transform = `translateX(0) rotate(0)`;
    }
  };
  
  card.addEventListener('mousedown', onPointerDown);
  card.addEventListener('touchstart', onPointerDown, {passive: true});
  
  // We use window for move/up to catch drag outside card bounds
  window.addEventListener('mousemove', onPointerMove);
  window.addEventListener('touchmove', onPointerMove, {passive: true});
  
  window.addEventListener('mouseup', onPointerUp);
  window.addEventListener('touchend', onPointerUp);
}

function handleSwipe(card, direction) {
  const windowWidth = window.innerWidth || 400; // fallback
  const x = direction === 'right' ? windowWidth : -windowWidth;
  const rotate = direction === 'right' ? 30 : -30;
  
  card.style.transition = 'transform 0.4s ease-out';
  card.style.transform = `translateX(${x}px) rotate(${rotate}deg)`;
  
  // Remove event listeners logic (omitted for brevity, handled by DOM removal)
  setTimeout(() => {
    const swipedUser = cardStack.shift();
    if (direction === 'right') {
      checkMatch(swipedUser);
    }
    renderCards();
  }, 300);
}

// Button controls
els.btnReject.addEventListener('click', () => {
  const currentCard = els.cardStack.lastElementChild;
  if(currentCard && !currentCard.classList.contains('moving')) {
    handleSwipe(currentCard, 'left');
  }
});
els.btnAccept.addEventListener('click', () => {
  const currentCard = els.cardStack.lastElementChild;
  if(currentCard && !currentCard.classList.contains('moving')) {
    handleSwipe(currentCard, 'right');
  }
});

// Match logic
function checkMatch(user) {
  // Simple algorithm: higher score = higher match probability
  const isMatch = user.score > 70 || Math.random() > 0.5;
  
  if (isMatch) {
    if (!STATE.matches.find(m => m.id === user.id)) {
      STATE.matches.push(user);
      showMatchOverlay(user);
      updateChatView();
    }
  }
}

function showMatchOverlay(user) {
  els.matchedUserImg.src = user.avatar;
  els.matchOverlay.classList.remove('hidden');
  
  // Trigger reflow for animation
  void els.matchOverlay.offsetWidth;
  els.matchOverlay.classList.add('active');
  
  if(STATE.currentView !== 'view-chat') {
    els.chatBadge.classList.remove('hidden');
  }
}

els.btnKeepSwiping.addEventListener('click', () => {
  els.matchOverlay.classList.remove('active');
  setTimeout(() => els.matchOverlay.classList.add('hidden'), 300);
});

els.btnStartChat.addEventListener('click', () => {
  els.matchOverlay.classList.remove('active');
  setTimeout(() => els.matchOverlay.classList.add('hidden'), 300);
  switchView('view-chat');
  els.navBtns.forEach(b => b.classList.remove('active'));
  document.querySelector('[data-target="view-chat"]').classList.add('active');
});

function updateChatView() {
  if (STATE.matches.length === 0) {
    els.newMatchesList.innerHTML = '<p style="color:var(--text-secondary);font-size:0.8rem;">No matches yet. Keep Swiping!</p>';
    els.chatList.innerHTML = '';
    return;
  }
  
  // Update horizontal matches
  els.newMatchesList.innerHTML = STATE.matches.map(m => `
    <div class="match-avatar-sm" title="${m.name}">
      <img src="${m.avatar}" alt="${m.name}">
    </div>
  `).join('');
  
  // Update vertical chat threads
  els.chatList.innerHTML = STATE.matches.map(m => `
    <div class="chat-item unread">
      <img src="${m.avatar}" alt="${m.name}" class="chat-item-avatar">
      <div class="chat-item-content">
        <div class="chat-item-header">
          <span class="chat-item-name">${m.name}</span>
          <span class="chat-item-time">Now</span>
        </div>
        <p class="chat-item-msg">Aura connection established. Start a conversation.</p>
      </div>
    </div>
  `).join('');
}

// Initialize App
generateStack();
renderCards();
updateChatView();

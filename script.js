// Mobile menu only: handle slide animation and aria state
(function(){
  const menuButton = () => document.getElementById('mobile-menu-button');
  const mobileMenu = () => document.getElementById('mobile-menu');

  function initMenu(){
    const btn = menuButton();
    const menu = mobileMenu();
    if(!btn || !menu) {
      console.log('script.js: mobile menu elements not found');
      return;
    }
    btn.addEventListener('click', () => {
      menu.classList.toggle('open');
      const expanded = menu.classList.contains('open');
      btn.setAttribute('aria-expanded', expanded);
    });
    console.log('script.js: mobile menu initialized');
  }

  document.addEventListener('DOMContentLoaded', initMenu);
})();

// Quote copy & share
(function(){
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    // Fallback for older browsers
    return new Promise((resolve, reject) => {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        document.body.removeChild(textarea);
        resolve();
      } catch (err) {
        document.body.removeChild(textarea);
        reject(err);
      }
    });
  }

  function showStatus(msg, timeout = 1800) {
    const el = document.getElementById('quote-share-status');
    if (!el) return;
    el.textContent = msg;
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.textContent = ''; }, timeout);
  }

  function handleCopy() {
    const quoteEl = document.getElementById('quote-text');
    const authorEl = document.getElementById('quote-author');
    if (!quoteEl) return;
    const text = `${quoteEl.textContent.trim()} — ${authorEl ? authorEl.textContent.trim() : ''}`.trim();
    copyText(text).then(()=>{
      showStatus('Copied to clipboard!');
    }).catch(()=>{
      showStatus('Copy failed.');
    });
  }

  function handleShare() {
    const quoteEl = document.getElementById('quote-text');
    const authorEl = document.getElementById('quote-author');
    if (!quoteEl) return;
    const text = `${quoteEl.textContent.trim()} — ${authorEl ? authorEl.textContent.trim() : ''}`.trim();
    const shareData = { title: 'Quote from RiseUp', text, url: window.location.href };

    if (navigator.share) {
      navigator.share(shareData).catch(err=>{
        // ignore user cancel
      });
      return;
    }

    // Fallback: open Twitter intent with encoded text
    try {
      const encoded = encodeURIComponent(text + ' ' + window.location.href);
      const url = `https://twitter.com/intent/tweet?text=${encoded}`;
      window.open(url, '_blank', 'noopener');
    } catch (e) {
      // final fallback: copy to clipboard
      copyText(text).then(()=> showStatus('Copied to clipboard!')).catch(()=> showStatus('Share not available'));
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const copyBtn = document.getElementById('copy-quote');
    const shareBtn = document.getElementById('share-quote');
    if (copyBtn) copyBtn.addEventListener('click', handleCopy);
    if (shareBtn) shareBtn.addEventListener('click', handleShare);
  });
})();

// Audio play/pause wiring: look for .play-audio buttons and wire to audio elements
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.play-audio').forEach(btn => {
    btn.addEventListener('click', () => {
      const audioId = btn.getAttribute('data-audio-target');
      const audio = document.getElementById(audioId);
      const statusId = 'audio-status-' + (audioId || '').replace('audio-player-','');
      const status = document.getElementById(statusId);
      if(!audio) {
        console.warn('Audio element not found:', audioId);
        if(status) status.textContent = 'Audio file not found.';
        return;
      }

      if(audio.paused) {
        audio.play().then(()=>{
          btn.textContent = 'Pause';
        }).catch(err=>{
          console.error('Playback failed', err);
        });
      } else {
        audio.pause();
        btn.textContent = 'Play Summary';
      }

      audio.addEventListener('ended', () => { btn.textContent = 'Play Summary'; if(status) status.textContent = 'Finished'; });
      audio.addEventListener('play', () => { if(status) status.textContent = 'Playing...'; });
      audio.addEventListener('pause', () => { if(status) status.textContent = 'Paused'; });
    });
  });
});

// Motivation Hub: Streak tracking, challenges, and badges
(function(){
  // Load or initialize streak data
  function getStreakData() {
    const data = JSON.parse(localStorage.getItem('motivationHub') || '{"streak": 0, "lastVisit": null, "challengesCompleted": 0}');
    return data;
  }

  function saveStreakData(data) {
    localStorage.setItem('motivationHub', JSON.stringify(data));
  }

  function incrementStreak() {
    const data = getStreakData();
    const today = new Date().toDateString();
    
    if (data.lastVisit !== today) {
      data.streak++;
      data.lastVisit = today;
      saveStreakData(data);
      updateUI();
      alert(`🎉 Streak updated! You're on a ${data.streak}-day streak!`);
    } else {
      alert('You already marked today as done! Come back tomorrow.');
    }
  }

  function completeChallenge() {
    const data = getStreakData();
    data.challengesCompleted++;
    saveStreakData(data);
    updateUI();
    alert(`✅ Challenge completed! Total: ${data.challengesCompleted} this week.`);
  }

  function markChallengeComplete(button) {
    completeChallenge();
    button.textContent = '✓ Completed';
    button.disabled = true;
    button.classList.add('opacity-50');
  }

  function updateUI() {
    const data = getStreakData();
    document.getElementById('streak-count').textContent = data.streak;
    document.getElementById('challenges-count').textContent = data.challengesCompleted;
    
    // Update badges based on streak
    if (data.streak >= 3) {
      document.getElementById('badge-starter').classList.remove('opacity-50');
    }
    if (data.streak >= 7) {
      document.getElementById('badge-grind').classList.remove('opacity-50');
    }
    if (data.streak >= 30) {
      document.getElementById('badge-legend').classList.remove('opacity-50');
    }
  }

  // Make functions globally available
  window.incrementStreak = incrementStreak;
  window.completeChallenge = completeChallenge;
  window.markChallengeComplete = markChallengeComplete;

  // Initialize on page load
  document.addEventListener('DOMContentLoaded', updateUI);
})();

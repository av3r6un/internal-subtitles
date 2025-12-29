document.getElementById('showSubtitles').addEventListener('click', () => {
  console.log('Clicked ShowSubtitles');
  chrome.runtime.sendMessage({ action: 'showSubtitles' });
});

document.getElementById('hideSubtitles').addEventListener('click', () => {
  console.log('Clicked HideSubtitles');
  chrome.runtime.sendMessage({ action: 'hideSubtitles' });
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "subtitlesReady") {
    const statusEl = document.getElementById('subtitleStatus');
    if (statusEl) {
      statusEl.textContent = "Субтитры получены";
    }
  }
});

chrome.runtime.onMessageExternal.addListener((request, sender, sendResponse) => {
  console.log(request.action);
  switch (request.action) {
    case "showSubtitles":
      chrome.scripting.executeScript({
        target: { tabId: sender.tab.id },
        function: () => {
          const video = document.getElementsByTagName('video');
          video.textTracks[0].mode = 'showing';
        }
      });
      break;

    case "hideSubtitles":
      console.log(sender);
      chrome.scripting.executeScript({
        target: { tabId: sender.tab.id },
        function: () => {
          const video = document.getElementsByTagName('video');
          video.textTracks[0].mode = 'hidden';
        }
      });
      break;

    case 'vttFound':
      console.log('Processing vttFound event');
      fetch(request.url)
        .then(res => res.text())
        .then(resp => {
          const video = document.querySelector("video");
          if (video) {
            injectSubtitles(video, resp);
            sendResponse({ status: 'success' });
          } else {
            sendResponse({ status: 'error', message: 'VideoNotFound' });
          }
        });
      break;
  }
});
chrome.runtime.onInstalled.addListener(() => {
  console.log('InternalSubtitles Extension is enabled!');
  chrome.webRequest.onCompleted.addListener(
    (details) => {
      if (details.url.endsWith(".vtt")) {
        console.log("Detected .vtt URL:", details.url);
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (tabs.length > 0) {
            chrome.tabs.sendMessage(tabs[0].id, {
              action: "vttFound",
              url: details.url
            }, (resp) => {
              if (chrome.runtime.lastError) {
                console.error("Message error:", chrome.runtime.lastError.message);
              } else {
                console.log("Response:", resp);
              }
            });
          }
        });
      }
    },
    { urls: ["<all_urls>"] },
    []
  );
});

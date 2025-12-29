chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "vttFound") {
    console.log("Получен .vtt файл по URL:", request.url);

    const video = document.querySelector("video");
    if (video) {
      fetch(request.url)
        .then(res => res.text())
        .then(text => {
          const blob = new Blob([text], { type: 'text/vtt' });
          const blobUrl = URL.createObjectURL(blob);

          const track = document.createElement('track');
          track.kind = 'subtitles';
          track.src = blobUrl;
          track.mode = "showing";
          video.appendChild(track);

          sendResponse({ status: "success" });

          chrome.runtime.sendMessage({ action: "subtitlesReady" });
        })
        .catch(err => {
          console.error("Ошибка загрузки субтитров:", err);
          sendResponse({ status: "error", message: err.message });
        });

      return true;
    } else {
      console.warn("Видео не найдено");
      sendResponse({ status: "error", message: "no video" });
    }
  }
});

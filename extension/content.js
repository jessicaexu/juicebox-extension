chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "GET_PAGE_CONTENT") return false;

  const payload = {
    title: document.title,
    url: window.location.href,
    pageText: document.body?.innerText || ""
  };

  sendResponse(payload);
  return false;
});

const DEFAULT_BACKEND_URL = "http://localhost:3000/api/analyze";

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return;
  await chrome.sidePanel.open({ tabId: tab.id });
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "ANALYZE_PAGE") return false;

  (async () => {
    try {
      const backendUrl = message.backendUrl || DEFAULT_BACKEND_URL;
      
      const body = JSON.stringify({
          title: message.payload?.title,
          url: message.payload?.url,
          companiesDict: message.payload?.companiesDict
        })
      
        console.log('body', body)

      const response = await fetch(backendUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Backend request failed");
      }

      if (data?.success !== true) {
        sendResponse({
          ok: false,
          error: data?.result || data?.error || "Analysis failed"
        });
        return;
      }

      sendResponse({ ok: true, result: data.result, success: data.success });
    } catch (error) {
      sendResponse({ ok: false, error: error.message || "Unknown error" });
    }
  })();

  return true;
});

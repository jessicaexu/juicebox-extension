const analyzeBtn = document.getElementById("analyzeBtn");
const resultEl = document.getElementById("result");
const backendUrlInput = document.getElementById("backendUrl");

function setResult(text) {
  resultEl.textContent = text;
}

async function getActiveTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  return tabs[0];
}

async function getPageContent(tabId) {
  return new Promise((resolve, reject) => {
    chrome.tabs.sendMessage(tabId, { type: "GET_PAGE_CONTENT" }, (response) => {
      console.log('response', response)
      console.log('chrome runtime', chrome.runtime.lastError)
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve(response);
    });
  });
}

async function requestAnalysis(payload, backendUrl) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(
      {
        type: "ANALYZE_PAGE",
        backendUrl,
        payload
      },
      (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        if (!response?.ok) {
          reject(new Error(response?.error || "Analysis failed"));
          return;
        }
        resolve(response.result);
      }
    );
  });
}

analyzeBtn.addEventListener("click", async () => {
  analyzeBtn.disabled = true;
  console.log('setting up sidepanel click')
  setResult("Reading page content...");

  try {
    const tab = await getActiveTab();
    if (!tab?.id) {
      throw new Error("No active tab found");
    }

    const payload = await getPageContent(tab.id);
    
    console.log("payload: ", payload)
    

    setResult("Sending to backend/OpenAI...");
    const result = await requestAnalysis(payload, backendUrlInput.value.trim());
    setResult(result);
  } catch (error) {
    // setResult(`Error: ${error.message}`);
  } finally {
    analyzeBtn.disabled = false;
  }
});

const analyzeBtn = document.getElementById("analyzeBtn");
const resultEl = document.getElementById("result");
const backendUrlInput = document.getElementById("backendUrl");

function setResult(text) {
  resultEl.classList.remove("result-structured");
  resultEl.classList.add("result-plain");
  resultEl.textContent = text;
}

function isStructuredResult(result) {
  return (
    result &&
    typeof result === "object" &&
    !Array.isArray(result)
  );
}

function renderStructuredResult(result) {
  resultEl.classList.remove("result-plain");
  resultEl.classList.add("result-structured");
  resultEl.innerHTML = "";

  const entries = Object.entries(result);
  if (entries.length === 0) {
    setResult("No companies found.");
    return;
  }

  for (const [companyName, companyData] of entries) {
    const card = document.createElement("div");
    card.className = "company-card";

    const title = document.createElement("h3");
    title.textContent = companyName;
    card.appendChild(title);

    if (companyData?.description) {
      const desc = document.createElement("p");
      desc.className = "company-description";
      desc.textContent = companyData.description;
      card.appendChild(desc);
    }

    const products = Array.isArray(companyData?.products)
      ? companyData.products
      : [];

    if (products.length > 0) {
      const productsWrap = document.createElement("div");
      productsWrap.className = "products";

      for (const product of products) {
        const productCard = document.createElement("div");
        productCard.className = "product-card";

        const productName = document.createElement("div");
        productName.className = "product-name";
        productName.textContent = product?.name || "Unnamed product";
        productCard.appendChild(productName);

        if (product?.description) {
          const productDesc = document.createElement("div");
          productDesc.className = "product-description";
          productDesc.textContent = product.description;
          productCard.appendChild(productDesc);
        }

        if (product?.annualQuantity) {
          const productQty = document.createElement("div");
          productQty.className = "product-quantity";
          productQty.textContent = `Annual quantity: ${product.annualQuantity}`;
          productCard.appendChild(productQty);
        }

        productsWrap.appendChild(productCard);
      }

      card.appendChild(productsWrap);
    }

    resultEl.appendChild(card);
  }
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
          resolve({ ok: false, error: chrome.runtime.lastError.message });
          return;
        }
        resolve(response);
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
    const response = await requestAnalysis(payload, backendUrlInput.value.trim());
    if (response?.success === true) {
      if (isStructuredResult(response.result)) {
        renderStructuredResult(response.result);
      } else {
        setResult(response?.result ?? "No result returned.");
      }
    } else {
      setResult(`Error: ${response?.error || response?.result || "Analysis failed"}`);
    }
  } catch (error) {
    setResult(`Error: ${error.message}`);
  } finally {
    analyzeBtn.disabled = false;
  }
});

const X_MOST_RECENT_COS = 4;

const rawBlackListCos = ['Apple']

const BLACKLISTED_COS = new Set(rawBlackListCos.map(s => s.toLowerCase()));

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  console.log('in contentjs', message?.type)
  if (message?.type !== "GET_PAGE_CONTENT") return false;

  (async () => {
    console.log('fetching')
    const logoImages = document.querySelectorAll('img[alt*="logo"]')
    
    console.log('logoImages', logoImages)
    
    const websitesAndNames = {}
    
    console.log('logl names', logoImages)

    let numChecks = logoImages.length;
    if (numChecks > X_MOST_RECENT_COS) {
      numChecks = X_MOST_RECENT_COS
    }
    
    for (let i = 0; i < numChecks; i++) {
      const logoImageEl = logoImages[i]
      logoImageEl.dispatchEvent(new MouseEvent("mouseover", { bubbles: true}));
    }
    
      
    await new Promise(resolve => setTimeout(resolve, 2000));
    

    const tooltipList =  document.querySelectorAll('div[role*="tooltip"]');
    
    for (let i = 0; i < tooltipList.length; i++) {

      const tooltipEl = tooltipList[i];
      
      console.log('tooltipEl', tooltipEl)
      
      const tooltipBodyEl = tooltipEl?.children?.[0]?.children?.[0];
      
      if (!tooltipBodyEl || tooltipBodyEl.children.length < 6) continue

      const companyHeaderEl = tooltipBodyEl.children[0]
      
      if(!companyHeaderEl || companyHeaderEl.children.length < 2) continue
      
      console.log('companyHeaderEl', companyHeaderEl)
      
      const coName = companyHeaderEl.children[1].innerText

      const lowrCaseCoName = coName.toLowerCase()

      console.log('coname', lowrCaseCoName, BLACKLISTED_COS, BLACKLISTED_COS.has(lowrCaseCoName))

      if (BLACKLISTED_COS.has(lowrCaseCoName)) {
        continue
      }
      
      const coWebsiteEl = tooltipBodyEl.children[5];

      console.log('companyWebsiteEl', coWebsiteEl)
      
      if (!coWebsiteEl || coWebsiteEl.children.length == 0 || coWebsiteEl.children[0].children.length < 2) continue;

      const coWebsiteUrl = coWebsiteEl.children[0].children[1].innerText;
      
      websitesAndNames[coName] = {
        url: coWebsiteUrl
      }
    }
    
    
    for (let i = 0; i < numChecks; i++) {
      const logoImageEl = logoImages[i]
      logoImageEl.dispatchEvent(new MouseEvent("mouseout", { bubbles: true}));
      logoImageEl.dispatchEvent(new MouseEvent("mouseleave", { bubbles: true}));
    }
    
    console.log('websiteAndNames', websitesAndNames)

    const payload = {
      title: document.title,
      url: window.location.href,
      companiesDict: websitesAndNames
    };

    console.log('sending payload')
    sendResponse(payload);
  })();

  return true;
});

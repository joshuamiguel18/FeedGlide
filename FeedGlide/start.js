'use strict';
function help(message) {
  document.querySelector('#message').textContent = message;
  document.querySelector('a').hidden = false;
}

(async () => {
  try {
    const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
    if (!isFeedGlidePage(tab?.url)) {
      help('Open Facebook Home, Feeds, a group feed or a Reel. Then click FeedGlide again to show your controls.');
      return;
    }
    const [injection] = await chrome.scripting.executeScript({
      target: {tabId: tab.id}, files: ['scope.js', 'words.js', 'draft.js', 'reels.js', 'reader.js']
    });
    if (injection?.result === 'ready') window.close();
    else help('Sign in on Facebook and wait for your feed to load. Then click FeedGlide again.');
  } catch {
    help('Couldn’t show the controls. Refresh your Facebook feed, check extension access and try again.');
  }
})();

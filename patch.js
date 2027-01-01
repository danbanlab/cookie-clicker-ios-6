(function() {
  // Prevent iOS 6 UIWebView MediaToolbox crash when Cookie Clicker decodes snd/*.mp3 via webkitAudioContext
  try {
    window.AudioContext = undefined;
    window.webkitAudioContext = undefined;
  } catch (e) {}

  function applyLegacyPatches() {
    if (!window.Game || !Game.Init) {
      setTimeout(applyLegacyPatches, 100);
      return;
    }

    Game.LoadMinigames = function() {};

    var origInit = Game.Init;
    Game.Init = function() {
      try {
        origInit.apply(this, arguments);
      } catch (e) {
        window.location.href = 'cookie://error?' + encodeURIComponent('Game.Init crash: ' + e.message);
      }
      buildMobileTabs();
    };

    var isSaving = false;
    var origWriteSave = Game.WriteSave;
    Game.WriteSave = function(exporting) {
      var res = origWriteSave.apply(this, arguments);
      if (!exporting && !isSaving && document.body) {
        isSaving = true;
        var iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        iframe.src = 'cookie://save';
        document.body.appendChild(iframe);
        setTimeout(function() {
          if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
          isSaving = false;
        }, 300);
      }
      return res;
    };

    var bigCookie = document.getElementById('bigCookie');
    if (bigCookie) {
      bigCookie.ontouchstart = function(e) {
        e.preventDefault();
        Game.ClickCookie();
      };
    }
  }

  function buildMobileTabs() {
    if (window.innerWidth >= 768) return;
    if (document.getElementById('mobileTabBar')) return;
    var bar = document.createElement('div');
    bar.id = 'mobileTabBar';
    bar.innerHTML =
      '<button onclick="setMobileTab(\'left\')">Cookie</button>' +
      '<button onclick="setMobileTab(\'right\')">Store</button>' +
      '<button onclick="setMobileTab(\'center\')">Stats/Opts</button>';
    document.body.appendChild(bar);
    window.setMobileTab = function(tab) {
      document.body.classList.remove('tab-left');
      document.body.classList.remove('tab-right');
      document.body.classList.remove('tab-center');
      document.body.classList.add('tab-' + tab);
    };
    window.setMobileTab('left');
  }

  applyLegacyPatches();
})();

(function() {
  window.requestAnimationFrame = function(cb) {
    return setTimeout(cb, 65);
  };

  function sendNativeCommand(cmd) {
    if (!document.body) return;
    var iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.src = cmd;
    document.body.appendChild(iframe);
    setTimeout(function() {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 100);
  }

  function buildMobileTabs() {
    if (!document.body) return;
    if (!document.body.classList.contains('tab-left') &&
        !document.body.classList.contains('tab-right') &&
        !document.body.classList.contains('tab-center')) {
      document.body.classList.add('tab-left');
    }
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
      if (window.Game && Game.CalculateGains) Game.CalculateGains();
    };
  }

  function applyLegacyPatches() {
    buildMobileTabs();
    if (!window.Game || !Game.Init) {
      setTimeout(applyLegacyPatches, 50);
      return;
    }

    Game.LoadMinigames = function() {};

    var origInit = Game.Init;
    Game.Init = function() {
      // Free heavy offscreen building row canvases on 256MB devices (iPod touch 4 / iPad 1)
      if (Game.Objects) {
        for (var i in Game.Objects) {
          if (Game.Objects[i] && Game.Objects[i].canvas) {
            Game.Objects[i].canvas.width = 1;
            Game.Objects[i].canvas.height = 1;
            Game.Objects[i].canvas = 0;
          }
        }
      }
      try {
        origInit.apply(this, arguments);
      } catch (e) {
        sendNativeCommand('cookie://error?' + encodeURIComponent('Game.Init crash: ' + e.message));
      }
      Game.fps = 20;
      buildMobileTabs();
    };

    var isSaving = false;
    var origWriteSave = Game.WriteSave;
    Game.WriteSave = function(exporting) {
      var res = origWriteSave.apply(this, arguments);
      if (!exporting && !isSaving) {
        isSaving = true;
        sendNativeCommand('cookie://save');
        setTimeout(function() { isSaving = false; }, 500);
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

  window.addEventListener('DOMContentLoaded', buildMobileTabs);
  window.addEventListener('orientationchange', function() {
    buildMobileTabs();
    if (window.Game && Game.CalculateGains) Game.CalculateGains();
  });

  applyLegacyPatches();
})();

(function() {
  if (window.HTMLCanvasElement) {
    var origGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type) {
      if (this.width > 512) this.width = 512;
      if (this.height > 512) this.height = 512;
      return origGetContext.call(this, type);
    };
  }

  function applyLegacyPatches() {
    if (!window.Game || !Game.Init) {
      setTimeout(applyLegacyPatches, 50);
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
      Game.fps = 25;
      buildMobileTabs();
    };

    var origWriteSave = Game.WriteSave;
    Game.WriteSave = function(exporting) {
      var res = origWriteSave.apply(this, arguments);
      if (!exporting) {
        window.location.href = 'cookie://save';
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

  window.addEventListener('orientationchange', function() {
    buildMobileTabs();
    if (window.Game && Game.CalculateGains) Game.CalculateGains();
  });

  applyLegacyPatches();
})();

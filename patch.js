(function() {
  function applyLegacyPatches() {
    if (!window.Game || !Game.Init) {
      setTimeout(applyLegacyPatches, 100);
      return;
    }

    var origInit = Game.Init;
    Game.Init = function() {
      origInit.apply(this, arguments);
      // Keep 256 MB RAM safe on A4 devices
      Game.prefs.fancy = 0;
      Game.prefs.particles = 0;
      Game.prefs.numbers = 0;
      Game.prefs.milk = 0;
      Game.prefs.cursors = 0;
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

    // Fast touch response on Big Cookie
    var bigCookie = document.getElementById('bigCookie');
    if (bigCookie) {
      bigCookie.ontouchstart = function(e) {
        e.preventDefault();
        Game.ClickCookie();
      };
    }
  }

  function buildMobileTabs() {
    if (window.innerWidth >= 768) return; // Keep 3-column layout on iPad 1
    var bar = document.createElement('div');
    bar.id = 'mobileTabBar';
    bar.innerHTML =
      '<button onclick="setMobileTab(\'left\')">Cookie</button>' +
      '<button onclick="setMobileTab(\'right\')">Store</button>' +
      '<button onclick="setMobileTab(\'center\')">Stats/Opts</button>';
    document.body.appendChild(bar);
    window.setMobileTab = function(tab) {
      document.body.className = 'tab-' + tab;
    };
    window.setMobileTab('left');
  }

  applyLegacyPatches();
})();

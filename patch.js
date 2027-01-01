(function() {
  function applyLegacyPatches() {
    if (!window.Game || !Game.Init) {
      setTimeout(applyLegacyPatches, 50);
      return;
    }

    var origInit = Game.Init;
    Game.Init = function() {
      try {
        origInit.apply(this, arguments);
      } catch (e) {
        window.location.href = 'cookie://error?' + encodeURIComponent('Game.Init crash: ' + e.message);
      }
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

(function() {
  setTimeout(function() {
    var loading = document.getElementById('loading');
    if (loading && loading.style.display !== 'none') {
      var info = 'typeof Game: ' + (typeof window.Game);
      if (window.Game) {
        info += '\nGame.ready: ' + Game.ready + '\nObjects: ' + (Game.ObjectsById ? Game.ObjectsById.length : 'none');
      }
      window.location.href = 'cookie://error?' + encodeURIComponent('Stuck on loading:\n' + info);
    }
  }, 4000);

  function applyLegacyPatches() {
    if (!window.Game || !Game.Init) {
      setTimeout(applyLegacyPatches, 100);
      return;
    }

    var origInit = Game.Init;
    Game.Init = function() {
      try {
        origInit.apply(this, arguments);
      } catch (e) {
        window.location.href = 'cookie://error?' + encodeURIComponent('Game.Init crash: ' + e.message);
      }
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

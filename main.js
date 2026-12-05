/* ==========================================================
   FARIDPUR IT INSTITUTE — MAIN WEBSITE EXTERNAL LOGIC (main-site.js)
   Hosted on GitHub + jsDelivr | Zero Bloat for index.html
   ========================================================== */
(function () {
  'use strict';

  const FALLBACK_LOGO = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgfKRu6gbAKqQoIlMxINP7mnBcaoVrBuzacyV4NQsp_YvhKqCBYPJ2ixy7Im9qovlwVDE77rW3P-akLkVXOTlWY6tEThwQJILDDAN_1dCx_mDu92WSgtvX9sQMBMDi_-rqZIEMQVJUypFmG66rXmmJ0lkTD1ECNpKiixXTWyouqFAApTI2WiMtN8_GzJgPB/s16000-rw/Faridpur%20It%20Institute%20Red%20Logo%20Icon%20webp.webp';
  const CHAT_API_URL = 'https://script.google.com/macros/s/AKfycbxysqx7gymV_FY0gWBKN7YybASYXnHaLqiceZq7Mfbq1uOdzynRyaZt13fjNtCiZRZM/exec';
  const BOOKING_FORM_API = 'https://script.google.com/macros/s/AKfycbxf-z1-RgygnsGtvajnjfeHR4RmT0OIDM0ILL6SxrJZXtLzapqGwrMJAoMROPtUxbVEvg/exec';

  // ----------------------------------------------------------
  // 1. GLOBAL BLOGGER JSONP FEED CALLBACKS (Header, Edu, Related, Sidebar, Tabs)
  // ----------------------------------------------------------
  function upgradeThumb(entry, fallbackImg) {
    if (entry && entry.media$thumbnail && entry.media$thumbnail.url) {
      var u = entry.media$thumbnail.url;
      if (u.indexOf('youtube.com') !== -1) return u.replace('default.jpg', 'hqdefault.jpg');
      return u.replace(/\/(s|w|h)[0-9]+[^\/]*\//g, '/s1200/').replace(/\=(s|w|h)[0-9]+.*/g, '=s1200');
    }
    return fallbackImg || FALLBACK_LOGO;
  }

  function getPostUrl(entry) {
    if (!entry || !entry.link) return '#';
    for (var i = 0; i < entry.link.length; i++) {
      if (entry.link[i].rel === 'alternate') return entry.link[i].href;
    }
    return '#';
  }

  window.processEduPosts = function (data) {
    var container = document.getElementById('cat-education-box');
    if (!container) return;
    container.innerHTML = '';
    if (data && data.feed && data.feed.entry && data.feed.entry.length > 0) {
      data.feed.entry.slice(0, 8).forEach(function (entry) {
        var title = entry.title.$t;
        var url = getPostUrl(entry);
        var img = upgradeThumb(entry, FALLBACK_LOGO);
        container.innerHTML +=
          "<article class='grid-card group'>" +
            "<a class='block flex-grow' href='" + url + "'>" +
              "<div style='aspect-ratio:16/9;overflow:hidden;background-color:var(--brand-50);border-radius:4px;position:relative;margin-bottom:1rem;'>" +
                "<img class='img-hover-zoom' style='width:100%;height:100%;object-fit:contain;position:absolute;top:0;left:0;' src='" + img + "' alt='" + title.replace(/'/g, '&apos;') + "' loading='lazy'/>" +
              "</div>" +
              "<h3 class='card-title line-clamp-2' style='font-size:19px;'>" + title + "</h3>" +
            "</a>" +
          "</article>";
      });
    } else {
      container.innerHTML = '<p style="grid-column:1/-1;color:var(--text-muted);font-size:17px;text-align:center;padding:20px 0;">এই ক্যাটাগরিতে কোনো পোস্ট নেই।</p>';
    }
  };

  window.processAdvancedRelated = function (data) {
    var container = document.getElementById('advanced-related-posts');
    if (!container) return;
    var currentUrl = container.getAttribute('data-current');
    container.innerHTML = '';
    if (data && data.feed && data.feed.entry && data.feed.entry.length > 0) {
      var count = 0;
      data.feed.entry.forEach(function (entry) {
        if (count >= 4) return;
        var url = getPostUrl(entry);
        if (url === currentUrl) return;
        var title = entry.title.$t;
        var img = upgradeThumb(entry, FALLBACK_LOGO);
        var article = document.createElement('article');
        article.className = 'grid-card group';
        article.innerHTML =
          "<a class='block flex-grow' href='" + url + "'>" +
            "<div style='aspect-ratio:16/9;overflow:hidden;background-color:var(--brand-50);border-radius:4px;position:relative;margin-bottom:1rem;'>" +
              "<img class='img-hover-zoom' style='width:100%;height:100%;object-fit:contain;position:absolute;top:0;left:0;' src='" + img + "' alt='" + title.replace(/'/g, '&apos;') + "' loading='lazy'/>" +
            "</div>" +
            "<h4 class='card-title line-clamp-3' style='font-size:19px;'>" + title + "</h4>" +
          "</a>";
        container.appendChild(article);
        count++;
      });
      if (count === 0) container.innerHTML = '<p style="grid-column:1/-1;color:var(--text-muted);font-size:17px;">এই ক্যাটাগরিতে আরও কোনো পোস্ট নেই।</p>';
    } else {
      container.innerHTML = '<p style="grid-column:1/-1;color:var(--text-muted);font-size:17px;">এই ক্যাটাগরিতে আরও কোনো পোস্ট নেই।</p>';
    }
  };

  function renderSidebarPosts(data, containerId) {
    var container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';
    if (data && data.feed && data.feed.entry && data.feed.entry.length > 0) {
      data.feed.entry.forEach(function (entry) {
        var title = entry.title.$t;
        var url = getPostUrl(entry);
        var img = upgradeThumb(entry, FALLBACK_LOGO);
        var li = document.createElement('li');
        li.className = 'article-border';
        li.innerHTML =
          "<a class='list-item-link group' href='" + url + "'>" +
            "<div class='list-item-img'><img class='w-full h-full img-hover-zoom' src='" + img + "' alt='" + title.replace(/'/g, '&apos;') + "' loading='lazy'/></div>" +
            "<div class='list-item-content'><h3 class='list-item-title line-clamp-3'>" + title + "</h3></div>" +
          "</a>";
        container.appendChild(li);
      });
    } else {
      container.innerHTML = '<p style="color:var(--text-muted);font-size:15px;padding:8px 0;">কোনো পোস্ট পাওয়া যায়নি।</p>';
    }
  }

  window.processRecentPostsSearch = function (d) { renderSidebarPosts(d, 'recent-posts-list-search'); };
  window.processRecentPostsPost = function (d) { renderSidebarPosts(d, 'recent-posts-list-post'); };
  window.processRelatedPostsSidebar = function (d) { renderSidebarPosts(d, 'related-posts-list'); };
  window.processEditorPosts = function (d) { renderSidebarPosts(d, 'editor-posts-list'); };

  window.processHeaderPosts = function (data) {
    var container = document.getElementById('header-dynamic-posts');
    if (!container) return;
    container.innerHTML = '';
    if (data && data.feed && data.feed.entry && data.feed.entry.length > 0) {
      data.feed.entry.forEach(function (entry, index) {
        var title = entry.title.$t;
        var url = getPostUrl(entry);
        var img = upgradeThumb(entry, FALLBACK_LOGO);
        var borderClass = index === 0 ? '' : 'bordered';
        container.innerHTML +=
          "<a class='header-article-link " + borderClass + "' href='" + url + "'>" +
            "<img alt='" + title.replace(/'/g, '&apos;') + "' class='header-article-img' src='" + img + "' loading='lazy'/>" +
            "<div style='display:flex;align-items:flex-start;gap:6px;min-width:0;'>" +
              "<span class='red-dot'></span>" +
              "<h2 class='header-article-title'>" + title + "</h2>" +
            "</div>" +
          "</a>";
      });
    }
  };

  // ----------------------------------------------------------
  // 2. COMMENT LIKE / DISLIKE & TRANSLATOR GLOBALS
  // ----------------------------------------------------------
  window.toggleLikeAction = function (btn) {
    var span = btn.querySelector('span');
    var icon = btn.querySelector('i');
    var isLiked = btn.classList.contains('liked');
    var dislikeBtn = btn.nextElementSibling;
    if (isLiked) {
      btn.classList.remove('liked');
      btn.style.color = 'var(--text-muted)';
      btn.style.borderColor = 'transparent';
      icon.className = 'far fa-thumbs-up';
      span.innerText = '';
    } else {
      btn.classList.add('liked');
      btn.style.color = 'var(--brand-accent)';
      btn.style.borderColor = 'var(--brand-accent)';
      icon.className = 'fas fa-thumbs-up';
      span.innerText = '1';
      if (dislikeBtn && dislikeBtn.classList.contains('disliked')) window.toggleDislikeAction(dislikeBtn);
    }
  };

  window.toggleDislikeAction = function (btn) {
    var icon = btn.querySelector('i');
    var isDisliked = btn.classList.contains('disliked');
    var likeBtn = btn.previousElementSibling;
    if (isDisliked) {
      btn.classList.remove('disliked');
      btn.style.color = 'var(--text-muted)';
      btn.style.borderColor = 'transparent';
      icon.className = 'far fa-thumbs-down';
    } else {
      btn.classList.add('disliked');
      btn.style.color = 'var(--brand-red)';
      btn.style.borderColor = 'var(--brand-red)';
      icon.className = 'fas fa-thumbs-down';
      if (likeBtn && likeBtn.classList.contains('liked')) window.toggleLikeAction(likeBtn);
    }
  };

  window.googleTranslateElementInit = function () {
    if (window.google && google.translate) {
      new google.translate.TranslateElement({
        pageLanguage: 'bn',
        includedLanguages: 'en,bn,hi,ar,es,fr',
        autoDisplay: false
      }, 'hidden_google_translate');
    }
  };

  window.translatePage = function (langCode) {
    var trigger = function () {
      var sel = document.querySelector('select.goog-te-combo');
      if (sel) { sel.value = langCode; sel.dispatchEvent(new Event('change')); return true; }
      return false;
    };
    if (!trigger()) setTimeout(trigger, 1000);
    document.querySelectorAll('.lang-menu').forEach(function (m) { m.classList.remove('show'); });
  };

  window.resetLanguage = function () {
    document.querySelectorAll('.lang-menu').forEach(function (m) { m.classList.remove('show'); });
    var sel = document.querySelector('select.goog-te-combo');
    if (sel) { sel.selectedIndex = 0; sel.dispatchEvent(new Event('change')); }
    var host = window.location.hostname;
    var parts = host.split('.');
    var base = parts.length > 2 ? parts.slice(-2).join('.') : host;
    ['', host, '.' + host, base, '.' + base].forEach(function (d) {
      document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/' + (d ? '; domain=' + d : '');
    });
    try { localStorage.removeItem('googtrans'); sessionStorage.removeItem('googtrans'); } catch (e) {}
    setTimeout(function () {
      window.location.replace(window.location.protocol + '//' + window.location.host + window.location.pathname + window.location.search);
    }, 150);
  };

  window.toggleLangMenu = function (btn) {
    var menu = btn.nextElementSibling;
    document.querySelectorAll('.lang-menu').forEach(function (m) { if (m !== menu) m.classList.remove('show'); });
    if (menu) menu.classList.toggle('show');
  };

  // ----------------------------------------------------------
  // 3. BOOKING FORM HANDLER & MODAL
  // ----------------------------------------------------------
  window.submitBookingForm = async function (e) {
    e.preventDefault();
    var form = e.target;
    var btn = document.getElementById('bookingSubmitBtn');
    var originalText = btn ? btn.innerHTML : 'জমা দিন';
    if (btn) { btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> অপেক্ষা করুন...'; btn.disabled = true; }
    try {
      var formData = new FormData(form);
      var response = await fetch(BOOKING_FORM_API, { method: 'POST', body: formData });
      if (response.ok) {
        try {
          localStorage.setItem('b_nm', form.Name.value);
          localStorage.setItem('b_ph', form.Phone.value);
          localStorage.setItem('b_em', form.Email.value);
          localStorage.setItem('b_ad', form.Address.value);
          localStorage.setItem('b_ty', form.Type.value);
        } catch (err) {}
        var card = document.getElementById('bookingCard');
        if (card) card.classList.remove('is-flipped');
        var modal = document.getElementById('itModal');
        if (modal) {
          modal.style.display = 'flex';
          setTimeout(function () { modal.style.opacity = '1'; modal.children[0].style.transform = 'scale(1)'; }, 10);
        }
      } else {
        alert('সমস্যা হয়েছে, আবার চেষ্টা করুন।');
      }
    } catch (error) {
      alert('ইন্টারনেট সংযোগ চেক করুন!');
    } finally {
      if (btn) { btn.innerHTML = originalText; btn.disabled = false; }
    }
  };

  window.closeModal = function () {
    var modal = document.getElementById('itModal');
    if (!modal) return;
    modal.style.opacity = '0';
    modal.children[0].style.transform = 'scale(0.8)';
    setTimeout(function () { modal.style.display = 'none'; }, 300);
  };

  // ----------------------------------------------------------
  // 4. DOM READY INITIALIZER
  // ----------------------------------------------------------
  function injectScript(src) {
    var s = document.createElement('script');
    s.src = src;
    s.async = true;
    document.body.appendChild(s);
  }

  function initSite() {
    // A. Badge Typewriter
    var badgeEl = document.getElementById('badge-typewriter');
    if (badgeEl) {
      var badgeStr = 'Trusted IT Institute & Digital Partner in Faridpur';
      var bIdx = 0;
      (function typeBadge() {
        if (bIdx < badgeStr.length) {
          badgeEl.textContent += badgeStr.charAt(bIdx++);
          setTimeout(typeBadge, 38);
        } else {
          var cur = document.querySelector('.type-cursor');
          if (cur) { cur.style.animation = 'none'; cur.style.opacity = '0'; }
        }
      })();
    }

    // B. 3-Day Offer Countdown Timer
    var timerBox = document.getElementById('scholarshipTimer');
    if (timerBox) {
      var target = new Date();
      target.setDate(target.getDate() + 3);
      var countDownDate = target.getTime();
      var timerInt = setInterval(function () {
        var dist = countDownDate - Date.now();
        if (dist < 0) {
          clearInterval(timerInt);
          timerBox.innerHTML = "<div style='color:#D91E2A;font-weight:bold;font-size:16px;'>অফারটি শেষ হয়ে গেছে!</div>";
          return;
        }
        var d = Math.floor(dist / 86400000);
        var h = Math.floor((dist % 86400000) / 3600000);
        var m = Math.floor((dist % 3600000) / 60000);
        var s = Math.floor((dist % 60000) / 1000);
        var pad = function (n) { return n < 10 ? '0' + n : String(n); };
        var dE = document.getElementById('days'), hE = document.getElementById('hours'), mE = document.getElementById('mins'), sE = document.getElementById('secs');
        if (dE) dE.textContent = pad(d);
        if (hE) hE.textContent = pad(h);
        if (mE) mE.textContent = pad(m);
        if (sE) sE.textContent = pad(s);
      }, 1000);
    }

    // C. 404 Auto Redirect Countdown
    var errCount = document.getElementById('countdown');
    if (errCount) {
      var timeLeft = 5;
      var bnDigits = ['০', '১', '২', '৩', '৪', '৫'];
      var cTimer = setInterval(function () {
        timeLeft--;
        if (timeLeft >= 0) errCount.textContent = bnDigits[timeLeft];
        if (timeLeft <= 0) { clearInterval(cTimer); window.location.href = '/'; }
      }, 1000);
    }

    // D. Bangla Date & Year
    var dateEl = document.getElementById('current-date');
    if (dateEl) {
      var opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
      dateEl.innerHTML = '<i class="far fa-calendar-alt" style="color:var(--brand-accent);margin-right:8px;"></i> ' + new Intl.DateTimeFormat('bn-BD', opts).format(new Date());
    }
    var yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Intl.NumberFormat('bn-BD', { useGrouping: false }).format(new Date().getFullYear());

    // E. Remove First Duplicate Image in Single Post
    var postBody = document.getElementById('article-content');
    var featImg = document.getElementById('article-image');
    if (postBody && featImg) {
      var firstImg = postBody.querySelector('img');
      if (firstImg) {
        var parentEl = firstImg.closest('a') || firstImg.parentElement;
        if (parentEl && parentEl.classList.contains('separator')) parentEl.style.display = 'none';
        else if (firstImg.parentElement === postBody || firstImg.parentElement.tagName === 'A') firstImg.style.display = 'none';
      }
    }

    // F. Dynamic Comment Avatars
    var avColors = ['#D91E2A', '#111827', '#B91C1C', '#334155', '#991B1B', '#0F172A', '#475569'];
    document.querySelectorAll('.ps-avatar-wrap:not(.colored)').forEach(function (wrap) {
      var author = wrap.getAttribute('data-author') || 'U';
      var sum = 0;
      for (var i = 0; i < author.length; i++) sum += author.charCodeAt(i);
      wrap.style.backgroundColor = avColors[sum % avColors.length];
      wrap.textContent = author.charAt(0).toUpperCase();
      wrap.classList.add('colored');
    });

    // G. Sticky Nav & Back-To-Top
    var mainNav = document.getElementById('main-nav');
    var backBtn = document.getElementById('back-to-top');
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      if (mainNav) mainNav.classList.toggle('shadow-nav-active', y > 100);
      if (backBtn) backBtn.classList.toggle('show', y > 500);
    }, { passive: true });
    if (backBtn) backBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

    // H. Mobile Menu Drawer
    var mobileMenu = document.getElementById('mobile-menu');
    var mobileContent = document.getElementById('mobile-menu-content');
    var closeMenuBtn = document.getElementById('close-menu-btn');
    var openMenu = function () {
      if (!mobileMenu || !mobileContent) return;
      mobileMenu.classList.add('show');
      setTimeout(function () { mobileContent.classList.add('open'); }, 10);
      document.body.style.overflow = 'hidden';
    };
    var closeMenu = function () {
      if (!mobileMenu || !mobileContent) return;
      mobileContent.classList.remove('open');
      setTimeout(function () { mobileMenu.classList.remove('show'); }, 300);
      document.body.style.overflow = '';
    };
    document.querySelectorAll('#mobile-menu-btn, #mobile-menu-btn-alt').forEach(function (b) { b.addEventListener('click', openMenu); });
    if (closeMenuBtn) closeMenuBtn.addEventListener('click', closeMenu);
    if (mobileMenu) mobileMenu.addEventListener('click', function (e) { if (e.target === mobileMenu) closeMenu(); });

    // I. Search Dropdown
    var searchBox = document.getElementById('desktop-mobile-search-box');
    ['mobile-search-toggle', 'desktop-search-toggle'].forEach(function (id) {
      var btn = document.getElementById(id);
      if (btn && searchBox) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          searchBox.classList.toggle('show');
          if (searchBox.classList.contains('show')) { var inp = searchBox.querySelector('input'); if (inp) inp.focus(); }
        });
      }
    });
    if (searchBox) searchBox.addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('click', function (e) {
      if (searchBox && !e.target.closest('#mobile-search-toggle') && !e.target.closest('#desktop-search-toggle')) {
        searchBox.classList.remove('show');
      }
      if (!e.target.closest('.custom-lang-dropdown')) {
        document.querySelectorAll('.lang-menu').forEach(function (m) { m.classList.remove('show'); });
      }
    });

    // J. Move Sidebar Label Widgets
    var moveWidgets = function () {
      var src = document.getElementById('sidebar-widgets');
      var targets = document.querySelectorAll('.sidebar-widget-area');
      if (src && targets.length > 0) {
        targets.forEach(function (t) {
          if (t && t.children.length === 0 && src.children.length > 0) {
            while (src.children.length > 0) t.appendChild(src.children[0]);
          }
        });
      }
    };
    moveWidgets();
    setTimeout(moveWidgets, 400);

    // K. Tabbed Widget (Latest / Editor's Choice)
    var tabLatest = document.getElementById('tab-latest');
    var tabEditor = document.getElementById('tab-editor');
    var paneLatest = document.getElementById('pane-latest');
    var paneEditor = document.getElementById('pane-editor');
    var contentTabs = document.getElementById('content-tabs');
    if (tabLatest && tabEditor && contentTabs) {
      var editorLoaded = false;
      var switchTab = function (act, inact, showP, hideP) {
        act.classList.add('active'); act.classList.remove('inactive');
        inact.classList.add('inactive'); inact.classList.remove('active');
        showP.classList.remove('hidden'); hideP.classList.add('hidden');
        if (showP === paneEditor && !editorLoaded) {
          editorLoaded = true;
          injectScript('/feeds/posts/default/-/Admission?alt=json-in-script&max-results=4&callback=processEditorPosts');
        }
      };
      tabEditor.addEventListener('click', function () { switchTab(tabEditor, tabLatest, paneEditor, paneLatest); });
      tabLatest.addEventListener('click', function () { switchTab(tabLatest, tabEditor, paneLatest, paneEditor); });
    }

    // L. Load Dynamic Blogger Feeds
    if (document.getElementById('header-dynamic-posts')) injectScript('/feeds/posts/summary?alt=json-in-script&max-results=3&callback=processHeaderPosts');
    if (document.getElementById('cat-education-box')) injectScript('/feeds/posts/summary/-/Education?alt=json-in-script&max-results=8&callback=processEduPosts');
    if (document.getElementById('recent-posts-list-search')) injectScript('/feeds/posts/summary?alt=json-in-script&max-results=5&callback=processRecentPostsSearch');
    if (document.getElementById('recent-posts-list-post')) injectScript('/feeds/posts/summary?alt=json-in-script&max-results=5&callback=processRecentPostsPost');

    var relSide = document.getElementById('related-posts-list');
    if (relSide) {
      var lbl = relSide.getAttribute('data-label');
      if (lbl && lbl.trim()) injectScript('/feeds/posts/summary/-/' + encodeURIComponent(lbl) + '?alt=json-in-script&max-results=4&callback=processRelatedPostsSidebar');
      else relSide.innerHTML = '<p style="color:var(--text-muted);font-size:15px;padding:8px 0;">সম্পর্কিত পোস্ট নেই।</p>';
    }
    var advRel = document.getElementById('advanced-related-posts');
    if (advRel) {
      var lbl2 = advRel.getAttribute('data-label');
      if (lbl2 && lbl2.trim()) injectScript('/feeds/posts/summary/-/' + encodeURIComponent(lbl2) + '?alt=json-in-script&max-results=5&callback=processAdvancedRelated');
      else advRel.innerHTML = '<p style="grid-column:1/-1;color:var(--text-muted);font-size:17px;">সম্পর্কিত পোস্ট নেই।</p>';
    }

    // M. Corporate Auto-Slider
    var mcTrack = document.getElementById('mc-track');
    if (mcTrack) {
      var sliderInt;
      var startSlide = function () {
        sliderInt = setInterval(function () {
          var card = mcTrack.querySelector('.mc-card');
          if (!card) return;
          var gap = parseInt(window.getComputedStyle(mcTrack).gap, 10) || 0;
          var amt = card.offsetWidth + gap;
          if (Math.ceil(mcTrack.scrollLeft + mcTrack.clientWidth) >= mcTrack.scrollWidth - 5) {
            mcTrack.scrollTo({ left: 0, behavior: 'smooth' });
          } else {
            mcTrack.scrollBy({ left: amt, behavior: 'smooth' });
          }
        }, 3000);
      };
      startSlide();
      mcTrack.addEventListener('mouseenter', function () { clearInterval(sliderInt); });
      mcTrack.addEventListener('mouseleave', startSlide);
      mcTrack.addEventListener('touchstart', function () { clearInterval(sliderInt); }, { passive: true });
      mcTrack.addEventListener('touchend', startSlide, { passive: true });
    }

    // N. Restore Saved Booking Form Inputs
    var fm = document.getElementById('bookingForm');
    if (fm) {
      try {
        fm.Name.value = localStorage.getItem('b_nm') || '';
        fm.Phone.value = localStorage.getItem('b_ph') || '';
        fm.Email.value = localStorage.getItem('b_em') || '';
        fm.Address.value = localStorage.getItem('b_ad') || '';
        fm.Type.value = localStorage.getItem('b_ty') || '';
      } catch (e) {}
    }

    // O. AdSense Push + Smart Fallback
    document.querySelectorAll('.adsense-slot ins.adsbygoogle').forEach(function () {
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
    });
    var interacted = false;
    window.addEventListener('scroll', function () { interacted = true; }, { once: true, passive: true });
    window.addEventListener('touchstart', function () { interacted = true; }, { once: true, passive: true });
    var adCheck = setInterval(function () {
      if (!interacted) return;
      document.querySelectorAll('.responsive-ad-wrapper').forEach(function (w) {
        var ins = w.querySelector('ins.adsbygoogle');
        if (ins && ins.getAttribute('data-ad-status') === 'unfilled') {
          ins.removeAttribute('data-ad-status');
          var as = w.querySelector('.adsense-slot');
          var fb = w.querySelector('.fallback-slot');
          if (as) as.style.display = 'none';
          if (fb && fb.innerHTML.trim()) {
            fb.style.display = 'block';
            if (!fb.getAttribute('data-scripts-executed')) {
              fb.setAttribute('data-scripts-executed', 'true');
              fb.querySelectorAll('script').forEach(function (oldS) {
                var ns = document.createElement('script');
                Array.from(oldS.attributes).forEach(function (a) { ns.setAttribute(a.name, a.value); });
                if (oldS.src) { ns.src = oldS.src; ns.async = false; } else ns.text = oldS.innerHTML;
                oldS.parentNode.replaceChild(ns, oldS);
              });
            }
          } else {
            w.classList.add('collapsed-ad');
          }
        }
      });
    }, 1000);
    setTimeout(function () { clearInterval(adCheck); }, 10000);

    // P. Lazy Image Smooth Fade
    document.querySelectorAll('.post-body-content img').forEach(function (img) {
      if (!img.hasAttribute('loading')) img.setAttribute('loading', 'lazy');
    });

    // P2. Review Portal Interactive Form
    var revToggle = document.getElementById('toggleReviewFormBtn');
    var revCancel = document.getElementById('cancelReviewFormBtn');
    var revBox = document.getElementById('fitReviewFormBox');
    var revForm = document.getElementById('fitPortalReviewForm');
    var revGrid = document.getElementById('fitPortalReviewsGrid');
    if (revToggle && revBox) {
      revToggle.addEventListener('click', function () { revBox.classList.toggle('open'); });
    }
    if (revCancel && revBox) {
      revCancel.addEventListener('click', function () { revBox.classList.remove('open'); });
    }
    if (revForm) {
      revForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        var btn = document.getElementById('submitReviewBtn');
        var oldTxt = btn ? btn.textContent : 'রিভিউ জমা দিন';
        if (btn) { btn.textContent = 'জমা হচ্ছে...'; btn.disabled = true; }
        try {
          var fd = new FormData(revForm);
          var res = await fetch(BOOKING_FORM_API, { method: 'POST', body: fd });
          if (res.ok) {
            if (revGrid) {
              var card = document.createElement('div');
              card.className = 'fit-review-card';
              card.innerHTML =
                '<div class="fit-stars"><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i></div>' +
                '<p style="font-size:14.5px;color:#334155;line-height:1.6;margin:0;">“' + String(revForm.Address.value || '').replace(/</g, '&lt;') + '”</p>' +
                '<div class="fit-review-author"><div><strong>' + String(revForm.Name.value || '').replace(/</g, '&lt;') + '</strong><span>Just Submitted</span></div><span class="fit-tag-blue">New</span></div>';
              revGrid.insertBefore(card, revGrid.firstChild);
            }
            revForm.reset();
            if (revBox) revBox.classList.remove('open');
            alert('ধন্যবাদ! আপনার মূল্যবান রিভিউটি সফলভাবে জমা হয়েছে।');
          } else {
            alert('দুঃখিত, আবার চেষ্টা করুন।');
          }
        } catch (err) {
          alert('ইন্টারনেট সংযোগ চেক করুন।');
        } finally {
          if (btn) { btn.textContent = oldTxt; btn.disabled = false; }
        }
      });
    }

    // Q. Samira AI Chatbot
    var toggleBtn = document.getElementById('fitChatToggleBtn');
    var closeBtn = document.getElementById('fitChatClose');
    var chatWindow = document.getElementById('fitChatWindow');
    var chatBody = document.getElementById('fitChatBody');
    var input = document.getElementById('fitChatInput');
    var sendBtn = document.getElementById('fitChatSendBtn');
    var typing = document.getElementById('fitTyping');

    if (toggleBtn && closeBtn && chatWindow) {
      var sessionId = 'FIT-WEB-' + Math.floor(10000 + Math.random() * 90000);
      var chatHistory = [];
      var toggleChat = function () {
        chatWindow.classList.toggle('open');
        toggleBtn.style.transform = chatWindow.classList.contains('open') ? 'scale(0)' : 'scale(1)';
      };
      toggleBtn.addEventListener('click', toggleChat);
      closeBtn.addEventListener('click', toggleChat);

      var fmtTime = function () {
        var now = new Date(), h = now.getHours(), m = now.getMinutes();
        return (h % 12 || 12) + ':' + (m < 10 ? '0' + m : m) + ' ' + (h >= 12 ? 'PM' : 'AM');
      };

      var addMsg = function (text, role) {
        var div = document.createElement('div');
        div.className = 'fit-msg ' + role;
        var tick = role === 'user' ? ' <i class="fas fa-check-double" style="color:#53bdeb;font-size:10px;"></i>' : '';
        div.innerHTML = text.replace(/\n/g, '<br/>') + '<span class="fit-msg-time">' + fmtTime() + tick + '</span>';
        chatBody.insertBefore(div, typing);
        chatBody.scrollTop = chatBody.scrollHeight;
        chatHistory.push({ role: role, content: text });
      };

      var typeMsg = function (text) {
        var div = document.createElement('div');
        div.className = 'fit-msg model';
        div.innerHTML = '<span class="fit-text-content"></span><span class="fit-msg-time">' + fmtTime() + '</span>';
        chatBody.insertBefore(div, typing);
        var span = div.querySelector('.fit-text-content');
        var clean = text.replace(/<br\s*\/?>/gi, ' ');
        var i = 0;
        chatHistory.push({ role: 'model', content: text });
        (function step() {
          if (i < clean.length) {
            span.textContent += clean.charAt(i++);
            chatBody.scrollTop = chatBody.scrollHeight;
            setTimeout(step, 22);
          } else {
            span.innerHTML = text.replace(/\n/g, '<br/>');
            chatBody.scrollTop = chatBody.scrollHeight;
          }
        })();
      };

      var sendMessage = async function () {
        var text = input.value.trim();
        if (!text) return;
        addMsg(text, 'user');
        input.value = '';
        sendBtn.disabled = true;
        if (typing) typing.style.display = 'flex';
        chatBody.scrollTop = chatBody.scrollHeight;
        try {
          var res = await fetch(CHAT_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
              action: 'public_ai_chat',
              message: text,
              history: chatHistory.slice(0, -1),
              sessionId: sessionId,
              userContext: { name: 'Visitor', phone: 'Unknown', role: 'Public', course: 'Website Visitor' }
            })
          });
          var data = await res.json();
          if (typing) typing.style.display = 'none';
          sendBtn.disabled = false;
          if (data && data.success) {
            if (data.reply === 'SPAM_CLOSE') {
              typeMsg('অপ্রাসঙ্গিক বার্তার কারণে চ্যাটটি বন্ধ করা হলো। প্রয়োজনে 01642890942 নম্বরে কল করুন।');
              input.disabled = true;
            } else {
              typeMsg(data.reply);
            }
          } else {
            typeMsg((data && data.message) || 'দুঃখিত, বুঝতে পারিনি।');
          }
        } catch (err) {
          if (typing) typing.style.display = 'none';
          sendBtn.disabled = false;
          typeMsg('নেটওয়ার্ক সমস্যা। দয়া করে 01642890942 নম্বরে কল করুন।');
        }
      };

      sendBtn.addEventListener('click', sendMessage);
      input.addEventListener('keypress', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSite);
  else initSite();
})();

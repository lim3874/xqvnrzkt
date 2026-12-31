(function () {
  'use strict';
  var endpoint = 'https://script.google.com/macros/s/AKfycbxyuX5LrMqLzjCS2dhlyq8cHVcEMkE49xd2SUepFb-YlO4H61eHzbPqQ9tSOWMtdxS6/exec';
  var key = 'archive-public-data-v3';
  var snapshot = (typeof window !== 'undefined' && window.ARCHIVE_BOOTSTRAP) || {items: [], updatedAt: 0};
  try {
    var saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (saved && Array.isArray(saved.items) && saved.updatedAt > snapshot.updatedAt) snapshot = saved;
  } catch (error) {}
  function cleanTitle(value) {
    return String(value || '').normalize('NFKC').replace(/[\u200b-\u200d\u2060\ufeff]/g, '').replace(/\s+/g, ' ').trim();
  }
  function reference(value, field) {
    var url = String(value || '').trim().replace(/[?#].*$/, '').replace(/\/+$/, '');
    var match;
    if (field === 'eroscripts') {
      match = url.match(/^https?:\/\/discuss\.eroscripts\.com\/t\/([^/]+)(?:\/(\d+))?(?:\/\d+)?$/i);
      if (match) return 'topic:' + (/^\d+$/.test(match[1]) ? match[1] : match[2]);
    }
    if (field === 'discord') {
      match = url.match(/^https?:\/\/(?:www\.)?discord(?:app)?\.com\/channels\/\d+\/(\d+)(?:\/\d+)?$/i);
      if (match) return 'thread:' + match[1];
    }
    return url;
  }
  // Immutable Drive originals audited as unverified, numbered or still.
  // New selected thumbnails have distinct IDs and can appear on the next refresh.
  var rejectedFiles = new Set([
    "1-8zhUNTkY13i-uO6F74JdjBkJpZh0vNE",
    "12PQqG2eksKR-ePV1MJqzMh_VtVS_-5Ae",
    "16YRv--u5L6X2L1Ys8STaQtGeaCXfqpfp",
    "1ATI3HpIt8UNmeyyqpNHZ-09KRTvIzUi3",
    "1B4JlT2DEhvAhRNz_XOMeL6RbkQgNXKzS",
    "1F-DQEI7HH08d56yJekPlLZLX8ypDzmKU",
    "1HCdrmiczS2o--TfBMPwTJMyHxOHDfGqT",
    "1ILkDkl_RlcNIK26iswNbiwuuiJAIUWgF",
    "1JOcgW5eSOoVZ5h0qkts8gkGCCa5JF0IT",
    "1L0Rj4cAtGhq2V9LnkQ1yGWtus-1Rq9M7",
    "1MFx0SRU5f1Vq0N2BUc6kHts1UIAQkIPx",
    "1NrTz4OkdlMNM5Kd7WL0yCJ-ND8M0mINs",
    "1Oix51uVzR6DjJpjXywrTXUAp_GiOVGea",
    "1PAWuGH-LZNomZh5_eu2L6G-tZ9A5yqXd",
    "1PcFjeoaDe-78rnTK6XgSjMfXHGAacpii",
    "1VFs_vRJON7fcTTiXz0qXNhC_R2CFULD1",
    "1VN3p7B8kgOMXlPXK-J4j_zFxHxh_K0n9",
    "1WNYwFvFIgeNmjj8x2jroCsc2OOWiY_yz",
    "1bUTJSHQE1sVUN4SLS-e3band2ebmcxad",
    "1c36vQqhWyRwl2SEzIf1wI9s231eRl4vZ",
    "1cTpg74B93YsABjkIyFxYh4rtnYEBEWLY",
    "1clY7KL7dBpgtIfVl3CCXtPaLDj3U2qXQ",
    "1e_V75YBsoRRQ-nvYkj63IqWOoUJKvPOo",
    "1fQ-CBqLB5j9ggvlIJTZLThz6l7nluRBs",
    "1g_uX96WJX1K4YaRm8GVNfPe5EDxVlvW2",
    "1hs08-EAts0DEQSqBTA3Ofv-5C3CpEJr0",
    "1m2zZwz9lrfek3S6JU7CqqMqkIfyMe540",
    "1mqBlSSLG1FEH5Cg9amq24kVhu0N_r2it",
    "1ow93YAdLXBYNHguE4KEwDK5ua_qErdBH",
    "1tjOJCabJU5O4lcfLUl0R2dOVKNdeEVxB",
    "1w17j8QJ--l9f9gbaR5W8HeEYMt3Upx9a",
    "1wflngVZWDOOPU4kcLQ5XxBQdUNTzgvf6",
    "1xhqtpxewlZv7BgnneHF8JgK7T4H4zkYZ"
  ]);
  var postPaths = {
    eroscripts: /^https?:\/\/discuss\.eroscripts\.com\/t\/(?:[^/?#\s]+\/)?\d+(?:\/\d+)?$/i,
    patreon: /^https?:\/\/(?:www\.)?patreon\.com\/(?:[\w.-]+\/)?posts\/(?:[\w.%~()-]+-)?\d+$/i,
    discord: /^https?:\/\/(?:www\.)?discord(?:app)?\.com\/channels\/\d+\/\d+(?:\/\d+)?$/i
  };
  function postLink(field, value) {
    var url = String(value || '').trim().split(/[?#]/)[0].replace(/\/+$/, '');
    if (field === 'patreon') url = url.replace(/\/edit$/, '');
    return postPaths[field].test(url) ? url.replace(/^http:/i, 'https:') : '';
  }
  function publicRow(input) {
    var row = Object.assign({}, input);
    Object.keys(postPaths).forEach(function (field) {row[field] = postLink(field, row[field]);});
    if (/^\[1?test\]\s*123\s*-\s*test$/i.test(cleanTitle(row.title))) return null;
    // An older commission's post was copied onto a different thread.
    if (row.discord.endsWith('/1581996432343437342') && /[-/]166156517$/.test(row.patreon)) row.patreon = '';
    var file = /^https:\/\/lh3\.googleusercontent\.com\/d\/([\w-]+)$/.exec(row.image || '');
    if (!file || rejectedFiles.has(file[1])) row.image = '';
    return row;
  }
  function canonicalRows(items) {
    var groups = new Map();
    var result = [];
    var publications = new Map();
    (Array.isArray(items) ? items : []).forEach(function (row) {
      if (!row || typeof row !== 'object') return;
      row = publicRow(row);
      if (!row) return;
      // Local imports can precede publication. Keep them in the source until
      // the next refresh supplies a post link or release date.
      if (!['eroscripts', 'patreon', 'discord', 'releaseDate'].some(function (field) {
        return !!cleanTitle(row[field]);
      })) return;
      var title = cleanTitle(row.title);
      var category = cleanTitle(row.category);
      var key = category.toLowerCase() + '|' + title.toLowerCase();
      // Only merge differently titled rows when BOTH publication IDs
      // agree, metadata is compatible and the titles are a verified alias or part 1.
      var publication = row.discord && row.eroscripts && row.length && row.releaseDate &&
        [category, row.discord, reference(row.eroscripts, 'eroscripts'), row.length, row.releaseDate].join('|');
      var alias = publications.get(publication);
      if (publication && alias && (!alias.patreon || !row.patreon || alias.patreon === row.patreon)) {
        var sameImage = row.image && alias.image === row.image;
        var knownAlias = ['1532857137598955691','1432102795443699784','1501852443678609498']
          .includes(row.discord.split('/').pop());
        var firstEdition = [alias.title, title].some(function (name, index, pair) {
          return name.toLowerCase() === pair[1 - index].toLowerCase() + ' 1';
        });
        if ((knownAlias || firstEdition) && alias.title !== title) {
          var preferIncoming = firstEdition
            ? (!alias.patreon && row.patreon) || (!!alias.patreon === !!row.patreon && title.length < alias.title.length)
            : (!alias.image && row.image) || (sameImage && title.length > alias.title.length);
          if (preferIncoming) {
            if (firstEdition && row.image) alias.image = row.image;
            alias.title = title;
            alias.eroscripts = row.eroscripts;
          }
          ['image','patreon','tags'].forEach(function (field) {if (!alias[field]) alias[field] = row[field] || '';});
          return;
        }
      }
      var candidates = groups.get(key) || [];
      // Keep distinct publications/editions even when their visible titles match.
      var existing = title && candidates.find(function (candidate) {
        var sameReference = ['eroscripts', 'patreon', 'discord'].some(function (field) {
          return candidate[field] && row[field] && reference(candidate[field], field) === reference(row[field], field);
        });
        var sameRelease = candidate.length && candidate.releaseDate && candidate.length === row.length && candidate.releaseDate === row.releaseDate;
        return (sameReference || sameRelease) && ['eroscripts', 'patreon', 'discord', 'length', 'releaseDate'].every(function (field) {
          var left = reference(candidate[field], field);
          var right = reference(row[field], field);
          return !left || !right || left === right;
        });
      });
      if (existing) {
        // Fill missing metadata without unioning tags or replacing a chosen GIF.
        Object.keys(row).forEach(function (field) {
          if (!existing[field] && row[field]) existing[field] = row[field];
        });
        existing.title = title;
        existing.category = category;
      } else {
        var copy = Object.assign({}, row, {title: title, category: category});
        candidates.push(copy);
        groups.set(key, candidates);
        result.push(copy);
        if (publication) publications.set(publication, copy);
      }
    });
    return result;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = canonicalRows;
    return;
  }
  var all = canonicalRows(snapshot.items);
  function duration(value) {
    return String(value || '').split(':').reduce(function (sum, part) {return sum * 60 + Number(part);}, 0);
  }
  function date(value) {
    var p = String(value || '').split('/');
    return p.length === 3 ? Date.UTC(+p[2], +p[0] - 1, +p[1]) : 0;
  }
  function bucket(value) {
    var n = duration(value);
    return !value ? '' : n <= 120 ? '0-2' : n <= 300 ? '2-5' : n <= 600 ? '5-10' : n <= 1500 ? '10-25' : '25-plus';
  }
  function page(params) {
    params = params || {};
    var q = String(params.query || '').trim().toLowerCase().replace(/^#/, '');
    var filtered = all.filter(function (item) {
      var tags = String(item.tags || '').toLowerCase().split(/[,;]+/).map(function (x) {return x.trim();});
      var parts = String(item.releaseDate || '').split('/');
      var selected = String(params.releaseDate || '').split('-');
      return (!q || String(item.title || '').toLowerCase().includes(q) || tags.includes(q)) &&
        (!params.category || String(item.category).toLowerCase() === String(params.category).toLowerCase()) &&
        (!params.length || bucket(item.length) === params.length) &&
        (!selected[0] || parts[2] === selected[0]) && (!selected[1] || Number(parts[0]) === Number(selected[1]));
    });
    var sort = ['title', 'category', 'length', 'releaseDate'].includes(params.sort) ? params.sort : 'releaseDate';
    filtered.sort(function (a, b) {
      var x = sort === 'releaseDate' ? date(a[sort]) : sort === 'length' ? duration(a[sort]) : String(a[sort] || '');
      var y = sort === 'releaseDate' ? date(b[sort]) : sort === 'length' ? duration(b[sort]) : String(b[sort] || '');
      var result = typeof x === 'number' ? x - y : x.localeCompare(y);
      return params.direction === 'asc' ? result : -result;
    });
    var size = [25, 50, 100].includes(Number(params.pageSize)) ? Number(params.pageSize) : 25;
    var number = Math.min(Math.max(1, Number(params.page) || 1), Math.max(1, Math.ceil(filtered.length / size)));
    return {items: filtered.slice((number - 1) * size, number * size), total: filtered.length, page: number, pageSize: size,
      categories: Array.from(new Set(all.map(function (x) {return x.category;}).filter(Boolean))).sort(),
      releaseDates: Array.from(new Set(all.map(function (x) {return x.releaseDate;}).filter(Boolean))).sort(function(a,b){return date(b)-date(a);})};
  }
  function runner(success, failure) {
    return {
      withSuccessHandler: function (fn) {return runner(fn, failure);},
      withFailureHandler: function (fn) {return runner(success, fn);},
      getLibraryPage: function (params) {Promise.resolve().then(function () {return page(params);}).then(success, failure);}
    };
  }
  var initial = page({page: 1, pageSize: 25});
  window.ARCHIVE_ALL = all;
  window.ARCHIVE_DATA = initial.items;
  window.ARCHIVE_META = initial;
  window.google = {script: {run: runner(function () {}, function () {})}};
  var pending = false;
  function status(text) {
    var target = document.getElementById('syncStatus');
    if (target) target.textContent = text;
  }
  function refresh() {
    if (pending || document.hidden) return;
    pending = true;
    var callback = 'archiveCallback_' + Date.now().toString(36);
    var script = document.createElement('script');
    var timeout;
    function cleanup() {clearTimeout(timeout); script.remove(); delete window[callback]; pending = false;}
    window[callback] = function (data) {
      cleanup();
      if (data && data.revision && data.revision === snapshot.revision &&
          (data.unchanged || Array.isArray(data.items))) {
        status('Checked ' + new Date().toLocaleTimeString());
        return;
      }
      if (!data || !Array.isArray(data.items) || !data.items.length) {
        status('Showing saved archive. Retrying automatically.'); return;
      }
      var fresh = canonicalRows(data.items);
      if (!fresh.length) {
        status('Showing saved archive. Retrying automatically.'); return;
      }
      all = fresh;
      snapshot = {items: all, updatedAt: Date.now(), revision: data.revision || ''};
      window.ARCHIVE_ALL = all;
      try {localStorage.setItem(key, JSON.stringify(snapshot));} catch (error) {}
      window.dispatchEvent(new CustomEvent('archive:data'));
      status('Updated ' + new Date(snapshot.updatedAt).toLocaleTimeString());
    };
    script.onerror = function () {cleanup(); status('Showing saved archive. Retrying automatically.');};
    timeout = setTimeout(script.onerror, 45000);
    script.src = endpoint + '?action=archive-data&callback=' + callback +
      (snapshot.revision ? '&since=' + encodeURIComponent(snapshot.revision) : '');
    document.head.appendChild(script);
  }
  window.archivePage = page;
  window.archiveRefresh = refresh;
  window.addEventListener('DOMContentLoaded', function () {setTimeout(refresh, 0);});
  setInterval(refresh, 60000);
  document.addEventListener('visibilitychange', function () {if (Date.now() - snapshot.updatedAt > 60000) refresh();});
})();

$(function () {
  var TOTAL_NUMBERS = 90;
  var HIGHLIGHT_MS = 7000;
  var RECENT_COUNT = 5;
  var AUDIO_DIR = 'assets/audio/';
  var STORAGE_KEY = 'loto-state';

  var $audio = $('#caller');
  var $board = $('#board');
  var $currentNumber = $('#current-number');
  var $counter = $('#counter');
  var $recent = $('#recent');
  var $historyList = $('#history-list');

  var $start = $('.btn-start');
  var $pause = $('.btn-pause');
  var $resume = $('.btn-resume');
  var $kinh = $('.btn-kinh');
  var $restart = $('.btn-restart');

  var kinhDialog = document.getElementById('kinh-dialog');
  var $kinhForm = $('#kinh-form');
  var $kinhInputs = $kinhForm.find('input');
  var $kinhResult = $('#kinh-result');

  // sequence: thứ tự kêu số của ván; current: số lượng số đã kêu xong
  var state = loadState() || newState();
  var isPlaying = false;

  renderBoard();
  restoreProgress();
  updateButtons();

  // ----- Điều khiển -----

  $start.on('click', function () {
    isPlaying = true;
    updateButtons();
    callNumber(state.sequence[state.current]);
  });

  $pause.on('click', pause);

  $resume.on('click', function () {
    isPlaying = true;
    updateButtons();
    $audio.trigger('play');
  });

  $restart.on('click', function () {
    var inProgress = state.current > 0 && state.current < TOTAL_NUMBERS;
    if (inProgress && !confirm('Bỏ ván hiện tại và chơi ván mới?')) return;
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  });

  $audio.on('ended', function () {
    markCalled(state.sequence[state.current], true);
    state.current++;
    saveState();

    if (state.current >= TOTAL_NUMBERS) {
      isPlaying = false;
      localStorage.removeItem(STORAGE_KEY);
      updateButtons();
      alert('Đã kêu hết 90 số!');
      return;
    }
    callNumber(state.sequence[state.current]);
  });

  // ----- Dò vé (Kinh) -----

  $kinh.on('click', function () {
    pause();
    $kinhInputs.val('');
    $kinhResult.empty().removeClass('ok fail');
    kinhDialog.showModal();
    $kinhInputs.first().trigger('focus');
  });

  $kinhForm.find('.btn-close').on('click', function () {
    kinhDialog.close();
  });

  $kinhForm.on('submit', function (e) {
    e.preventDefault();
    checkTicket($kinhInputs.map(function () { return Number(this.value); }).get());
  });

  function checkTicket(numbers) {
    var unique = numbers.filter(function (n, i) { return numbers.indexOf(n) === i; });
    if (unique.length !== numbers.length) {
      showKinhResult('fail', 'Có số bị trùng, vui lòng nhập lại.');
      return;
    }

    var called = calledNumbers();
    var missing = numbers.filter(function (n) { return called.indexOf(n) === -1; });

    var detail = '<div>' + numbers.map(function (n) {
      var ok = called.indexOf(n) !== -1;
      return '<span class="chip ' + (ok ? 'chip-ok' : 'chip-miss') + '">' + n + (ok ? ' ✓' : ' ✗') + '</span>';
    }).join('') + '</div>';

    if (missing.length === 0) {
      showKinhResult('ok', '<strong>KINH hợp lệ! 🎉</strong>' + detail);
    } else {
      showKinhResult('fail', '<strong>Chưa kinh</strong>, các số chưa kêu: ' + missing.join(', ') + detail);
    }
  }

  function showKinhResult(type, html) {
    $kinhResult.removeClass('ok fail').addClass(type).html(html);
  }

  // ----- Hiển thị -----

  function renderBoard() {
    var cells = range(1, TOTAL_NUMBERS).map(function (n) {
      return $('<div class="cell">').attr('data-number', n).text(n);
    });
    $board.append(cells);
  }

  function restoreProgress() {
    calledNumbers().forEach(function (n) { markCalled(n, false); });
    updateStatus();
  }

  function markCalled(n, animate) {
    var $cell = $board.find('.cell[data-number="' + n + '"]');
    $cell.addClass('called');
    $historyList.append($('<li>').text(n));

    if (animate) {
      $cell.addClass('flip-it');
      setTimeout(function () { $cell.removeClass('flip-it'); }, HIGHLIGHT_MS);
      updateStatus(n);
    }
  }

  function updateStatus(justCalled) {
    var called = calledNumbers();
    if (justCalled !== undefined) called.push(justCalled);

    var last = called[called.length - 1];
    $currentNumber.text(last !== undefined ? last : '–');
    $counter.text('Đã kêu ' + called.length + '/' + TOTAL_NUMBERS);

    var recent = called.slice(-RECENT_COUNT - 1, -1).reverse();
    $recent.empty().append(recent.map(function (n) { return $('<li>').text(n); }));

    if (justCalled !== undefined) {
      $currentNumber.removeClass('pop');
      void $currentNumber[0].offsetWidth; // chạy lại animation
      $currentNumber.addClass('pop');
    }
  }

  function updateButtons() {
    var started = state.current > 0;
    var finished = state.current >= TOTAL_NUMBERS;
    var paused = !isPlaying && $audio.attr('src') && !finished;

    $start.toggle(!isPlaying && !paused && !finished)
      .text(started ? 'Tiếp tục ván cũ' : 'Bắt đầu');
    $pause.toggle(isPlaying);
    $resume.toggle(!!paused);
    $kinh.toggle(started);
    $restart.toggle(started || isPlaying);
  }

  // ----- Audio -----

  function callNumber(n) {
    $audio.attr('src', AUDIO_DIR + n + '.webm');
    $audio.trigger('load');
    $audio.trigger('play');
  }

  function pause() {
    if (!isPlaying) return;
    isPlaying = false;
    $audio.trigger('pause');
    updateButtons();
  }

  // ----- Trạng thái ván chơi -----

  function calledNumbers() {
    return state.sequence.slice(0, state.current);
  }

  function newState() {
    return { sequence: shuffle(range(1, TOTAL_NUMBERS)), current: 0 };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* localStorage có thể bị chặn, bỏ qua */ }
  }

  function loadState() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && Array.isArray(saved.sequence) && saved.sequence.length === TOTAL_NUMBERS &&
          saved.current > 0 && saved.current < TOTAL_NUMBERS) {
        return saved;
      }
    } catch (e) { /* dữ liệu hỏng, tạo ván mới */ }
    return null;
  }

  // ----- Tiện ích -----

  function range(from, to) {
    var result = [];
    for (var n = from; n <= to; n++) result.push(n);
    return result;
  }

  // Fisher–Yates shuffle
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }
});

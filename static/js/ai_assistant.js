/* =========================================================
   AI 어시스턴트 (GNB 런치 버튼 + 우측 슬라이드 패널 + 전체화면 채팅 공용 로직)
   ========================================================= */
$(function () {

  var $toast = $('#aiToast');
  var toastTimer = null;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function now() {
    return new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
  }
  function todayLabel() {
    var d = new Date();
    return '오늘 · ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
  }
  function toast(msg, withCheck) {
    if (withCheck === undefined) withCheck = true;
    $toast.html((withCheck ? '<span class="ai-toast__check">✓</span>' : '') + esc(msg));
    clearTimeout(toastTimer);
    $toast.addClass('is-shown');
    toastTimer = setTimeout(function () { $toast.removeClass('is-shown'); }, 2200);
  }

  /* ---------- answer builders (공용) ---------- */
  function evidence(sources, conf) {
    var label = { high: '신뢰도 높음', medium: '신뢰도 보통 · 확인 필요', low: '근거 부족 · 담당자 확인' }[conf];
    var chips = $.map(sources, function (s) { return '<span class="ai-src-chip">' + esc(s) + '</span>'; }).join('');
    return '<div class="ai-evidence"><span class="ai-evidence__label">조회한 데이터</span>' + chips +
      '<span class="ai-evidence__spacer"></span><span class="ai-conf-badge ' + conf + '">' + label + '</span></div>';
  }
  function deepLinks(items) {
    var btns = $.map(items, function (s) { return '<button class="ai-dl-btn" data-screen="' + esc(s) + '">' + esc(s) + '에서 열기 ↗</button>'; }).join('');
    return '<div class="ai-deep-links">' + btns + '</div>';
  }
  function renderAnswer(res) {
    var text = esc(res.answer || '').replace(/\n/g, '<br>');
    var html = '<div class="ai-bubble ai-bubble--ai"><p>' + text + '</p>';
    if (res.sources && res.sources.length) html += evidence(res.sources, res.confidence || 'medium');
    html += '</div>';
    return html;
  }

  /* ---------- curated demo scenarios (예시 칩 전용, 실 API 연동 전 데모) ---------- */
  function scenarioFor(text) {
    var t = text.replace(/\s/g, '');
    if (/발주|주문|상암/.test(t)) return 'order';
    if (/폐기|손실/.test(t)) return 'waste';
    if (/유통기한|임박|재고/.test(t)) return 'stock';
    if (/로트|추적|이력/.test(t)) return 'lot';
    return null;
  }
  function answerContent(kind) {
    if (kind === 'order') {
      return '<div class="ai-bubble ai-bubble--ai">' +
        '<p><span class="ai-dl-inline" data-screen="발주정보 관리">테스트 상품001A</span>는 D-1 임박이라 추가 발주 없이 현재고 소진을 권장합니다. 테스트 상품001D 25박스, 테스트 상품002D 40박스 발주가 적정합니다.</p>' +
        '<div class="ai-answer-table"><table><thead><tr><th>품목</th><th>현재고</th><th>유통기한</th><th>권장 발주</th></tr></thead><tbody>' +
        '<tr><td>테스트 상품002A</td><td>42박스</td><td>D-1</td><td>0박스</td></tr>' +
        '<tr><td>테스트 상품001D</td><td>18박스</td><td>D-2</td><td><strong>25박스</strong></td></tr>' +
        '<tr><td>비지 500g</td><td>6박스</td><td>D-5</td><td><strong>40박스</strong></td></tr>' +
        '</tbody></table></div>' +
        evidence(['생산 DB', '품질 DB', '재고 DB'], 'medium') +
        deepLinks(['발주정보 관리', '재고정보 관리']) +
        '<div class="ai-answer-actions"><button class="ai-btn ai-btn--primary" data-cta="order">발주서 생성</button>' +
        '<button class="ai-btn ai-btn--ghost" data-cta="excel">엑셀 다운로드</button></div></div>';
    }
    if (kind === 'waste') {
      return '<div class="ai-bubble ai-bubble--ai"><p>지난주 상암점 폐기율은 <strong>4.2%</strong>로 전주 대비 0.8%p 상승했습니다. 주요 원인은 <span class="ai-dl-inline" data-screen="재고정보 관리">테스트 상품001A·테스트 상품001D</span> 재고 과다입니다.</p>' +
        evidence(['생산 DB', '재고 DB'], 'high') + '</div>';
    }
    if (kind === 'lot') {
      return '<div class="ai-bubble ai-bubble--ai"><p><span class="ai-dl-inline" data-screen="재고정보 관리">테스트 상품001A 로트 L-2607-18</span>이 유통기한 D-1입니다. 입고(7/17) → 생산(7/18) → 품질합격(7/18) → 출고(7/20 상암점).</p>' +
        evidence(['재고 DB', '생산 DB', '품질 DB'], 'high') +
        deepLinks(['재고정보 관리', '품질정보 관리']) + '</div>';
    }
    if (kind === 'stock') {
      return '<div class="ai-bubble ai-bubble--ai"><p>오늘 아침 기준 확인이 필요한 항목입니다.</p>' +
        '<div class="ai-status-cards">' +
        '<div class="ai-status-card"><div class="ai-status-card__label">유통기한 임박</div><div class="ai-status-card__value">7품목</div></div>' +
        '<div class="ai-status-card"><div class="ai-status-card__label">재고 부족</div><div class="ai-status-card__value">4품목</div></div>' +
        '<div class="ai-status-card"><div class="ai-status-card__label">미검수 입고</div><div class="ai-status-card__value">2건</div></div></div>' +
        evidence(['재고 DB', '품질 DB'], 'high') +
        deepLinks(['재고정보 관리']) + '</div>';
    }
  }

  /* ---------- 채팅 위젯 팩토리 : 슬라이드 패널 / 전체화면 페이지가 공유 ---------- */
  function initChat(sel) {
    var $thread = $(sel.thread);
    var $input = $(sel.input);
    var $send = $(sel.send);
    if (!$thread.length) return null;

    var generating = false;

    function scrollDown() {
      $thread.scrollTop($thread[0].scrollHeight);
    }
    function addUser(text) {
      var $row = $('<div class="ai-msg ai-msg--user"><div class="ai-msg__col"><div class="ai-bubble ai-bubble--user"></div><span class="ai-msg__stamp"></span></div></div>');
      $row.find('.ai-bubble').text(text);
      $row.find('.ai-msg__stamp').text(now());
      $thread.append($row);
      scrollDown();
    }
    function addAiRow() {
      var $row = $('<div class="ai-msg ai-msg--ai"><div class="ai-msg__avatar">AI</div><div class="ai-msg__col"></div></div>');
      $thread.append($row);
      scrollDown();
      return $row.find('.ai-msg__col');
    }
    function sendMessage(text) {
      text = (text || '').trim();
      if (!text || generating) return;
      addUser(text);
      $input.val('').trigger('input');
      var $col = addAiRow();
      var kind = scenarioFor(text);
      var $loading = $('<div class="ai-bubble ai-bubble--ai"><span>' + (kind ? '데이터를 조회하고 있어요.' : '답변을 생성하고 있어요.') + '</span><div class="ai-loading">' +
        '<span class="ai-loading__dot"></span><span class="ai-loading__dot"></span><span class="ai-loading__dot"></span>' +
        '<span class="ai-loading__label">' + (kind ? '답변 생성 중…' : '잠시만 기다려주세요…') + '</span></div></div>');
      $col.append($loading);
      scrollDown();
      generating = true;

      if (kind) {
        setTimeout(function () {
          $loading.remove();
          $col.append(answerContent(kind));
          $col.append('<span class="ai-msg__stamp">' + now() + '</span>');
          generating = false;
          scrollDown();
        }, 900);
        return;
      }

      $.ajax({
        url: 'ai_chat_api.php',
        method: 'POST',
        contentType: 'application/json; charset=utf-8',
        data: JSON.stringify({ message: text }),
        dataType: 'json'
      }).done(function (res) {
        $loading.remove();
        $col.append(renderAnswer(res));
        $col.append('<span class="ai-msg__stamp">' + now() + '</span>');
      }).fail(function (xhr) {
        $loading.remove();
        var msg = '답변을 가져오지 못했습니다. 잠시 후 다시 시도해주세요.';
        try {
          var errRes = JSON.parse(xhr.responseText);
          if (errRes && errRes.error) msg = errRes.error;
        } catch (e) { /* ignore parse failure, use default message */ }
        $col.append('<div class="ai-bubble ai-bubble--ai">' + esc(msg) + '</div>');
        $col.append('<span class="ai-msg__stamp">' + now() + '</span>');
      }).always(function () {
        generating = false;
        scrollDown();
      });
    }
    function renderInitial() {
      $thread.empty();
      $thread.append('<div class="ai-date-divider"><span>' + todayLabel() + '</span></div>');
      var $col = addAiRow();
      $col.append('<div class="ai-bubble ai-bubble--ai"><p>안녕하세요. 오늘 아침 기준 확인이 필요한 항목 3건을 먼저 알려드릴게요.</p>' +
        '<div class="ai-status-cards">' +
        '<div class="ai-status-card"><div class="ai-status-card__label">유통기한 임박</div><div class="ai-status-card__value">7품목</div></div>' +
        '<div class="ai-status-card"><div class="ai-status-card__label">재고 부족</div><div class="ai-status-card__value">4품목</div></div>' +
        '<div class="ai-status-card"><div class="ai-status-card__label">미검수</div><div class="ai-status-card__value">2건</div></div></div>' +
        evidence(['재고 DB', '품질 DB'], 'high') +
        deepLinks(['재고정보 관리']) + '</div>');
      $col.append('<span class="ai-msg__stamp">' + now() + '</span>');
      $thread.append('<div class="ai-suggested">' +
        '<button class="ai-chip">상암점 내일 발주 짜줘</button>' +
        '<button class="ai-chip">테스트 상품 로트 추적</button>' +
        '<button class="ai-chip">지난주 폐기율</button>' +
        '<button class="ai-chip ai-chip--status">AI 연동 상태 확인</button></div>');
      scrollDown();
    }
    function renderEmptyState() {
      $thread.empty();
      $thread.append(
        '<div class="ai-empty-state">' +
          '<div class="ai-empty-state__mark">AI</div>' +
          '<div class="ai-empty-state__title">무엇을 도와드릴까요?</div>' +
          '<div class="ai-empty-state__sub">발주 · 재고 · 유통기한 · 로트 추적을 물어보세요</div>' +
          '<div class="ai-suggested">' +
            '<button class="ai-chip">오늘 유통기한 임박 품목</button>' +
            '<button class="ai-chip">상암점 내일 발주 짜줘</button>' +
            '<button class="ai-chip">테스트 상품 로트 추적</button>' +
            '<button class="ai-chip">지난주 폐기율 알려줘</button>' +
          '</div>' +
        '</div>'
      );
    }

    $thread.on('click', '.ai-dl-inline, .ai-dl-btn', function () {
      var screen = $(this).data('screen') || '';
      if (/재고/.test(screen)) {
        window.location.href = 'stock_state_list.html';
      } else {
        toast(screen + ' 화면으로 이동합니다 (프로토타입)', false);
      }
    });
    $thread.on('click', '[data-cta]', function () {
      var cta = $(this).data('cta');
      if (cta === 'order') toast('발주서 초안을 생성했어요');
      else if (cta === 'excel') toast('엑셀 파일을 저장했어요');
    });
    $thread.on('click', '.ai-chip', function () {
      sendMessage($(this).text());
    });

    function autoGrow() {
      $input.css('height', 'auto');
      $input.css('height', Math.min($input[0].scrollHeight, 120) + 'px');
    }
    $input.on('input', autoGrow);
    $input.on('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage($input.val());
      }
    });
    $send.on('click', function () { sendMessage($input.val()); });

    if (sel.newChat) {
      $(sel.newChat).on('click', renderEmptyState);
    }

    return { renderInitial: renderInitial, renderEmptyState: renderEmptyState };
  }

  /* ---------- GNB 런치 버튼 + 우측 슬라이드 패널 ---------- */
  var $launch = $('#aiLaunch');
  var $panel = $('#aiPanel');
  var $close = $('#aiClose');

  if ($launch.length && $panel.length) {
    var panelChat = initChat({ thread: '#aiThread', input: '#aiInput', send: '#aiSend' });
    var panelReady = false;

    function openPanel() {
      if (!panelReady && panelChat) { panelChat.renderInitial(); panelReady = true; }
      $panel.addClass('is-open');
      $('body').addClass('ai-open');
      $launch.addClass('is-active');
    }
    function closePanel() {
      $panel.removeClass('is-open');
      $('body').removeClass('ai-open');
      $launch.removeClass('is-active');
    }
    $launch.on('click', function () {
      $panel.hasClass('is-open') ? closePanel() : openPanel();
    });
    $close.on('click', closePanel);
  }

  /* ---------- 전체화면 채팅 페이지 (ai_chat.html) ---------- */
  var fullChat = initChat({ thread: '#aiChatThread', input: '#aiChatInput', send: '#aiChatSend', newChat: '#aiChatNew' });
  if (fullChat) fullChat.renderInitial();

});

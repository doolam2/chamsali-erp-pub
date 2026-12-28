/* 썸네일형 사진 업로더 (고장수리 / 설비품목 공용)
 *  - 기본 빈 썸네일 1개 → 사진 등록 시 썸네일 표시 + 빈 썸네일 자동 추가(data-max 까지)
 *  - 등록된 썸네일: 재등록 / 삭제 / 크게보기
 *  사용: <div class="thumb-uploader" data-name="photo_before" data-max="4"></div>
 *  의존: jQuery, static/css/thumb_uploader.css
 */
(function ($) {
	function slotHtml(name) {
		return '<div class="thumb-slot">' +
			'<label class="thumb-box">' +
			'<svg class="thumb-cam" viewBox="0 0 24 24" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>' +
			'<img alt="">' +
			'<input type="file" accept="image/*" name="' + name + '[]" title="사진등록">' +
			'</label>' +
			'<div class="thumb-btns">' +
			'<button type="button" class="t-re" title="재등록" aria-label="재등록"><svg viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg></button>' +
			'<button type="button" class="t-del" title="삭제" aria-label="삭제"><svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg></button>' +
			'<button type="button" class="t-big" title="크게보기" aria-label="크게보기"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg></button>' +
			'</div></div>';
	}

	function lightbox() {
		var $lb = $('#thumb-lightbox');
		if (!$lb.length) {
			$lb = $('<div class="thumb-lightbox" id="thumb-lightbox"><button type="button" class="lb-close" title="닫기">&times;</button><img alt=""></div>').appendTo('body');
			$lb.on('click', function (e) { if (e.target.tagName !== 'IMG') { $lb.removeClass('on'); } });
			$(document).on('keydown', function (e) { if (e.keyCode === 27) { $lb.removeClass('on'); } });
		}
		return $lb;
	}

	// 마지막이 채워져 있고 max 미만이면 빈 썸네일 추가, 빈 썸네일이 하나도 없으면 추가
	function refresh($up) {
		var max = parseInt($up.data('max'), 10) || 0;
		var $slots = $up.children('.thumb-slot');
		var filled = $slots.filter('.has-img').length;
		var empty = $slots.not('.has-img').length;
		if (empty === 0 && (!max || filled < max)) {
			$up.append(slotHtml($up.data('name') || 'photo'));
		}
	}

	function init($up) {
		if ($up.data('tu-init')) { return; }
		$up.data('tu-init', true);
		$up.append(slotHtml($up.data('name') || 'photo'));

		$up.on('change', 'input[type=file]', function () {
			var file = this.files && this.files[0];
			var $slot = $(this).closest('.thumb-slot');
			if (!file) { return; }
			if (!/^image\//.test(file.type)) { alert('이미지 파일만 등록할 수 있습니다.'); this.value = ''; return; }
			var reader = new FileReader();
			reader.onload = function (e) {
				$slot.find('img').attr('src', e.target.result);
				$slot.addClass('has-img');
				refresh($up);
			};
			reader.readAsDataURL(file);
		});
		// 등록된 썸네일은 클릭해도 파일창이 열리지 않게 (재등록 버튼으로만)
		$up.on('click', '.thumb-slot.has-img .thumb-box', function (e) { if (e.target.tagName !== 'INPUT') { e.preventDefault(); } });
		$up.on('click', '.t-re', function () {
			$(this).closest('.thumb-slot').find('input[type=file]').trigger('click');
		});
		$up.on('click', '.t-del', function () {
			$(this).closest('.thumb-slot').remove();
			refresh($up);
		});
		$up.on('click', '.t-big', function () {
			var src = $(this).closest('.thumb-slot').find('img').attr('src');
			var $lb = lightbox();
			$lb.find('img').attr('src', src);
			$lb.addClass('on');
		});
	}

	$(function () { $('.thumb-uploader').each(function () { init($(this)); }); });
	$.fn.thumbUploader = function () { return this.each(function () { init($(this)); }); };
})(jQuery);

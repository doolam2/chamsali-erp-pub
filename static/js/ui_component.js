$(window).on('load', function(){


/* ==============================
	컴포넌트	
============================== */
// 탭 메뉴 - 일반형
$("[data-ui=TabMenu]").each(function() {
	var $ui = $(this);
	var $menu = $ui.find("[data-content=menu]");
	var $content = $ui.find("[data-content=content]");

	$menu.on("click", function(_e) {
		_e.preventDefault();
		var index = $menu.index(this);
		$menu.removeClass("active").removeAttr("title").eq(index).addClass("active").attr("title", "선택됨");
		$content.removeClass("active").eq(index).addClass("active");
	});
});

$("[data-ui=TabMenu2]").each(function() {
	var $ui = $(this);
	var $menu = $ui.find("[data-content=menu2]");
	var $content = $ui.find("[data-content=content2]");

	$menu.on("click", function(_e) {
		_e.preventDefault();
		var index = $menu.index(this);
		$menu.removeClass("active").removeAttr("title").eq(index).addClass("active").attr("title", "선택됨");
		$content.removeClass("active").eq(index).addClass("active");
	});
});

//파일 첨부
var fileTarget = $('.filebox .upload-hidden');

fileTarget.on('change', function(){  // 값이 변경되면
	if(window.FileReader){  // modern browser
	  var filename = $(this)[0].files[0].name;
	} 
	else {  // old IE
	  var filename = $(this).val().split('/').pop().split('\\').pop();  // 파일명만 추출
	}
	
	// 추출한 파일명 삽입
	$(this).siblings('.upload-nm').val(filename);
});

//이미지 첨부
var imgTarget = $('.filebox .upload-hidden-photo');

imgTarget.on('change', function(){
	var parent = $(this).parent();
	parent.children('.upload-display').remove();

	if(window.FileReader){
		//image 파일만
		if (!$(this)[0].files[0].type.match(/image\//)) return;
		
		var reader = new FileReader();
		reader.onload = function(e){
			var src = e.target.result;
			parent.prepend('<div class="upload-display"><div class="upload-thumb-wrap"><img src="'+src+'" class="upload-thumb"></div></div>');
			parent.children('.photoBox').addClass('after');
		}
		reader.readAsDataURL($(this)[0].files[0]);
	}

	else {
		$(this)[0].select();
		$(this)[0].blur();
		var imgSrc = document.selection.createRange().text;
		parent.prepend('<div class="upload-display"><div class="upload-thumb-wrap"><img class="upload-thumb"></div></div>');
		parent.children('.photoBox').addClass('after');

		var img = $(this).siblings('.upload-display').find('img');
		img[0].style.filter = "progid:DXImageTransform.Microsoft.AlphaImageLoader(enable='true',sizingMethod='scale',src=\""+imgSrc+"\")";
	}
});

//layers popup
function popupLayer(obj){
	var self = $(obj);
	var target = $($(obj).attr("href"));
	var dimmH = $('html,body').height();
	var targetH = $($(obj).attr("href")).height();
	//$('body').css('overflow-y', 'hidden');
	target.wrap('<div class="popup-dim">');
	target.attr("tabindex", "0").stop().show().focus();		
	//target.css({'margin-top': '-' + Math.ceil(target.height() / 2) +'px' , 'margin-left' : '-' + target.width() / 2 + 'px','z-index' : '1500'})
	$(window).trigger('resize')
	if ( targetH > dimmH)
	{
		target.parent().addClass('layer-scroll');
	}

	target.find(".layer-close, .layer-cancel").off('click').on('click', function(){
		//$('body').css('overflow-y', 'auto');
		target.css({'z-index' : '10'})
		target.unwrap();
		target.stop().hide();
		self.focus();

	});

	// 팝업 헤더(.layer-header)를 마우스로 끌어서 이동 (열린 팝업 자신에게 적용)
	function makeDraggable (element) {
		var header = element.querySelector('.layer-header');
		if (!header) return;
		var startX = 0, startY = 0;

		$(header).off('mousedown.layerDrag').on('mousedown.layerDrag', function (e) {
			if (e.which !== 1) return; // 마우스 왼쪽 버튼만
			e.preventDefault();
			startX = e.clientX;
			startY = e.clientY;
			$(document).on('mousemove.layerDrag', onMove).on('mouseup.layerDrag', onUp);
		});

		function onMove (e) {
			e.preventDefault();
			var dx = e.clientX - startX, dy = e.clientY - startY;
			startX = e.clientX;
			startY = e.clientY;
			var dim = element.parentNode; // .popup-dim (화면 전체를 덮는 fixed 영역)
			// 헤더가 화면 밖으로 완전히 사라지지 않도록 가장자리 80px / 40px 은 남김
			var left = Math.min(Math.max(element.offsetLeft + dx, 80 - element.offsetWidth), dim.clientWidth - 80);
			var top = Math.min(Math.max(element.offsetTop + dy, 0), dim.clientHeight - 40);
			element.style.left = left + 'px';
			element.style.top = top + 'px';
		}

		function onUp () {
			$(document).off('.layerDrag');
		}
	}
	// 열 때마다 중앙 위치로 초기화한 뒤, 방금 연 팝업에 드래그를 붙인다
	target.css({'top': '', 'left': ''});
	makeDraggable(target[0]);

}

$('a[href*="#popup-"]').on('click', function(e){
	e.preventDefault();
	popupLayer(this);
});

//Report link 
function linkSection(obj){
	var self = $(obj);
	var target = $($(obj).attr("href"));
	target.siblings().removeClass('active');
	target.stop().addClass('active');
}
$('a[href*="#link-"]').on('click', function(e){
	e.preventDefault();
	linkSection(this);
});

//accordions
$('.accordions').find('.accordion-trigger').on('click', function(e){
	e.preventDefault();
	if($(this).hasClass('active')){
		$(this).removeClass('active').next('.accordion-contents').stop().slideUp(300);
	}else{
		$(this).closest('.accordions').find('.accordion-trigger').removeClass('active');
		$(this).closest('.accordions').find('.accordion-contents').stop().slideUp(300);
		$(this).addClass('active').next('.accordion-contents').stop().slideDown(300);
	}
});

//인풋 엔터시 모달 호출
$('.enterModal').bind("enterKey",function(e){
	$('.modalService').addClass('active');
});

$('.enterModal').keyup(function(e){
if(e.keyCode == 13)
	{
		$(this).trigger("enterKey");
	}
});

$('.modalService').each(function(e){
	var modal = $(this);
	var closeBtn = $(this).find('.modalCancel');

	closeBtn.on('click',function(){
		modal.removeClass('active')
	})
})

$('.categoryTabs .depth1').each(function(){
	var tabs = $(this).find('a');
	var box = $(this).nextAll('.itemsBox');
	
	tabs.on('mouseover',function(){
		var clk = $(this);
		var idx = tabs.index(clk);

		box.removeClass('active');
		tabs.removeClass('active');
		tabs.eq(idx).addClass('active');
		box.eq(idx).addClass('active');
		
	})
	tabs.eq(0).addClass('active');
	box.eq(0).addClass('active');
})

const modalOpen = () => {
  const d = document;
  const buttons = d.querySelectorAll('[data-modal-trigger]');
  
  for(let button of buttons) {
    triggerEvent(button);
  }
  
  function triggerEvent(button) {
    button.addEventListener('click', () => {
      const trigger = button.getAttribute('data-modal-trigger');
      const modal = d.querySelector(`[data-modal=${trigger}]`);
      const modalBody = modal.querySelector('.modal-body');
      const modalClose = modal.querySelector('.modal-close');
      const closeBtn = modal.querySelector('.close');
      
      modal.addEventListener('click', () => modal.classList.remove('isOpen'));
			closeBtn.addEventListener('click', () => modal.classList.remove('isOpen'));
			modalClose.addEventListener('click', () => modal.classList.remove('isOpen'));
			
      modalBody.addEventListener('click', (e) => e.stopPropagation());

      modal.classList.toggle('isOpen');

    });
  }
}

modalOpen();

});

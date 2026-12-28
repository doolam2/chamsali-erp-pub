$(window).on('load', function(){

/* ==============================
	common	
============================== */
  // lnb 토글 기능
  $('.btn-lnb-toggle').on('click', function () {
    $(this).toggleClass('fold');
    $('#lnb').toggleClass('fold');
    $('#content').toggleClass('fold');
    $('.header-search-area').toggleClass('fold');

    var btnImgSrc = $(this).find('.btn-img').attr('src');

    if ($(this).hasClass('fold')) {
      var btnImgChange = btnImgSrc.replace('unfold', 'fold');
    } else {
      var btnImgChange = btnImgSrc.replace('fold', 'unfold');
    }
    $(this).find('.btn-img').attr('src', btnImgChange);
  });

  // 테이블 리스트 체크 시 테이블 헤더 변경
  var tdCheckCount = 0;
  $('.table-wrap td .tr-checkbox').on('click', function () {
    $(this).closest('tr').toggleClass('tr-check');

    if ($(this)[0].checked === true) {
      tdCheckCount += 1;
      $(this).closest('tr').find('.inp-editable').attr('readonly', false);
    } else {
      tdCheckCount -= 1;
      $(this).closest('tr').find('.inp-editable').attr('readonly', true);
    }

    if (tdCheckCount >= 1) {
      $(this).closest('.table-wrap').find('thead tr').hide();
      $(this).closest('.table-wrap').find('thead tr.th-controls').show();
    } else {
      $(this).closest('.table-wrap').find('thead tr').show();
      $(this).closest('.table-wrap').find('thead tr.th-controls').hide();
    }
  });

/* ==============================
	content
============================== */


});


$(document).ready(function() {
  $(".web-btn").click(function(){
    $(".project-popup").addClass("active")
  })
});

$(document).ready(function() {
  $(".popup-close").click(function(){
    $(".project-popup").removeClass("active")
  })
});

$(".popup-img").click(function() {
  if (num % 2 == 0) {
    $().메서드();
  }
  else {
    $().메서드();
  }
});


$(document).ready(function () {
  $(".web-btn").click(function () {
    if (num % 2 === 0) {
      $(".project-popup").addClass("active");

    } else {
      $(".project-popup").removeClass("active");
    }
  });
});
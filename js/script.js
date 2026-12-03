let num = 0;

$(".web-btn").click(function () {
    if (num % 2 === 0) {
        $(".project-popup").addClass("active");
    } else {
        $(".project-popup").removeClass("active");
    }
    num++;
});
$(".pro-btn").click(function () {
    if (num % 2 === 0) {
        $(".project-popup").addClass("active");
    } else {
        $(".project-popup").removeClass("active");
    }
    num++;
});
$(".pdf-btn").click(function () {
    if (num % 2 === 0) {
        $(".project-popup").addClass("active");
    } else {
        $(".project-popup").removeClass("active");
    }
    num++;
});



// let num = 0;

// $("버튼 선택자").click(function () {

//     if (num % 2 === 0) {
//         $("대상 선택자").addClass("active");
//     } else {
//         $("대상 선택자").removeClass("active");
//     }

//     num++;
// });
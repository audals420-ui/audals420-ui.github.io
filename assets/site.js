/* 박명민 홈페이지 공통 스크립트 */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 히어로 역할 문구 돌리기 */
  var role = document.querySelector("[data-roles]");
  if (role && !reduce) {
    var list = role.getAttribute("data-roles").split("|");
    var i = 0;
    setInterval(function () {
      i = (i + 1) % list.length;
      role.style.opacity = "0";
      setTimeout(function () { role.textContent = list[i]; role.style.opacity = "1"; }, 200);
    }, 2600);
    role.style.transition = "opacity 0.2s";
  }

  /* 자료실: 자료 코드로 이동 (/t/코드/) */
  var form = document.getElementById("lookup");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = document.getElementById("code");
      var msg = document.getElementById("lookup-msg");
      var code = input.value.trim().toLowerCase();
      if (!/^[a-z0-9-]+$/.test(code)) {
        msg.textContent = "자료 코드는 영문 소문자, 숫자, 하이픈(-)으로만 이루어져 있습니다.";
        input.focus();
        return;
      }
      location.href = "../t/" + code + "/";
    });
  }
})();

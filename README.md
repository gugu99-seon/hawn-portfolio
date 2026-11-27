# 박선환 프로필

Figma의 `프로필_all` 프레임을 HTML, CSS, jQuery, GSAP으로 구현한 정적 페이지입니다.

## 실행

`index.html`을 브라우저에서 열면 됩니다. 로컬 서버로 확인하려면 프로젝트 폴더에서 다음 명령을 실행합니다.

```powershell
python -m http.server 4173
```

브라우저에서 <http://localhost:4173>을 엽니다. 빌드나 npm 설치가 필요하지 않으며 이미지, 서체, 라이브러리는 로컬 파일로 포함되어 있습니다.

## 구성

- `index.html`: 물결 이미지, 소개, 학력·경력, 사진, 기술 목록, 연락처
- `css/style.css`: Figma 원본 1440px 그리드 및 태블릿·모바일 레이아웃
- `js/main.js`: 접속 시 물결 확대 효과(2.2초), 스크롤 패럴랙스, 콘텐츠 순차 등장(0.85초 / 간격 0.14초)
- `image/`: Figma에서 받은 원본 이미지. `backimg2.png`는 예비 이미지이며 현재 프레임에는 표시되지 않습니다.
- `fonts/`: Pretendard Variable 1.3.9
- `js/vendor/`: jQuery 3.7.1, GSAP 3.13.0, ScrollTrigger 3.13.0

연락처와 학력·경력의 `OOO`는 Figma 원문의 임시 정보를 유지했습니다. 이메일은 실제 주소로 교체한 뒤 링크를 연결하면 됩니다. 전화번호는 원본과 같이 비워 두었습니다.

OS에서 동작 줄이기를 설정하면 애니메이션을 생략합니다. JavaScript가 꺼져 있거나 라이브러리가 로드되지 않아도 콘텐츠가 표시됩니다.

참고 문서: [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/), [GSAP matchMedia](https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/), [jQuery ready](https://api.jquery.com/ready/).

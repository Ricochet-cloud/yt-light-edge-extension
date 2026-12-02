# Edge 부가 기능 스토어 등록 자료

## 업로드할 패키지
`dist/yt-light-2.1.0.zip` (manifest.json이 zip 최상위에 있음)

## 이미지
| 항목 | 파일 | 필수 |
|---|---|---|
| 확장 로고 (300×300) | `store/logo-300x300.png` | 필수 |
| 작은 홍보 타일 (440×280) | `store/small-tile-440x280.png` | 선택 |
| 스크린샷 (1280×800) | `store/screenshot-1.png`, `store/screenshot-2.png` | 선택 |

## Properties
- **Category:** Productivity (생산성)
- **Privacy policy requirements:** 개인정보 수집 안 함 (No)
- **Privacy policy URL:** `https://github.com/Ricochet-cloud/<저장소이름>/blob/main/PRIVACY.md` (필수는 아니지만 넣는 걸 추천)
- **Website URL:** GitHub 저장소 주소
- **Support contact:** GitHub Issues 주소 또는 이메일

## Description (한국어, 250자 이상 — 그대로 붙여넣기)

```
유튜브가 느리고 무겁게 느껴질 때, 필요한 기능만 골라 켜서 가볍게 쓸 수 있는 확장 프로그램입니다.

📻 라디오 모드
음악만 들을 때 영상을 숨기고 썸네일·제목·채널명만 보여주는 라디오 화면으로 바꿉니다. 영상 화질은 144p로 자동으로 낮춰서 영상 디코딩 부담을 크게 줄이고, 오디오 음질은 그대로 유지됩니다. 라디오 모드를 끄면 원래 화질로 돌아옵니다. 설정창 버튼, 재생바의 라디오 버튼, 단축키 Alt+R로 켜고 끌 수 있으며, 다음 영상으로 넘어가도 계속 유지됩니다.

⚡ 성능 옵션
• H.264 강제: VP9·AV1 대신 대부분의 기기에서 하드웨어 디코딩이 되는 H.264로 재생해 CPU 사용량과 발열을 줄입니다. (H.264는 최대 1080p까지 제공됩니다)
• 앰비언트 모드 끄기: 영상 뒤에 빛이 번지는 효과를 없앱니다.
• 미리보기 자동재생 끄기: 홈·검색 화면에서 썸네일에 마우스를 올려도 영상이 재생되지 않습니다.
• 실시간 채팅 숨기기: 라이브 방송의 채팅창을 아예 제거합니다.

🧹 화면 정리
• 댓글 숨기기
• 추천 영상 숨기기
• 쇼츠 숨기기

모든 옵션은 툴바 아이콘을 눌러 나오는 설정창에서 켜고 끌 수 있습니다.

🔒 개인정보
어떠한 데이터도 수집하거나 외부로 전송하지 않습니다. 설정값만 브라우저에 저장됩니다.

이 확장 프로그램은 YouTube 또는 Google과 관련이 없으며 승인·후원을 받지 않았습니다.
```

## Search terms (최대 7개)
```
유튜브 라디오
유튜브 최적화
H.264
유튜브 가볍게
쇼츠 숨기기
댓글 숨기기
YouTube audio only
```

## Notes for certification (영어로 적는 게 무난)
```
No account or login is required. Open any video on https://www.youtube.com/watch?v=...
- Click the toolbar icon to open the settings popup. Toggle options; hide options apply instantly, the H.264 option applies after reloading the YouTube tab.
- Radio mode: click "라디오 모드 켜기" in the popup, the radio button in the player controls, or press Alt+R. The video is hidden, quality is set to 144p, and a now-playing card is shown. Turning it off restores the previous quality.
The extension collects no data and makes no network requests of its own.
```

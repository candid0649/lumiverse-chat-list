# Lumiverse 채팅 목록 (확장/Spindle)

루미버스에서 여러 채팅방을 오갈 때 편하게 쓰려고 만든 비공식 확장 프로그램입니다.

## 기능
- 캐릭터와 채팅방 이름으로 검색, 최근 대화순 정렬
- 캐릭터 아바타 및 마지막 메시지 미리보기, 현재 채팅 강조
- PC에서 채팅방 우클릭으로 최대 5개 상단 고정, 이름 변경, 개별 삭제
- 상단 삭제 버튼으로 여러 채팅방 선택 및 확인 후 삭제
- 목록 60개씩 표시, 더 보기 및 새로고침
- 홈에서 숨긴 채팅방은 제외

## 설치
1. Lumiverse에서 확장 프로그램(Spindle) 설정을 엽니다.
2. GitHub URL `https://github.com/candid0649/lumiverse-chat-list` 를 입력해 설치합니다. 저장소가 공개된 후 일반 사용자가 설치할 수 있습니다.
3. 활성화한 뒤 필요한 채팅 권한(chats)을 허용합니다.
4. 사이드 드로어의 '채팅 목록' 탭을 엽니다.

## 주의
- 삭제는 실제 채팅 및 메시지의 영구 삭제입니다. 대상을 다시 확인하고 중요한 채팅은 미리 백업하세요. 삭제 확인 창은 취소할 수 있지만 완료된 삭제를 복구하는 기능은 없습니다.
- 모델 호출, API 키, 백엔드 모듈, 외부 라이브러리를 요구하지 않습니다. 고정한 채팅방 ID만 스핀들 설정으로 저장하고, 채팅 데이터는 Lumiverse 자체 API를 사용합니다.
- 개인 사용 환경에서 만든 확장이므로 모든 Lumiverse 버전·테마·모바일 환경을 보장하지 않습니다. PC 우클릭 메뉴는 모바일에서 사용하기 어려울 수 있습니다.
- 기존 로컬 설치와 식별자(rp_chat_list)가 같습니다. 기존 설치가 있다면 중복 설치하지 마세요.

제작: Candid · v1.1.4

---

# Lumiverse Chat List

An unofficial Lumiverse extension (Spindle) for switching between and organizing chat sessions more easily.

## Features

- Search by character or chat name and sort by most recent activity.
- See character avatars and last-message previews; highlight the active chat.
- On desktop, right-click a chat to pin it (up to five), rename it, or delete it.
- Select and delete multiple chats together after confirmation.
- Browse 60 chats at a time, with load-more and refresh controls.
- Excludes chats hidden from the home screen.

## Installation

1. Open the Extensions (Spindles) settings in Lumiverse.
2. Install from the GitHub URL: `https://github.com/candid0649/lumiverse-chat-list` (available to other users once the repository is public).
3. Enable the extension and grant the requested `chats` permission.
4. Open the Chat List tab in the side drawer.

## Notes

- **Deletion is permanent:** it removes the actual chat and its messages. Double-check your selection and back up important chats first. The confirmation dialog can be canceled, but a completed deletion cannot be undone through this extension.
- No model calls, API keys, backend module, or external libraries are required. Only pinned chat IDs are stored in extension settings; chat data is accessed through Lumiverse's own API.
- Built for my personal setup. Compatibility with every Lumiverse version, theme, and mobile environment is not guaranteed. Desktop right-click actions may be difficult to access on mobile.
- If you already have an installation with the extension ID `rp_chat_list`, do not install a duplicate.

Created by Candid · v1.1.4

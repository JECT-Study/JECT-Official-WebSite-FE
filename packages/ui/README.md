# @ject/ui

JDS 컴포넌트를 사용해 두 앱에서 공통으로 사용하는 UI 동작을 구현하는 패키지입니다. 새로운 프리미티브는 만들지 않으며, JDS에 없는 프리미티브는 [docs/radix-usage.md](../../docs/radix-usage.md)를 따릅니다.

기능별 경로에서 필요한 모듈을 가져옵니다.

## 다이얼로그

`@ject/ui/dialog`는 JDS `AlertDialog`를 하나만 렌더링하고, 함수 호출로 어디서든 열 수 있도록 합니다.

앱의 루트에 `GlobalDialog`를 한 번 렌더링합니다. 기본 너비는 500px이며 `width`로 변경할 수 있습니다.

```tsx
import { GlobalDialog } from "@ject/ui/dialog";

<GlobalDialog />;
```

`showDialog`는 다이얼로그가 닫힐 때 누른 버튼에 따라 `"primary"` 또는 `"secondary"`로 resolve되는 Promise를 반환합니다. 버튼을 누르지 않고 닫으면 `null`로 resolve됩니다.

```ts
import { showDialog } from "@ject/ui/dialog";

if ((await showDialog(DIALOG_CONTENT.leaveApplication)) === "primary") {
  // ...
}
```

다이얼로그 문구는 각 앱의 `src/constants/dialog`에서 `DialogContent` 타입으로 정의한 `DIALOG_CONTENT`를 사용합니다. 되돌릴 수 없는 작업에는 `destructive`를 지정해 primary 버튼을 destructive 스타일로 표시합니다.

### 버튼 핸들러

`onPrimaryClick` 또는 `onSecondaryClick`이 Promise를 반환하면 작업이 끝날 때까지 누른 버튼에 로딩 상태를 표시하고 다른 버튼은 비활성화합니다. 이때 Esc 키와 바깥 영역 클릭으로는 다이얼로그를 닫을 수 없습니다. 작업이 성공하면 누른 버튼의 값으로, 실패하면 `null`로 resolve하며 다이얼로그를 닫습니다. 실패 안내는 핸들러에서 처리합니다.

```ts
void showDialog(DIALOG_CONTENT.deleteApply, {
  onPrimaryClick: () => deleteApply(applyId),
  fallbackFocusRef: listRef,
});
```

### 닫힘과 포커스

- 기본적으로 바깥을 클릭해도 닫히지 않습니다. 필요하면 `closeOnInteractOutside`를 지정합니다. 버튼 핸들러의 작업이 진행 중일 때는 지정해도 닫히지 않습니다.
- 다이얼로그가 열린 상태에서 `showDialog`를 다시 호출하면, 기존 다이얼로그의 닫힘 애니메이션이 끝난 뒤 새 다이얼로그를 엽니다.
- 다이얼로그가 닫히면 다이얼로그를 열 때 포커스가 있던 요소로 포커스를 돌려줍니다. 해당 요소가 사라졌거나 비활성화되었다면 `fallbackFocusRef`가 가리키는 요소로 포커스를 옮깁니다.
- 다이얼로그는 라우터 바깥에 렌더링되므로 경로가 바뀌어도 자동으로 닫히지 않습니다. 각 앱에서 경로가 바뀔 때 `dismissDialog`를 호출해야 합니다.

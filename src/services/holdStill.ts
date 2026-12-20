/** 文字を 入れる・はりつける ところでは、長押しのメニューや 選択を つかえるようにしておく */
function isTextInput(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest('input, textarea') !== null;
}

/**
 * 指が ふれたり ずれたりしても、画面が 動かない・文字が 選ばれない ようにする。
 * CSS（base.css の user-select / touch-action）だけでは iPad の Safari で 止まらないものを ここで止める。
 */
export function holdStill(): void {
  // 2本指の 拡大。Safari は viewport の user-scalable=no を 見ない
  const stop = (e: Event) => e.preventDefault();
  document.addEventListener('gesturestart', stop, { passive: false });
  document.addEventListener('gesturechange', stop, { passive: false });
  // 絵や ボタンを つまんで 動かす
  document.addEventListener('dragstart', stop);
  // 長押しの メニューと 文字の選択
  for (const type of ['contextmenu', 'selectstart']) {
    document.addEventListener(type, (e) => {
      if (!isTextInput(e.target)) e.preventDefault();
    });
  }
  // 画面のキーボードが とじたあと、ずれた画面を もとの位置に もどす
  document.addEventListener('focusout', (e) => {
    if (isTextInput(e.target)) window.setTimeout(() => window.scrollTo(0, 0), 50);
  });
}

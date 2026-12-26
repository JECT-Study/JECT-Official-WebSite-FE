/** 서버의 글자 수 검증과 동일하게 HTML 태그는 제외하고 `<br>`은 한 글자로 취급한다. */
export function getMailBodyLength(html: string) {
  const template = document.createElement("template");
  template.innerHTML = html;
  const textLength = template.content.textContent?.length ?? 0;

  return textLength + template.content.querySelectorAll("br").length;
}

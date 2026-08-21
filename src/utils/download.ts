export function downloadFile(
  content: string | Blob,
  filename: string,
  contentType: string = "text/plain;charset=utf-8"
) {
  const blob =
    content instanceof Blob ? content : new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

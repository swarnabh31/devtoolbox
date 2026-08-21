export function encodeBase64(input: string): string {
  try {
    return btoa(
      encodeURIComponent(input).replace(/%([0-9A-F]{2})/g, (_, p1) =>
        String.fromCharCode(parseInt(p1, 16))
      )
    );
  } catch (e) {
    return "Error: Encoding failed";
  }
}

export function decodeBase64(input: string): string {
  try {
    return decodeURIComponent(
      Array.prototype.map
        .call(atob(input.trim()), (c: string) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
  } catch (e) {
    return "Error: Invalid Base64 string";
  }
}

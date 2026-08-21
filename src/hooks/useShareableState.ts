import { useCallback, useState } from "react";
import pako from "pako";

/**
 * Encodes object state into a compressed URL query parameter ?state=...
 * and decodes it on load.
 */
export function useShareableState<T extends Record<string, any>>(
  defaultState: T
): [T, (newState: T) => void, () => string] {
  const [state, setState] = useState<T>(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const encoded = urlParams.get("state");
      if (encoded) {
        const binaryString = atob(decodeURIComponent(encoded));
        const bytes = Uint8Array.from(binaryString, (c) => c.charCodeAt(0));
        const decompressedBytes = pako.inflate(bytes);
        const decompressed = new TextDecoder().decode(decompressedBytes);
        return { ...defaultState, ...JSON.parse(decompressed) };
      }
    } catch (e) {
      console.warn("Failed to decode shareable URL state", e);
    }
    return defaultState;
  });

  const getShareableUrl = useCallback(() => {
    try {
      const json = JSON.stringify(state);
      const compressed = pako.deflate(json);
      let binary = "";
      for (let i = 0; i < compressed.byteLength; i++) {
        binary += String.fromCharCode(compressed[i]);
      }
      const encoded = encodeURIComponent(btoa(binary));
      const url = new URL(window.location.href);
      url.searchParams.set("state", encoded);
      return url.toString();
    } catch (e) {
      console.error("Failed to generate shareable URL", e);
      return window.location.href;
    }
  }, [state]);

  return [state, setState, getShareableUrl];
}

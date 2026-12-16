// Load Google Identity Services only on enabled account screens. Keep both
// the verifier and the returned credential in memory for this exchange.
export const googleClientId = ""; // Google sign-in is deferred for this release.
let loading;

function loadGoogle() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id);
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.referrerPolicy = "strict-origin-when-cross-origin";
      const timer = setTimeout(fail, 12000);
      function fail() {
        clearTimeout(timer);
        script.remove();
        loading = undefined;
        reject(new Error("Google sign-in unavailable"));
      }
      script.onerror = fail;
      script.onload = () => {
        clearTimeout(timer);
        if (!window.google?.accounts?.id) return fail();
        resolve(window.google.accounts.id);
      };
      document.head.appendChild(script);
    });
  }
  return loading;
}

function encode(bytes) {
  return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export async function renderGoogleButton(node, onCredential, signal) {
  const verifier = encode(crypto.getRandomValues(new Uint8Array(32)));
  const nonce = encode(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));
  const google = await loadGoogle();
  if (signal.aborted) return;
  google.initialize({
    client_id: googleClientId, nonce, auto_select: false, ux_mode: "popup",
    callback: ({ credential }) => {
      if (!signal.aborted) onCredential({ credential, verifier });
    },
  });
  google.renderButton(node, { type: "standard", size: "large", theme: "outline",
    shape: "rectangular", text: "continue_with", width: Math.min(400, node.clientWidth) });
}

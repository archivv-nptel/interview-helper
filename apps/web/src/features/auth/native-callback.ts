/** Explicit Android package intent bypasses disabled App Links, retaining the registered HTTPS OAuth response. */
export function androidCallbackIntent(search: string, origin: string): string {
	const callback = new URL("/auth/native-callback", origin);
	callback.search = search;
	return `intent://${callback.host}${callback.pathname}${callback.search}#Intent;scheme=https;package=io.github.archivvnptel.interviewhelper;end`;
}

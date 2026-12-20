import { useCallback, useState } from "react";

export const R19_F56_ENDPOINT = "/api/v2/prod/f56-proof-of-work-sync";

interface RecordItem {
	id: string;
	version: number;
	auditChecksum: string;
}

export function R19F56Studio() {
	const [summary, setSummary] = useState("GitHub, ORCID & Behance Live Proof-of-Work Sync — production execution");
	const [items, setItems] = useState<RecordItem[]>([]);
	const [status, setStatus] = useState<"idle" | "loading" | "success" | "empty" | "error">("idle");

	const handleLoad = useCallback(async () => {
		setStatus("loading");
		try {
			const res = await fetch(R19_F56_ENDPOINT, { credentials: "include" });
			if (!res.ok) {
				setStatus("error");
				return;
			}
			const data = (await res.json()) as { items?: RecordItem[] };
			const list = data.items ?? [];
			setItems(list);
			setStatus(list.length === 0 ? "empty" : "success");
		} catch {
			setStatus("error");
		}
	}, []);

	const handleCreate = useCallback(async () => {
		setStatus("loading");
		try {
			const res = await fetch(R19_F56_ENDPOINT, {
				method: "POST",
				credentials: "include",
				headers: { "Content-Type": "application/json", "Idempotency-Key": `ui_f56_${Date.now()}` },
				body: JSON.stringify({ subjectId: "subj-f56", summary }),
			});
			if (!res.ok) {
				setStatus("error");
				return;
			}
			const data = (await res.json()) as { item?: RecordItem };
			const item = data.item;
			if (item) setItems((prev) => [item, ...prev]);
			setStatus("success");
		} catch {
			setStatus("error");
		}
	}, [summary]);

	return (
		<section className="flex flex-col gap-3 p-4">
			<h2 className="text-lg font-semibold">R19-F56: GitHub, ORCID & Behance Live Proof-of-Work Sync</h2>
			<div className="text-xs">Status: {status}</div>
			<input className="rounded border p-2 text-sm" value={summary} onChange={(e) => setSummary(e.target.value)} />
			<div className="flex gap-2">
				<button type="button" onClick={handleLoad} className="rounded border px-3 py-1 text-sm">
					Load
				</button>
				<button type="button" onClick={handleCreate} className="rounded border px-3 py-1 text-sm">
					Create
				</button>
			</div>
			<ul>
				{items.map((item) => (
					<li key={item.id}>
						{item.id} (v{item.version})
					</li>
				))}
			</ul>
		</section>
	);
}

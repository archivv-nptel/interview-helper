#!/usr/bin/env node
import fs from "node:fs";
import process from "node:process";

const REQUIRED_PR_SECTIONS = [
	"## Summary",
	"## Acceptance Evidence",
	"## Negative-Case / Before-Fix Proof",
	"## Exact Commands & Results",
	"## Checklist",
];

const MASTER_TRACKER_AUTOCLOSE = /\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s+#(?:1|2)\b/i;

export function validatePrBody(body) {
	const errors = [];
	if (!body || !body.trim()) {
		return ["PR body is empty"];
	}
	for (const sec of REQUIRED_PR_SECTIONS) {
		if (!body.includes(sec)) {
			errors.push(`Missing required PR section: ${sec}`);
		}
	}
	if (MASTER_TRACKER_AUTOCLOSE.test(body)) {
		errors.push(
			"Forbidden auto-close keyword (Closes/Fixes/Resolves) referencing master tracker #1 or #2; use Part of #<N>",
		);
	}
	if (/^-\s*\[\s\]/m.test(body)) {
		errors.push("Unchecked checklist item found in PR body");
	}
	const negIdx = body.indexOf("## Negative-Case / Before-Fix Proof");
	if (negIdx !== -1) {
		const nextSec = body.indexOf("## ", negIdx + 10);
		const negSection = body.slice(negIdx, nextSec === -1 ? body.length : nextSec).trim();
		if (negSection.split("\n").filter((l) => l.trim() && !l.startsWith("##")).length === 0) {
			errors.push("Negative-Case / Before-Fix Proof section is empty");
		}
	}
	return errors;
}

export function validateDiff(diffText) {
	const errors = [];
	if (!diffText) return errors;
	const lines = diffText.split("\n");
	let currentFile = "";
	for (const line of lines) {
		if (line.startsWith("+++ b/")) {
			currentFile = line.slice(6).trim();
			continue;
		}
		if (!line.startsWith("+") || line.startsWith("+++")) continue;
		const added = line.slice(1);
		const isSelf = currentFile.endsWith("verify-pr-evidence.mjs") || currentFile.endsWith("verify-pr-evidence.test.ts");
		if (isSelf) continue;

		if (/\b(?:it|test|describe)\.(?:skip|only)\s*\(/.test(added)) {
			errors.push(`Forbidden skipped/focused test in ${currentFile}: ${added.trim()}`);
		}
		if (currentFile.startsWith(".github/workflows/") && /continue-on-error\s*:\s*true/.test(added)) {
			errors.push(`Forbidden continue-on-error: true in workflow ${currentFile}`);
		}
		if (/\b(?:TODO|FIXME)\b/.test(added) && !currentFile.endsWith(".md")) {
			errors.push(`Unresolved TODO/FIXME in ${currentFile}: ${added.trim()}`);
		}
		if (
			currentFile.startsWith("apps/server/src/http/") &&
			!currentFile.endsWith(".test.ts") &&
			!currentFile.endsWith("prod-auth-guard.ts") &&
			/headers\.get\(\s*["']x-(?:actor-roles|actor-permissions|actor-id)["']\s*\)/i.test(added)
		) {
			errors.push(`Spoofable raw identity/role header trusted in ${currentFile}: ${added.trim()}`);
		}
		if (/(?:fnv1a|2166136261|16777619|createHash\(\s*["']md5["']\s*\))/i.test(added) && !currentFile.endsWith(".md")) {
			errors.push(`Forbidden non-cryptographic/MD5 hash in ${currentFile}: ${added.trim()}`);
		}
	}
	return errors;
}

export function validateTestReport(report) {
	const errors = [];
	if (!report || typeof report !== "object") {
		return ["Test report must be a valid JSON object"];
	}
	const numTotal = typeof report.numTotalTests === "number" ? report.numTotalTests : 0;
	const numFailed = typeof report.numFailedTests === "number" ? report.numFailedTests : 0;
	const numPending = typeof report.numPendingTests === "number" ? report.numPendingTests : 0;
	const numTodo = typeof report.numTodoTests === "number" ? report.numTodoTests : 0;
	if (numTotal <= 0) errors.push("Test report has 0 total tests");
	if (numFailed > 0) errors.push(`Test report has ${numFailed} failing tests`);
	if (numPending > 0 || numTodo > 0) errors.push(`Test report has ${numPending + numTodo} skipped/todo tests`);
	if (report.success !== true) errors.push("Test report success flag is not true");
	return errors;
}

function parseArgs(argv) {
	const out = {};
	for (let i = 0; i < argv.length; i += 1) {
		const arg = argv[i];
		if (arg === "--pr-body" || arg === "--diff" || arg === "--test-report") {
			out[arg] = argv[i + 1];
			i += 1;
		}
	}
	return out;
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/^\//, ""));
if (isMain || process.argv[1]?.endsWith("verify-pr-evidence.mjs")) {
	const args = parseArgs(process.argv.slice(2));
	const allErrors = [];
	let checked = 0;

	if (args["--pr-body"]) {
		checked += 1;
		allErrors.push(...validatePrBody(fs.readFileSync(args["--pr-body"], "utf8")));
	}
	if (args["--diff"]) {
		checked += 1;
		allErrors.push(...validateDiff(fs.readFileSync(args["--diff"], "utf8")));
	}
	if (args["--test-report"]) {
		checked += 1;
		const parsed = JSON.parse(fs.readFileSync(args["--test-report"], "utf8"));
		allErrors.push(...validateTestReport(parsed));
	}

	if (checked === 0) {
		console.error("FAIL: provide at least one of --pr-body, --diff, or --test-report");
		process.exit(1);
	}
	if (allErrors.length > 0) {
		console.error("PR EVIDENCE GATE FAILED:");
		for (const err of allErrors) console.error(` - ${err}`);
		process.exit(1);
	}
	console.log("PR EVIDENCE GATE PASSED");
}

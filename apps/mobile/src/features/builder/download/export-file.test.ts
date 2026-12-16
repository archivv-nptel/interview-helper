jest.mock("@reactive-resume/utils/file", () => ({ sanitizeFileName: (value: string) => value }));
jest.mock("uuid", () => ({ validate: () => false, v5: () => "test", v7: () => "test" }));
jest.mock("@/render/page-renderer", () => ({ pageRenderer: { render: jest.fn() } }));
jest.mock("expo-file-system", () => ({
	Directory: Object.assign(
		jest.fn(() => ({ create: jest.fn(), delete: jest.fn() })),
		{ pickDirectoryAsync: jest.fn() },
	),
	File: jest.fn(),
	Paths: { cache: "file:///cache" },
}));
jest.mock("@/api/client", () => ({ rest: jest.fn() }));
jest.mock("@/auth/session", () => ({ getAccountScope: () => "test-scope" }));
jest.mock("expo-sharing", () => ({ shareAsync: jest.fn() }));
import { Directory, File } from "expo-file-system";
import { defaultResumeData } from "@reactive-resume/schema/resume/default";
import { deliverExports, prepareExport } from "./export-file";
import { rest } from "@/api/client";

test.each(["pdfa", "pdfua"] as const)("writes %s as PDF bytes through the signed-in server", async (format) => {
	const write = jest.fn();
	jest.mocked(File).mockImplementationOnce(() => ({ write }) as unknown as File);
	const bytes = new Uint8Array([37, 80, 68, 70]);
	jest.mocked(rest).mockResolvedValueOnce({
		ok: true,
		headers: { get: () => "application/pdf" },
		arrayBuffer: async () => bytes.buffer,
	} as unknown as Response);
	const resume = { data: defaultResumeData } as Parameters<typeof prepareExport>[0];
	await prepareExport(resume, "resume", format, "Example");
	expect(rest).toHaveBeenLastCalledWith(
		"/documents/standard-pdf",
		expect.objectContaining({ body: expect.stringContaining(`"format":"${format}"`) }),
		"test-scope",
	);
	expect(File).toHaveBeenLastCalledWith(expect.anything(), "Example.pdf");
	expect(write).toHaveBeenCalledWith(bytes);
});

test("two-file export picks one folder and writes both files", async () => {
	const createFile = jest.fn((name: string) => ({ uri: `file:///selected/${name}` }));
	jest.mocked(Directory.pickDirectoryAsync).mockResolvedValue({ createFile } as unknown as Directory);
	const resume = { name: "Resume.pdf", type: "application/pdf", copy: jest.fn() } as unknown as File;
	const letter = { name: "Letter.pdf", type: "application/pdf", copy: jest.fn() } as unknown as File;
	await deliverExports([resume, letter], true);
	expect(Directory.pickDirectoryAsync).toHaveBeenCalledTimes(1);
	expect(resume.copy).toHaveBeenCalledWith({ uri: "file:///selected/Resume.pdf" });
	expect(letter.copy).toHaveBeenCalledWith({ uri: "file:///selected/Letter.pdf" });
});
test("a cancelled folder picker never claims or writes a saved file", async () => {
	jest.mocked(Directory.pickDirectoryAsync).mockRejectedValue(new Error("cancelled"));
	const copy = jest.fn();
	await expect(
		deliverExports([{ name: "Resume.pdf", type: "application/pdf", copy } as unknown as File], true),
	).rejects.toThrow("cancelled");
	expect(copy).not.toHaveBeenCalled();
});

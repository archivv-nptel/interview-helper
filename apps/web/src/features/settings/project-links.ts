import type { IconName } from "@reactive-resume/ui/components/icon";
import { t } from "@lingui/core/macro";

/** The project's own pages, under Settings on desktop and as rows on the phone's Settings root. */
export const getProjectLinks = (): { href: string; label: string; icon: IconName }[] => [
	{ href: "https://github.com/archivv-nptel/interview-helper/tree/main/docs", label: t`Docs`, icon: "book-open" },
	{ href: "https://github.com/archivv-nptel/interview-helper", label: t`Source`, icon: "code" },
	{ href: "https://github.com/archivv-nptel/interview-helper/issues", label: t`Report a bug`, icon: "bug" },
	{ href: "https://opencollective.com/reactive-resume/donate", label: t`Donate`, icon: "hand-heart" },
];

import type { ExpoConfig } from "expo/config";

// An optional HTTPS deployment handles production Universal Links and App Links.
const appUrl = process.env.EXPO_PUBLIC_APP_URL;
const host = appUrl?.startsWith("https://") ? new URL(appUrl).host : undefined;
const microphonePermission = "Interview Helper records your answers when you practise for an interview.";

type Variant = "development" | "storyboard" | "production";
const variant = (process.env.APP_VARIANT ?? "development") as Variant;
const suffix = variant === "production" ? "" : variant === "storyboard" ? ".storyboard" : ".dev";
const id = `io.github.archivvnptel.interviewhelper${suffix}`;

const config: ExpoConfig = {
	name:
		variant === "production"
			? "Interview Helper"
			: variant === "storyboard"
				? "Interview Helper Storyboard"
				: "Interview Helper Dev",
	slug: "interview-helper",
	platforms: ["ios", "android"],
	scheme: id,
	owner: "archivv-nptel",
	version: "1.0.2",
	icon: "./assets/icon.png",
	orientation: "default",
	userInterfaceStyle: "automatic",
	ios: {
		buildNumber: process.env.MOBILE_BUILD_NUMBER ?? "1",
		icon: { light: "./assets/icon.png", dark: "./assets/icon-dark.png" },
		bundleIdentifier: id,
		...(process.env.APPLE_TEAM_ID ? { appleTeamId: process.env.APPLE_TEAM_ID } : {}),
		deploymentTarget: "17.4",
		supportsTablet: true,
		infoPlist: {
			CADisableMinimumFrameDurationOnPhone: true,
			// Development and storyboard builds may reach services on localhost.
			...(variant !== "production" ? { NSAppTransportSecurity: { NSAllowsLocalNetworking: true } } : {}),
		},
		config: { usesNonExemptEncryption: false },
		associatedDomains: variant === "production" && host ? [`applinks:${host}`, `webcredentials:${host}`] : [],
	},
	android: {
		versionCode: Number(process.env.MOBILE_BUILD_NUMBER ?? "1"),
		package: id,
		predictiveBackGestureEnabled: false,
		adaptiveIcon: {
			foregroundImage: "./assets/adaptive-foreground.png",
			backgroundImage: "./assets/adaptive-background.png",
			monochromeImage: "./assets/adaptive-monochrome.png",
			backgroundColor: "#337344",
		},
		blockedPermissions: [
			"android.permission.SYSTEM_ALERT_WINDOW",
			"android.permission.READ_EXTERNAL_STORAGE",
			"android.permission.READ_MEDIA_IMAGES",
			"android.permission.READ_MEDIA_VIDEO",
			"android.permission.READ_MEDIA_AUDIO",
			"android.permission.FOREGROUND_SERVICE",
			"android.permission.WAKE_LOCK",
			"com.google.android.c2dm.permission.RECEIVE",
		],
		intentFilters:
			variant === "production" && host
				? [
						{
							action: "VIEW",
							autoVerify: true,
							category: ["BROWSABLE", "DEFAULT"],
							data: [
								{ scheme: "https", host, path: "/auth/native-callback" },
								{ scheme: "https", host, pathPrefix: "/builder/" },
							],
						},
					]
				: [],
	},
	plugins: [
		"expo-router",
		"expo-dev-client",
		"expo-font",
		"expo-asset",
		"expo-image",
		"expo-sqlite",
		["expo-secure-store", { faceIDPermission: false }],
		"expo-web-browser",
		"expo-localization",
		"expo-document-picker",
		"expo-file-system",
		[
			"expo-sharing",
			{
				ios: { enabled: true, activationRule: { supportsText: true, supportsWebUrlWithMaxCount: 1 } },
				android: { enabled: true, singleShareMimeTypes: ["text/plain"], multipleShareMimeTypes: [] },
			},
		],
		"expo-system-ui",
		"expo-status-bar",
		[
			"expo-splash-screen",
			{
				image: "./assets/splash-icon.png",
				imageWidth: 160,
				backgroundColor: "#F8F7F3",
				dark: { image: "./assets/splash-icon-dark.png", backgroundColor: "#100F0C" },
			},
		],
		[
			"expo-image-picker",
			{
				photosPermission: "Interview Helper uses your photos to set the picture on your resume.",
				cameraPermission: "Interview Helper uses your camera to take a profile photo.",
				microphonePermission,
			},
		],
		[
			"expo-audio",
			{
				microphonePermission,
				recordAudioAndroid: true,
				enableBackgroundPlayback: false,
				enableBackgroundRecording: false,
			},
		],
		["expo-notifications", { enableRemoteNotifications: false, enableBackgroundRemoteNotifications: false }],
		"@react-native-community/datetimepicker",
		"expo-background-task",
		"expo-quick-actions",
		"./plugins/android-new-intent",
		[
			"expo-build-properties",
			{
				android: {
					usesCleartextTraffic: variant !== "production",
					// R8 strips the no-argument constructors Room finds by reflection, so WorkManager (expo-background-task)
					// crashed every release build at startup.
					extraProguardRules: "-keep class * extends androidx.room.RoomDatabase { <init>(); }",
				},
			},
		],
	],
	extra: { variant },
};

export default config;

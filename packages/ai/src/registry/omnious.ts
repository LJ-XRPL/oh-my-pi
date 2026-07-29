import { createApiKeyLogin } from "./api-key-login";
import type { ProviderDefinition } from "./types";

export const loginOmnious = createApiKeyLogin({
	providerLabel: "Omnious",
	authUrl: "https://www.omnious.xyz/integrations?side=customer",
	instructions: "Create a wallet-approved credit key from the Omnious integrations page",
	promptMessage: "Paste your Omnious credit key",
	placeholder: "vk_...",
	// The model catalog is public and a validation completion would spend from
	// the key, so storing a non-empty key is safer than making a paid probe.
	validation: null,
});

export const omniousProvider = {
	id: "omnious",
	name: "Omnious",
	login: (cb: Parameters<typeof loginOmnious>[0]) => loginOmnious(cb),
} as const satisfies ProviderDefinition;

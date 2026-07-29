import { describe, expect, test } from "bun:test";
import { CATALOG_PROVIDERS } from "@oh-my-pi/pi-catalog/provider-models/descriptors";
import { OMNIOUS_STATIC_MODELS, omniousModelManagerOptions } from "@oh-my-pi/pi-catalog/provider-models/openai-compat";
import type { FetchImpl } from "@oh-my-pi/pi-catalog/types";

describe("Omnious provider", () => {
	test("ships a usable auto route and conservative static price metadata", () => {
		expect(OMNIOUS_STATIC_MODELS.map(model => model.id)).toEqual([
			"auto",
			"glm-5.2",
			"kimi-k2.7-code",
			"kimi-k3",
			"minimax-m3",
		]);
		expect(OMNIOUS_STATIC_MODELS.find(model => model.id === "glm-5.2")?.cost).toEqual({
			input: 1.141015,
			output: 3.309797,
			cacheRead: 0,
			cacheWrite: 0,
		});
		expect(CATALOG_PROVIDERS.find(provider => provider.id === "omnious")).toMatchObject({
			defaultModel: "auto",
			envVars: ["OMNIOUS_CREDIT_KEY"],
			catalogDiscovery: { label: "Omnious", allowUnauthenticated: true },
		});
	});

	test("discovers live model IDs through the OpenAI-compatible endpoint", async () => {
		const calls: Array<{ url: string; authorization: string | null }> = [];
		const fetchMock: FetchImpl = async (input: string | URL | Request, init?: RequestInit) => {
			const headers = new Headers(init?.headers);
			calls.push({ url: String(input), authorization: headers.get("authorization") });
			return Response.json({ data: [{ id: "future-model", object: "model" }] });
		};

		const options = omniousModelManagerOptions({ apiKey: "vk_test", fetch: fetchMock });
		const models = await options.fetchDynamicModels?.();

		expect(calls).toEqual([
			{
				url: "https://api.omnious.xyz/v1/models",
				authorization: "Bearer vk_test",
			},
		]);
		expect(models?.find(model => model.id === "future-model")).toMatchObject({
			provider: "omnious",
			api: "openai-completions",
			baseUrl: "https://api.omnious.xyz/v1",
		});
	});
});

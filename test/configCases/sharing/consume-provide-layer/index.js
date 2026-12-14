import { loadClientCommon } from "./client-entry";
import { loadServer } from "./server-entry";

it("should support layers across ConsumeSharedPlugin, ProvideSharedPlugin, and ModuleFederationPlugin", async () => {
	await __webpack_init_sharing__("client");
	await __webpack_init_sharing__("server");

	const [
		clientAuto,
		clientMf,
		clientCommon,
		[serverAuto, serverMf, serverCommon],
		clientRelFactory,
		serverRelFactory
	] = await Promise.all([
		import("auto-pkg"),
		import("mf-pkg"),
		loadClientCommon(),
		loadServer(),
		__webpack_share_scopes__.client.rel["1.0.0"].get(),
		__webpack_share_scopes__.server.rel["1.0.0"].get()
	]);

	expect(clientAuto.name).toBe("auto-pkg");
	expect(clientAuto.__layerTag).toBe(undefined);
	expect(serverAuto.name).toBe("auto-pkg");
	expect(serverAuto.__layerTag).toBe("server");

	expect(clientMf.name).toBe("mf-pkg");
	expect(clientMf.__layerTag).toBe(undefined);
	expect(serverMf.name).toBe("mf-pkg");
	expect(serverMf.__layerTag).toBe("server");

	expect(clientCommon.name).toBe("common-pkg");
	expect(serverCommon.name).toBe("common-pkg");
	expect(Object.keys(__webpack_share_scopes__.client)).toContain("common-pkg");
	expect(Object.keys(__webpack_share_scopes__.server)).toContain("common-pkg");

	expect(clientRelFactory().name).toBe("direct-rel");
	expect(clientRelFactory().__layerTag).toBe(undefined);
	expect(serverRelFactory().name).toBe("direct-rel");
	expect(serverRelFactory().__layerTag).toBe("server");
});

import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "./@floating-ui/react-dom+[...].mjs";
//#region node_modules/use-webmcp-tool/useWebMCP.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
function safeStringify(value) {
	try {
		return JSON.stringify(value);
	} catch {
		return String(value);
	}
}
function toToolResponse(value) {
	if (value && typeof value === "object" && Array.isArray(value.content)) return value;
	if (value === void 0 || value === null) return { content: [] };
	if (typeof value === "string") return { content: [{
		type: "text",
		text: value
	}] };
	return { content: [{
		type: "text",
		text: JSON.stringify(value)
	}] };
}
function toErrorResponse(error) {
	return {
		content: [{
			type: "text",
			text: error instanceof Error || error && typeof error === "object" && typeof error.message === "string" ? error.message : typeof error === "string" ? error : safeStringify(error)
		}],
		isError: true
	};
}
function useWebMCP({ name, description, inputSchema, annotations, execute, enabled = true, formatOutput, onError }) {
	const [state, setState] = import_react.useState({
		supported: false,
		registered: false,
		error: null
	});
	const executeRef = import_react.useRef(execute);
	const formatOutputRef = import_react.useRef(formatOutput);
	const onErrorRef = import_react.useRef(onError);
	import_react.useEffect(() => {
		executeRef.current = execute;
		formatOutputRef.current = formatOutput;
		onErrorRef.current = onError;
	});
	const schemaKey = inputSchema ? JSON.stringify(inputSchema) : "";
	const annotationsKey = annotations ? JSON.stringify(annotations) : "";
	const [detectTick, redetect] = import_react.useReducer((n) => n + 1, 0);
	import_react.useEffect(() => {
		if (!(typeof document !== "undefined" && Boolean(document.modelContext))) {
			setState({
				supported: false,
				registered: false,
				error: null
			});
			if (typeof document === "undefined") return;
			let attempts = 0;
			const timer = setInterval(() => {
				if (document.modelContext) {
					clearInterval(timer);
					redetect();
				} else if (++attempts >= 20) clearInterval(timer);
			}, 500);
			return () => clearInterval(timer);
		}
		if (!enabled) {
			setState({
				supported: true,
				registered: false,
				error: null
			});
			return;
		}
		const controller = new AbortController();
		try {
			document.modelContext.registerTool({
				name,
				description,
				inputSchema,
				annotations,
				async execute(args, options) {
					try {
						const result = await executeRef.current(args, options);
						const format = formatOutputRef.current;
						const shaped = format ? format(result, args) : result;
						if (shaped instanceof Error) throw shaped;
						return toToolResponse(shaped);
					} catch (error) {
						if (onErrorRef.current) onErrorRef.current(error);
						return toErrorResponse(error);
					}
				}
			}, { signal: controller.signal });
			setState({
				supported: true,
				registered: true,
				error: null
			});
		} catch (error) {
			setState({
				supported: true,
				registered: false,
				error: error instanceof Error ? error : new Error(safeStringify(error))
			});
		}
		return () => {
			controller.abort();
		};
	}, [
		name,
		description,
		schemaKey,
		annotationsKey,
		enabled,
		detectTick
	]);
	return state;
}
//#endregion
export { useWebMCP as t };

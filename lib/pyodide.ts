// Pyodide types - defined inline to avoid type resolution issues at build time
interface PyodideInterface {
    runPython: (code: string) => unknown;
    loadPackage: (packages: string | string[]) => Promise<void>;
    loadPackagesFromImports: (code: string) => Promise<void>;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let pyodideInstance: PyodideInterface | null = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let loadingPromise: Promise<PyodideInterface> | null = null;

export interface PythonResult {
    success: boolean;
    output: string;
    error?: string;
}

/**
 * Lazily loads and returns the Pyodide instance.
 * Caches the instance so subsequent calls are fast.
 */
export async function getPyodide(): Promise<PyodideInterface> {
    if (pyodideInstance) {
        return pyodideInstance;
    }

    if (loadingPromise) {
        return loadingPromise;
    }

    loadingPromise = (async () => {
        // Dynamic import to avoid bundle issues
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const pyodideModule = await import("pyodide") as any;
        const loadPyodide = pyodideModule.loadPyodide;

        pyodideInstance = await loadPyodide({
            indexURL: "https://cdn.jsdelivr.net/pyodide/v0.29.0/full/",
        }) as PyodideInterface;

        return pyodideInstance;
    })();

    return loadingPromise;
}

/**
 * Runs Python code and returns the result.
 * Captures stdout/stderr and return value.
 */
export async function runPython(code: string): Promise<PythonResult> {
    try {
        const pyodide = await getPyodide();

        // Automatically load packages from imports
        await pyodide.loadPackagesFromImports(code);

        // Set up stdout/stderr capture
        pyodide.runPython(`
import sys
from io import StringIO

_stdout_capture = StringIO()
_stderr_capture = StringIO()
sys.stdout = _stdout_capture
sys.stderr = _stderr_capture
    `);

        let result;
        try {
            result = pyodide.runPython(code);
        } catch (pythonError) {
            // Get captured stderr
            const stderr = pyodide.runPython("_stderr_capture.getvalue()") as string;

            // Reset streams
            pyodide.runPython(`
sys.stdout = sys.__stdout__
sys.stderr = sys.__stderr__
      `);

            return {
                success: false,
                output: stderr || String(pythonError),
                error: String(pythonError),
            };
        }

        // Get captured outputs
        const stdout = pyodide.runPython("_stdout_capture.getvalue()") as string;

        // Reset streams
        pyodide.runPython(`
sys.stdout = sys.__stdout__
sys.stderr = sys.__stderr__
    `);

        // Build output string
        let output = stdout;

        // Include return value if it's not None
        if (result !== undefined && result !== null) {
            const resultStr = String(result);
            if (resultStr !== "None" && resultStr.trim()) {
                output = output ? `${output}${resultStr}` : resultStr;
            }
        }

        return {
            success: true,
            output: output || "(No output)",
        };
    } catch (error) {
        return {
            success: false,
            output: "",
            error: `Failed to initialize Python: ${error}`,
        };
    }
}

/**
 * Check if Pyodide is already loaded
 */
export function isPyodideLoaded(): boolean {
    return pyodideInstance !== null;
}

/**
 * Check if Pyodide is currently loading
 */
export function isPyodideLoading(): boolean {
    return loadingPromise !== null && pyodideInstance === null;
}

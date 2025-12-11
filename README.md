# BlockNote Code Runner

A Python code execution block for BlockNote. Run Python code natively in the browser using Pyodide, with support for external packages like pandas and numpy.

[![npm version](https://img.shields.io/npm/v/blocknote-coderunner?style=flat-square&color=black&label=npm)](https://www.npmjs.com/package/blocknote-coderunner)
[![License: MIT](https://img.shields.io/badge/license-MIT-black?style=flat-square)](https://opensource.org/licenses/MIT)

---

### Installation

```bash
npm install blocknote-coderunner
```

### Usage

Add the code block component to your BlockNote schema.

```tsx
import { BlockNoteSchema, defaultBlockSpecs } from "@blocknote/core";
import { BlockNoteView } from "@blocknote/mantine";
import { useCreateBlockNote, SuggestionMenuController, getDefaultReactSlashMenuItems, filterSuggestionItems } from "@blocknote/react";
import { CodeBlock, insertCode } from "blocknote-coderunner";

const schema = BlockNoteSchema.create({
  blockSpecs: {
    ...defaultBlockSpecs,
    codeRunner: CodeBlock,
  },
});

function App() {
  const editor = useCreateBlockNote({ schema });

  return (
    <BlockNoteView editor={editor} slashMenu={false}>
      <SuggestionMenuController
        triggerCharacter="/"
        getItems={async (query) =>
          filterSuggestionItems(
            [...getDefaultReactSlashMenuItems(editor), insertCode()],
            query
          )
        }
      />
    </BlockNoteView>
  );
}
```

### Features

*   **In-Browser Runtime**: Full CPython 3.12 environment via WebAssembly.
*   **Package Support**: Auto-detects and installs imports (pandas, numpy, scipy).
*   **Interface**: Minimalist dark mode design with collapse, wrap, and copy controls.
*   **Output**: Terminal-style output capture for stdout and stderr.

### License

MIT © Harshpreet Singh

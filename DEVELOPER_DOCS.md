# Divine Images - Developer Documentation

This document provides a technical overview of the Divine Images application, intended for developers who want to understand, maintain, or extend the codebase.

## Project Structure

The project is organized into a modular structure to separate concerns and improve maintainability.

```
/
├── index.html            # Main HTML entry point, defines import maps
├── index.tsx             # React application root
├── App.tsx               # Top-level component, handles login state
├── metadata.json         # Application metadata
├── components/           # Reusable React components
│   ├── LoginPage.tsx         # Mock login screen
│   ├── EditorPage.tsx        # Main layout, handles mode switching
│   ├── SingleEditor.tsx      # Core UI and logic for single image editing
│   ├── BatchEditor.tsx       # Core UI and logic for batch processing
│   ├── ImageDisplay.tsx      # Component for uploading and displaying images
│   ├── ImageComparator.tsx   # Interactive before/after slider
│   └── Spinner.tsx           # Simple loading spinner
├── services/             # Modules for external API communication
│   └── geminiService.ts    # Centralized module for all Gemini API calls
└── utils/                # Helper functions
    └── fileUtils.ts        # File and data URL conversion utilities
```

## Component Architecture

- **`App.tsx`**: The main application component. It manages a simple `isLoggedIn` state to conditionally render either the `LoginPage` or the main `EditorPage`.

- **`EditorPage.tsx`**: Acts as a container after login. Its primary role is to manage the active mode (`'editor'` or `'batch'`) and render the appropriate component (`SingleEditor` or `BatchEditor`).

- **`SingleEditor.tsx`**: This is the most complex component.
  - **State Management**: Uses `useState` extensively to manage the original image, edited image variations, loading states, prompts, analysis results, etc.
  - **Session Management**: Uses `useEffect` on mount to load a saved session from `localStorage`. The `handleSaveSession` function stringifies the current state and saves it.
  - **Event Handling**: Uses `useCallback` for most handler functions (`handleReset`, `handleImageSelect`, `handleAction`) to ensure they have access to the latest state and prevent stale closures, which was a critical bug fix.
  - **Workflow**: Manages the entire single-edit lifecycle, from upload to displaying variations and handling user actions like upscaling and analysis.

- **`BatchEditor.tsx`**:
  - **State Management**: Manages an array of `BatchImage` objects, where each object tracks the file, URLs, and processing status (`pending`, `processing`, `done`, `error`).
  - **Processing Logic**: The `handleProcessBatch` function iterates through the `images` array sequentially, calling the `geminiService` for each one and updating its status in the state. This sequential approach prevents overwhelming the API and provides clear user feedback.
  - **File Handling**: Uses `JSZip` to create a blob from all edited images and `file-saver` to trigger the download of the final `.zip` file.

## Key Concepts & Logic

### Gemini API Service (`services/geminiService.ts`)

This module is the single point of contact with the Google Gemini API.

- **Centralized API Key**: The `GoogleGenAI` client is instantiated once in this file.
- **`editImageWithGemini`**: The core image generation function. It runs API calls in parallel to generate multiple variations as requested. It uses the `gemini-2.5-flash-image` model.
- **`upscaleImageWithGemini`**: A specialized version of the edit function that uses a hardcoded, detailed prompt to request a higher-resolution output.
- **`analyzeImageWithGemini`**: Uses the text-and-vision model (`gemini-2.5-flash`) to get a description of an image.
- **`enhancePromptWithGemini`**: Uses the text model (`gemini-2.5-flash`) with a specific system instruction to rewrite a user's prompt.
- **`addWatermark` (Private Function)**: A client-side utility that uses the Canvas API to draw the "divine images" watermark onto the generated images before they are returned to the UI components.

### Image Data Flow

The application handles image data in several formats:

1.  **`File` Object**: The initial object from a user upload.
2.  **Data URL**: The `File` is converted to a Data URL (`fileToDataUrl`) for easy display in `<img>` tags. This is used for `originalImageUrl`, `editedImageUrls`, etc.
3.  **Base64 String**: The `File` is also converted to a raw Base64 string (`fileToBase64`) as required by the Gemini API's `inlineData` field.
4.  The API returns a Base64 string, which is converted back to a Data URL, passed to the `addWatermark` function, and then stored in the state.

### Environment Variables

- **`API_KEY`**: A valid Google Gemini API Key **must** be available as `process.env.API_KEY` in the execution environment. The `geminiService.ts` file will log an error and fail to initialize if this variable is not set.

### External Dependencies

All dependencies are loaded via the `importmap` in `index.html`.

- **`react` & `react-dom`**: The core for building the user interface.
- **`@google/genai`**: The official Google GenAI SDK for interacting with the Gemini models.
- **`jszip`**: Used in `BatchEditor.tsx` to create a `.zip` archive of multiple images for download.
- **`file-saver`**: Used in `BatchEditor.tsx` to trigger the browser's save dialog for the generated `.zip` file.

## How to Extend the Application

- **Adding a New Quick Filter**:
  1.  Open `components/SingleEditor.tsx` and `components/BatchEditor.tsx`.
  2.  Add the new filter name to the `FILTERS` array constant at the top of each file. The UI will automatically update.

- **Adding a New AI Feature (e.g., Background Removal)**:
  1.  **Service Layer**: In `services/geminiService.ts`, create a new async function, e.g., `removeBackgroundWithGemini(file: File)`. This function will contain the specific prompt and logic to call the Gemini API.
  2.  **UI Layer**: In `components/SingleEditor.tsx`, add a new button to the UI for "Remove Background".
  3.  **State Management**: Add a new loading state (e.g., `loadingAction === 'removeBg'`).
  4.  **Event Handler**: Update the `handleAction` function to include a case for your new action, calling the new service function and updating the state with the result.

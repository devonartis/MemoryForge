# Divine Images AI Photo Editor

Welcome to Divine Images, an advanced, AI-powered web application designed to restore, edit, and enhance your photos using the power of Google's Gemini model. This tool provides a seamless and intuitive interface for both detailed single-image work and efficient batch processing.

## Key Features

Divine Images is packed with features to give you creative control over your images:

- **Two Editing Modes**:
  - **Single Editor**: A comprehensive toolkit for focusing on one image. Generate multiple creative variations, compare edits with an interactive slider, upscale to 4K, get a detailed AI analysis, and more.
  - **Batch Processor**: A streamlined workflow to apply a single creative prompt to multiple images at once, perfect for giving a consistent style to a whole album.

- **AI-Powered Tools**:
  - **AI Prompt Enhancement**: Don't know how to perfectly describe your vision? Let our AI rewrite your simple prompt into a more descriptive and powerful one for better results.
  - **Image Analysis**: Upload a photo and get a detailed textual description of its subject, setting, colors, and mood, powered by Gemini.
  - **4K Upscaling**: Enhance the resolution and clarity of your edited photos, perfect for restoring old, low-resolution images.

- **Intuitive Workflow**:
  - **Multi-Image Variations**: Generate up to 3 different versions of your edit from a single prompt to find the perfect look.
  - **Interactive Comparison**: An easy-to-use slider lets you compare the original and edited images side-by-side.
  - **Session Management**: Save your entire single-editing session (original image, prompt, and edit history) and the app will automatically restore it the next time you visit.
  - **Easy Downloads**: Download your final masterpiece as a single PNG or download all your batch-edited photos in a convenient `.zip` file.

## How to Use

### Single Editor Mode

This mode is for detailed work on a single photograph.

1.  **Login**: Use the mock login screen to enter the application.
2.  **Upload**: In the "Single Editor" tab, drag and drop a photo into the upload area.
3.  **Create Your Prompt**: The prompt will start with a default restoration command. You can:
    -   Write your own creative prompt (e.g., "make the sky a vibrant sunset").
    -   Use the **Quick Filters** to add styles like 'Vintage' or 'Cinematic'.
    -   Click **"✨ Enhance with AI"** to have the AI improve your prompt.
4.  **Generate**: Select the number of variations you want and click **"✨ Apply Edit"**.
5.  **Review & Refine**:
    -   Click on the generated thumbnails to view different variations.
    -   Toggle the "Compare" mode to use the interactive slider.
    -   Click **"🚀 Upscale & Enhance"** to improve the resolution of your selected edit.
6.  **Save or Download**:
    -   Click **"Save Session"** to store your progress.
    -   Click **"Download Image"** to save the final image.

### Batch Processor Mode

This mode is for applying the same edit to many photos quickly.

1.  **Switch Mode**: At the top of the screen, click on "Batch Processor".
2.  **Upload Multiple Images**: Drag and drop multiple image files into the upload area.
3.  **Set Your Prompt**: Write a single prompt that will be applied to every photo in the batch. You can also use the Quick Filters.
4.  **Process**: Click the **"Apply Edit to X Images"** button. The app will process each image one by one, and you will see the thumbnails update as they are completed.
5.  **Download**: Once processing is complete, click **"Download All (.zip)"** to save all the edited images in a single archive.

## Technical Setup

This application requires a Google Gemini API key to function. The key must be configured as an environment variable named `API_KEY` in the execution environment.

### Technology Stack
- **Frontend**: React, Tailwind CSS
- **AI Engine**: Google Gemini API (`gemini-2.5-flash` for analysis/prompting, `gemini-2.5-flash-image` for image generation)
- **Utilities**: JSZip (for batch zipping), FileSaver.js


# Generating App Assets (Icons & Splash)

Since I am a text-based AI, I cannot generate the actual binary image files (`.png`) for your app icons and splash screens. However, Capacitor provides a powerful tool to generate these automatically from a single source file.

## How to Generate Assets

1.  **Prepare Source Images**:
    Create a folder named `assets` in the root of your project (same level as `package.json`).
    Inside, place two source files:
    *   `logo.png` (Minimum 1024x1024 px) - This will be your App Icon.
    *   `splash.png` (Minimum 2732x2732 px) - This will be your Splash Screen.

    *Note: The splash screen should be simple, with your logo centered on a solid background color, as it will be cropped for different aspect ratios.*

2.  **Run the Generator Script**:
    I have added a script to your `package.json`. Run:
    
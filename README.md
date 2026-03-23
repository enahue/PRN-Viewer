# PRN Viewer & Extractor

A modern, web-based tool for processing and visualizing `.prn` (formatted text) files. This application allows users to upload legacy report files, define custom delimitation strategies, and export the structured data to CSV format.

## 🚀 Features

- **Multi-Strategy Parsing**:
  - **Spaces**: Split columns based on a minimum number of consecutive spaces (ideal for reports with variable spacing).
  - **Fixed Width**: Define precise character widths for each column (perfect for legacy mainframe outputs).
  - **None (Full Line)**: Treat each line as a single field without any splitting.
- **Interactive Visual Ruler**: A character-level ruler helps you identify exact column positions.
- **Real-time Visual Markers**: See exactly where the application is "cutting" the text with translucent blue highlights (for spaces) or vertical lines (for fixed width).
- **Instant Preview**: A high-performance table preview of the parsed data.
- **CSV Export**: Download your structured data directly to your computer.
- **Modern UI**: Built with React, Tailwind CSS, and Motion for a smooth, responsive experience.

## 🛠️ Tech Stack

- **Frontend**: React (TypeScript)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Animations**: Motion (formerly Framer Motion)
- **Build Tool**: Vite

## 📖 How to Use

1. **Upload**: Click the upload area or drag and drop a `.prn` or `.txt` file.
2. **Configure**:
   - Use the **Character Ruler** to inspect the alignment of your data.
   - Choose a **Delimiter Strategy**.
   - Adjust **Min. Spaces** or **Column Widths** until the visual markers align with your data columns.
3. **Preview**: Check the "Preview Table" to ensure the data is correctly segmented.
4. **Export**: Click **Export as CSV** to save the processed data.

## 🛠️ Development

To run the project locally:

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

The application will be available at `http://localhost:3000`.

## 📄 License

Apache-2.0

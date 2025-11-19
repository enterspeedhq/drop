# Enterspeed Drop (Alpha)

> **⚠️ ALPHA VERSION - DEMO TOOL**
> This is an **unofficial, community-supported demonstration** of the Enterspeed Ingest API.
> Not covered by official Enterspeed support. Use at your own discretion for testing and experimentation.

**Enterspeed Drop** is a client-side React application that provides a visual interface for ingesting data into Enterspeed. It guides you through a multi-stage workflow to upload, transform, validate, map, and ingest data from CSV, JSON, or Excel files into the Enterspeed platform.

Url: https://drop.enterspeed.com 

## What is this tool for?

This tool is designed to help developers and content teams:
- **Experiment** with the [Enterspeed Ingest API](https://docs.enterspeed.com/ingest) without writing code

For production use cases, please refer to the [official Enterspeed documentation](https://docs.enterspeed.com/).

## Key Features

### 7-Stage Ingestion Workflow
1. **File Upload** - Drag & drop or select CSV, JSON, or Excel files
2. **Raw Preview** - View uploaded data in spreadsheet or code editor mode
3. **Parsing Configuration** - Configure how to parse the file (headers, delimiters, etc.)
4. **Transformation & Validation** - Convert to JSON and see validation report with success/failure samples
5. **Field Mapping Configuration** - Map source fields to API payload, configure headers, batch settings
6. **Payload Preview** - Review exact API requests, dry-run test, download payloads
7. **Ingestion Engine** - Batch processing with real-time progress, pause/resume, retry failed records

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

## Testing the POC

Sample files are provided in the `public` folder:
- `sample-data.csv` - CSV with headers
- `sample-data.json` - JSON array of objects

### Test Workflow

1. **Upload a File**
   - Drag & drop or click to select `public/sample-data.csv` or `public/sample-data.json`
   - File size warning appears for files > 10MB

2. **Preview Raw Data**
   - Switch between "Spreadsheet View" (table) and "Code Editor" (Monaco)
   - See file metadata (name, size, row count)
   - Click "Configure Parsing →"

3. **Configure Parsing**
   - **CSV**: Toggle headers, select delimiter, skip rows, encoding
   - **JSON**: Set root path, flatten nested objects, array handling
   - **Excel**: Select sheet, header row
   - Click "Apply & Transform to JSON →"

4. **Validation Report**
   - See transformation results with success/failure samples
   - Export failed records as CSV
   - Click "Proceed with N Records →"

5. **Field Mapping Configuration**
   - Set API URL and unique ID field
   - Add custom headers (X-Tenant-Id, etc.)
   - Map source fields to target API fields
   - Configure field transformations (string, number, boolean, date)
   - Set batch size and delay between batches

6. **Payload Preview**
   - Review exact HTTP requests (headers + body)
   - See sample payloads for first 5-10 records
   - Test with dry-run (sends 5 real requests)
   - Download all payloads as JSON

7. **Ingestion Progress**
   - Real-time progress bar with stats
   - Batch processing (configurable concurrency)
   - Pause/Resume/Cancel controls
   - Failed records list with errors
   - Retry all failed records
   - Export failed records

## Technology Stack

- **React 18** with TypeScript
- **Vite** - Fast build tool
- **Zustand** - State management
- **PapaParse** - CSV parsing
- **XLSX (SheetJS)** - Excel parsing
- **Monaco Editor** - Code editor (VS Code engine)
- **TailwindCSS** - Styling
- **Dexie.js** - IndexedDB (for future large dataset storage)

## Project Structure

```
src/
├── components/
│   ├── FileUpload.tsx           # Drag-drop file upload
│   ├── RawPreview.tsx           # Spreadsheet/code view
│   ├── ParsingConfig.tsx        # Parsing settings
│   ├── ValidationReport.tsx     # Transform results
│   ├── MappingConfig.tsx        # Field mapping & API config
│   ├── PayloadPreview.tsx       # API request preview
│   └── IngestionProgress.tsx    # Real-time progress tracking
├── services/
│   ├── fileParser.ts            # File parsing logic
│   ├── transformationEngine.ts  # JSON transformation
│   └── ingestionEngine.ts       # Batch ingestion logic
├── stores/
│   └── workflowStore.ts         # Zustand state
├── types/
│   └── index.ts                # TypeScript types
└── App.tsx                     # Main app with workflow router
```

## Useful Links

- **[Enterspeed Documentation](https://docs.enterspeed.com/)** - Official documentation for all Enterspeed features
- **[Ingest API Guide](https://docs.enterspeed.com/ingest)** - Learn how to use the Enterspeed Ingest API

## Development Notes

- The validation state automatically transitions to `VALIDATION_REPORT` when transformation completes
- All workflow state is managed in Zustand store (`workflowStore.ts`)
- Progress indicator at the top shows current step
- Back buttons allow users to modify settings at any stage

## Browser Compatibility

- Chrome/Edge (recommended for IndexedDB support)
- Firefox
- Safari (limited testing)

## Performance

- Handles 1,000-5,000 records client-side
- Virtual scrolling for large datasets (planned)
- Web Workers for parsing (future optimization)
- Batch processing to avoid blocking UI

## Important Notes

### Alpha Version Disclaimer
- This tool is in **alpha stage** and may contain bugs or incomplete features
- Not officially supported by Enterspeed
- Community-maintained demonstration project
- Use for testing, experimentation, and learning purposes

### Security Considerations

⚠️ This is a **client-side application**:
- API keys are stored in memory only (never persisted)
- No server-side storage or logging
- All data processing happens in your browser
- CORS must be enabled on the target API endpoint
- Always use HTTPS for production API endpoints

### Getting Help

For questions about **Enterspeed itself**, please use official support channels:
- [Enterspeed Documentation](https://docs.enterspeed.com/)

For issues with **this demo tool specifically**, please open an issue in this repository.

## Contributing

This is a community demo project. Contributions, bug reports, and feedback are welcome! Please note this tool is provided as-is without official support guarantees.

## License

This project is provided as a demonstration tool. Please refer to the LICENSE file for details.

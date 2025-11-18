# Enterspeed Data Ingester - POC

A client-side React application for ingesting data to Enterspeed with multi-stage validation workflow.

## Features Implemented

### ✅ ALL 7 STAGES COMPLETE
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

## API Integration Pattern

Based on the existing Python script (`ingest_f_engel.py`), the Enterspeed API expects:

```typescript
POST http://localhost:5168/v1/indices/{indexId}/documents

Headers:
- X-Tenant-Id: {tenant-id}
- X-Id: {unique-record-id}  // From data
- Content-Type: application/json

Body: {
  // Mapped fields from CSV/JSON
}
```

## Next Steps to Complete

### Phase 1: Field Mapping (Next Up)
- [ ] Create `MappingConfig.tsx` component
- [ ] Drag-and-drop field mapper
- [ ] API configuration (URL, tenant ID, headers)
- [ ] ID field selection for X-Id header
- [ ] Field transformation options (string, number, date)

### Phase 2: Payload Preview
- [ ] Create `PayloadPreview.tsx` component
- [ ] Show sample HTTP requests (headers + body)
- [ ] "Test with 5 records" dry-run button
- [ ] Download all payloads option

### Phase 3: Ingestion Engine
- [ ] Create `IngestionProgress.tsx` component
- [ ] Batch processing (configurable concurrency)
- [ ] Real-time progress tracking
- [ ] Failed records management
- [ ] Retry functionality
- [ ] Pause/resume/cancel

### Phase 4: Polish
- [ ] IndexedDB persistence for large files
- [ ] Configuration presets (save/load)
- [ ] History of past ingestions
- [ ] Export logs
- [ ] Better error messages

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

## Security Notes

⚠️ This is a client-side application:
- API keys are stored in memory only
- No server-side storage
- CORS must be enabled on the API
- Use HTTPS for production APIs

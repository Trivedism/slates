# Data Tables - Modern Table Management Application

A modern, web-based table management application built with React, TypeScript, and Tailwind CSS. This application provides a sophisticated interface for managing multiple data tables with advanced features similar to modern data platforms.

## Features

- **Multiple Tables**: Create and manage multiple tables with a sidebar navigation
- **Data Types**: Support for different data types (text, number, currency, percentage, boolean)
- **Row Selection**: Select individual rows or all rows with checkboxes
- **Column Management**: Add new columns dynamically with proper data type icons
- **Cell Editing**: Click or double-click to edit cells with inline editing
- **Source Tracking**: Track data sources with numbered indicators
- **Modern UI**: Clean, professional interface with dark/light theme support
- **Responsive Design**: Works on desktop and tablet devices
- **Table Operations**: Run tables with AI-powered data generation, schedule operations, and manage data

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd slates
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:3000`

## Usage

### Table Management

- **Create New Table**: Click the "+" button in the sidebar
- **Switch Tables**: Click on any table in the sidebar to switch to it
- **Rename Table**: Click the three dots menu next to the table name
- **Delete Table**: Use the context menu (coming soon)

### Data Operations

- **Select Rows**: Use checkboxes to select individual rows or the header checkbox for all rows
- **Edit Cells**: Click or double-click on any cell to edit its content
- **Edit Column Names**: Click on any column header to edit the column name in place
- **Add Columns**: Click "Add Column" button to add new columns
- **Add Rows**: Click "Add Rows" button to add new data rows
- **Run Table**: Click the green "Run Table" button to generate AI-powered responses for each row using the first column as context and column names as questions

### Data Types

The application supports different data types with appropriate formatting:

- **Text**: Plain text data with a "T" icon
- **Number**: Numeric data with a "#" icon
- **Currency**: Financial data with a "$" icon (automatically formatted)
- **Percentage**: Percentage data with a "%" icon (automatically formatted)
- **Boolean**: Yes/No data with a checkmark icon

### Source Tracking

- Data sources are indicated with small colored badges
- **Green badges**: Original data sources (e.g., "1", "2", "3")
- **Blue badges**: AI-generated responses (marked as "AI")
- **Red badges**: Error responses (marked as "Error")
- These help track where data comes from and maintain data lineage

## Project Structure

```
src/
├── components/
│   ├── Spreadsheet.tsx     # Main application component
│   ├── TableSidebar.tsx    # Left sidebar for table navigation
│   ├── TableHeader.tsx     # Top header with breadcrumbs and actions
│   └── DataTable.tsx       # Main data table component
├── lib/
│   └── utils.ts            # Utility functions
├── types/
│   └── index.ts            # TypeScript type definitions
├── App.tsx                 # Main app component
├── main.tsx                # Application entry point
└── index.css               # Global styles
```

## Technologies Used

- **React 18**: Modern React with hooks
- **TypeScript**: Type-safe JavaScript
- **Tailwind CSS**: Utility-first CSS framework
- **Vite**: Fast build tool and dev server
- **Lucide React**: Beautiful icons

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Sample Data

The application comes with sample data showing:
- Company information
- Manufacturing capacity utilization
- Expansion plans
- Revenue data with source tracking

This demonstrates the various data types and features available in the application.

## AI Integration

The "Run Table" feature integrates with AI to automatically populate table data:

### How it works:
1. **Context**: Uses the first column (Company names) as context for each row
2. **Questions**: Uses each column name as the question to ask the AI
3. **Processing**: Generates responses for each cell in parallel with progress tracking
4. **Results**: Populates cells with AI-generated responses marked with "AI" badges

### Example:
- **Context**: "AGC" (from first column)
- **Question**: "Manufacturing Capacity Utilization" (column name)
- **AI Response**: "99" (with blue "AI" badge)

### Setup for Production:
To use real ChatGPT API:
1. Copy `env.example` to `.env.local`
2. Replace `your_openai_api_key_here` with your actual OpenAI API key
3. The real API implementation is already active in `src/services/chatgpt.ts`

**Example `.env.local` file:**
```
REACT_APP_OPENAI_API_KEY=sk-your-actual-openai-api-key-here
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Future Enhancements

- [ ] Table deletion functionality
- [ ] Column reordering and resizing
- [ ] Data filtering and sorting
- [ ] Export to CSV/Excel
- [ ] Import from CSV/Excel
- [ ] Collaborative editing
- [ ] Data validation rules
- [ ] Advanced formulas and calculations
- [ ] Charts and visualizations
- [ ] User authentication and permissions
- [ ] Cloud storage integration 
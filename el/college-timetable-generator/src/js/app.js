/**
 * =====================================================================
 * MAIN APPLICATION MODULE - app.js
 * =====================================================================
 * Coordinates all modules and manages application state
 * 
 * Module Dependencies:
 * - dataStructures.js: Queue, PriorityQueue, SlotTracker, ScheduleMap, 
 *                      SubjectAllocationGraph, Faculty, Subject, Classroom
 * - utils.js: Validation, formatting, storage functions
 * - timetable.js: TimetableGenerator class
 * - eventHandlers.js: User interaction handlers
 */

// Global application state
const appState = {
    lastGeneratedTimetable: null,
    lastGeneratedExamSchedule: null,
    currentConfig: null,
    isDarkMode: false
};

/**
 * APPLICATION INITIALIZATION
 * =====================================================================
 */

/**
 * Initialize application
 * Called when DOM is fully loaded
 */
function initializeApp() {
    console.log('🎓 College Timetable Generator - Initializing...');
    
    // Load saved preferences
    loadApplicationState();
    
    // Initialize UI
    setupUI();
    
    // Setup all event handlers
    // (Already done in eventHandlers.js)
    
    console.log('✓ Application initialized successfully');
}

/**
 * Load application state from localStorage
 */
function loadApplicationState() {
    try {
        const savedState = loadFromLocalStorage('appState');
        if (savedState) {
            appState.lastGeneratedTimetable = savedState.lastGeneratedTimetable;
            appState.lastGeneratedExamSchedule = savedState.lastGeneratedExamSchedule;
            appState.currentConfig = savedState.currentConfig;
        }
        
        // Load dark mode preference
        const darkMode = localStorage.getItem('darkMode') === 'true';
        appState.isDarkMode = darkMode;
    } catch (error) {
        console.warn('Could not load application state:', error);
    }
}

/**
 * Save application state to localStorage
 */
function saveApplicationState() {
    try {
        saveToLocalStorage('appState', appState);
    } catch (error) {
        console.warn('Could not save application state:', error);
    }
}

/**
 * Setup UI elements
 */
function setupUI() {
    // Set default values
    document.getElementById('periodsPerDay').value = 6;
    document.getElementById('periodDuration').value = 45;
    document.getElementById('shortBreakTime').value = 2;
    document.getElementById('lunchBreakTime').value = 4;
    document.getElementById('examDuration').value = 120;
    document.getElementById('maxExamsPerDay').value = 2;
    document.getElementById('gapBetweenExams').value = 30;
    
    // Set today's date for exam start date
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('examStartDate').value = today;
    
    // Set end date to 30 days later
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30);
    document.getElementById('examEndDate').value = endDate.toISOString().split('T')[0];
}

/**
 * APPLICATION CORE FUNCTIONS
 * =====================================================================
 */

/**
 * Get current configuration from form
 */
function getCurrentConfig() {
    return collectFormData();
}

/**
 * Validate entire application state
 */
function validateApplicationState() {
    const formData = collectFormData();
    const validation = validateCollegeInput(formData);
    
    return validation;
}

/**
 * Generate and display timetable with error handling
 */
function generateAndDisplayTimetable() {
    const messageContainer = document.getElementById('messageContainer');
    messageContainer.innerHTML = '';

    try {
        // Get and validate configuration
        const config = getCurrentConfig();
        const validation = validateApplicationState();

        if (!validation.isValid) {
            validation.errors.forEach(error => showMessage(error, 'error'));
            return false;
        }

        // Save current config
        appState.currentConfig = config;
        saveApplicationState();

        showMessage('📊 Generating timetable...', 'info', 0);

        // Generate timetable (done in handleGenerateClassTimetable)
        handleGenerateClassTimetable();

        return true;
    } catch (error) {
        console.error('Error in timetable generation:', error);
        showMessage(`❌ Error: ${error.message}`, 'error');
        return false;
    }
}

/**
 * Generate and display exam timetable
 */
function generateAndDisplayExamTimetable() {
    const messageContainer = document.getElementById('messageContainer');
    messageContainer.innerHTML = '';

    try {
        // Get exam configuration
        const examData = {
            startDate: document.getElementById('examStartDate').value,
            endDate: document.getElementById('examEndDate').value,
            duration: document.getElementById('examDuration').value,
            maxExamsPerDay: document.getElementById('maxExamsPerDay').value,
            gapBetweenExams: document.getElementById('gapBetweenExams').value
        };

        // Validate exam input
        const validation = validateExamInput(examData);
        if (!validation.isValid) {
            validation.errors.forEach(error => showMessage(error, 'error'));
            return false;
        }

        showMessage('📝 Generating exam timetable...', 'info', 0);

        // Generate exam timetable (done in handleGenerateExamTimetable)
        handleGenerateExamTimetable();

        return true;
    } catch (error) {
        console.error('Error generating exam timetable:', error);
        showMessage(`❌ Error: ${error.message}`, 'error');
        return false;
    }
}

/**
 * UTILITY FUNCTIONS
 * =====================================================================
 */

/**
 * Get application statistics
 */
function getApplicationStats() {
    return {
        lastTimetableGenerated: appState.lastGeneratedTimetable ? 'Yes' : 'No',
        lastExamScheduleGenerated: appState.lastGeneratedExamSchedule ? 'Yes' : 'No',
        darkModeEnabled: appState.isDarkMode,
        configurationSaved: appState.currentConfig ? 'Yes' : 'No'
    };
}

/**
 * Clear all application data
 */
function clearAllApplicationData() {
    appState.lastGeneratedTimetable = null;
    appState.lastGeneratedExamSchedule = null;
    appState.currentConfig = null;
    clearLocalStorage();
    saveApplicationState();
}

/**
 * Export application data for backup
 */
function exportApplicationData() {
    const data = {
        timestamp: new Date().toISOString(),
        version: '1.0',
        config: appState.currentConfig,
        timetable: appState.lastGeneratedTimetable,
        examSchedule: appState.lastGeneratedExamSchedule
    };

    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `timetable-backup-${new Date().getTime()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showMessage('✓ Data exported successfully', 'success');
}

/**
 * Import application data from backup
 */
function importApplicationData(file) {
    const reader = new FileReader();
    
    reader.onload = function(event) {
        try {
            const data = JSON.parse(event.target.result);
            
            if (data.version !== '1.0') {
                showMessage('⚠ Unsupported backup version', 'warning');
                return;
            }

            appState.currentConfig = data.config;
            appState.lastGeneratedTimetable = data.timetable;
            appState.lastGeneratedExamSchedule = data.examSchedule;
            
            saveApplicationState();
            showMessage('✓ Data imported successfully', 'success');
            
            if (data.config) {
                populateFormWithData(data.config);
            }
        } catch (error) {
            console.error('Error importing data:', error);
            showMessage('❌ Error importing data', 'error');
        }
    };

    reader.readAsText(file);
}

/**
 * Get data structure statistics
 * Shows memory usage of different data structures used
 */
function getDataStructureStats() {
    return {
        description: 'Data Structures Used in Timetable Generator',
        structures: [
            {
                name: 'Array',
                usage: 'Working days, Periods, Subjects, Faculty, Classrooms',
                timeComplexity: 'O(1) access, O(n) search'
            },
            {
                name: 'Set (JavaScript)',
                usage: 'Track occupied faculty/classroom slots',
                timeComplexity: 'O(1) add, has, delete'
            },
            {
                name: 'Map (JavaScript)',
                usage: 'Faculty → assigned slots, Subject → time slots',
                timeComplexity: 'O(1) get, set, has'
            },
            {
                name: 'Queue',
                usage: 'FIFO exam scheduling',
                timeComplexity: 'O(1) enqueue, dequeue'
            },
            {
                name: 'Priority Queue',
                usage: 'Schedule exams by priority (semester)',
                timeComplexity: 'O(n) enqueue (maintains order)'
            },
            {
                name: 'Adjacency List',
                usage: 'Subject → Days allocation (Graph representation)',
                timeComplexity: 'O(1) edge addition, O(V+E) traversal'
            },
            {
                name: 'Object',
                usage: 'Faculty, Subject, Classroom entities',
                timeComplexity: 'O(1) property access'
            }
        ]
    };
}

/**
 * Log application info to console
 */
function logApplicationInfo() {
    console.clear();
    console.log('%c🎓 College Timetable Generator', 'color: #667eea; font-size: 18px; font-weight: bold;');
    console.log('%cData Structures & Applications Mini Project', 'color: #764ba2; font-size: 14px; font-style: italic;');
    console.log('');
    
    const stats = getDataStructureStats();
    console.log('%cDATA STRUCTURES USED:', 'color: #3498db; font-weight: bold; font-size: 13px;');
    stats.structures.forEach((ds, index) => {
        console.log(`%c${index + 1}. ${ds.name}`, 'color: #2ecc71; font-weight: bold;');
        console.log(`   Usage: ${ds.usage}`);
        console.log(`   Complexity: ${ds.timeComplexity}`);
    });
    
    console.log('');
    console.log('%cAPPLICATION STATE:', 'color: #f39c12; font-weight: bold; font-size: 13px;');
    console.table(getApplicationStats());
    
    console.log('');
    console.log('%cFor more info, visit: https://github.com/your-repo', 'color: #95a5a6; font-style: italic;');
}

/**
 * INITIALIZATION - Main entry point
 * =====================================================================
 */

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    // DOM is already loaded
    initializeApp();
}

// Log app info when page loads
window.addEventListener('load', function() {
    logApplicationInfo();
});
/**
 * =====================================================================
 * UTILITY FUNCTIONS MODULE - utils.js
 * =====================================================================
 * Contains validation, formatting, and helper functions
 */

/**
 * VALIDATION FUNCTIONS
 * =====================================================================
 */

/**
 * Validate college input form data
 * @param {Object} data - Form input object
 * @returns {Object} {isValid: Boolean, errors: Array}
 */
function validateCollegeInput(data) {
    const errors = [];

    // Check required fields
    if (!data.collegeName || data.collegeName.trim() === '') {
        errors.push('College name is required');
    }
    if (!data.departmentName || data.departmentName.trim() === '') {
        errors.push('Department name is required');
    }
    if (!data.semester || data.semester === '') {
        errors.push('Semester is required');
    }
    if (!data.academicYear || data.academicYear.trim() === '') {
        errors.push('Academic year is required');
    }
    if (!data.classSection || data.classSection.trim() === '') {
        errors.push('Class section is required');
    }

    // Validate numeric fields
    const periodsPerDay = parseInt(data.periodsPerDay);
    if (isNaN(periodsPerDay) || periodsPerDay < 4 || periodsPerDay > 8) {
        errors.push('Periods per day must be between 4 and 8');
    }

    const periodDuration = parseInt(data.periodDuration);
    if (isNaN(periodDuration) || periodDuration < 30 || periodDuration > 90) {
        errors.push('Period duration must be between 30 and 90 minutes');
    }

    // Check working days
    if (!data.workingDays || data.workingDays.length === 0) {
        errors.push('At least one working day must be selected');
    }

    // Check subjects
    if (!data.subjects || data.subjects.length === 0) {
        errors.push('At least one subject is required');
    } else {
        data.subjects.forEach((subject, index) => {
            if (!subject.name || subject.name.trim() === '') {
                errors.push(`Subject ${index + 1}: Name is required`);
            }
            if (!subject.code || subject.code.trim() === '') {
                errors.push(`Subject ${index + 1}: Code is required`);
            }
                // Support both `hours` and `hoursPerWeek` property names
                const hoursRaw = subject.hours !== undefined ? subject.hours : subject.hoursPerWeek;
                const hours = parseInt(hoursRaw);
                if (isNaN(hours) || hours < 1 || hours > 6) {
                    errors.push(`Subject ${index + 1}: Hours must be between 1 and 6`);
                }
        });
    }

    // Check faculty
    if (!data.faculty || data.faculty.length === 0) {
        errors.push('At least one faculty member is required');
    } else {
        data.faculty.forEach((fac, index) => {
            if (!fac.name || fac.name.trim() === '') {
                errors.push(`Faculty ${index + 1}: Name is required`);
            }
            if (!fac.subject || fac.subject.trim() === '') {
                errors.push(`Faculty ${index + 1}: Subject is required`);
            }
            // Support both `maxPeriods` and `maxPeriodsPerDay` property names
            const maxRaw = fac.maxPeriods !== undefined ? fac.maxPeriods : fac.maxPeriodsPerDay;
            const maxPeriods = parseInt(maxRaw);
            if (isNaN(maxPeriods) || maxPeriods < 1 || maxPeriods > 6) {
                errors.push(`Faculty ${index + 1}: Max periods must be between 1 and 6`);
            }
        });
    }

    // Check classrooms
    if (!data.classrooms || data.classrooms.length === 0) {
        errors.push('At least one classroom is required');
    } else {
        data.classrooms.forEach((room, index) => {
            if (!room.name || room.name.trim() === '') {
                errors.push(`Classroom ${index + 1}: Name is required`);
            }
            if (!room.type || room.type.trim() === '') {
                errors.push(`Classroom ${index + 1}: Type is required`);
            }
        });
    }

    return {
        isValid: errors.length === 0,
        errors: errors
    };
}

/**
 * Validate exam input data
 * @param {Object} data - Exam input object
 * @returns {Object} {isValid: Boolean, errors: Array}
 */
function validateExamInput(data) {
    const errors = [];

    if (!data.startDate) {
        errors.push('Exam start date is required');
    }
    if (!data.endDate) {
        errors.push('Exam end date is required');
    }
    if (data.startDate && data.endDate) {
        const start = new Date(data.startDate);
        const end = new Date(data.endDate);
        if (start > end) {
            errors.push('Start date must be before end date');
        }
    }

    const duration = parseInt(data.duration);
    if (isNaN(duration) || duration < 30 || duration > 180) {
        errors.push('Exam duration must be between 30 and 180 minutes');
    }

    const maxExams = parseInt(data.maxExamsPerDay);
    if (isNaN(maxExams) || maxExams < 1 || maxExams > 4) {
        errors.push('Max exams per day must be between 1 and 4');
    }

    const gap = parseInt(data.gapBetweenExams);
    if (isNaN(gap) || gap < 0 || gap > 120) {
        errors.push('Gap between exams must be between 0 and 120 minutes');
    }

    return {
        isValid: errors.length === 0,
        errors: errors
    };
}

/**
 * FORMATTING FUNCTIONS
 * =====================================================================
 */

/**
 * Format date to readable string
 * @param {Date} date - JavaScript Date object
 * @returns {String} Formatted date (DD-MMM-YYYY)
 */
function formatDate(date) {
    const options = { year: 'numeric', month: 'short', day: '2-digit' };
    return new Intl.DateTimeFormat('en-US', options).format(date);
}

/**
 * Format time from minutes
 * @param {Number} minutes - Minutes since midnight
 * @returns {String} Time in HH:MM format
 */
function formatTime(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

/**
 * Calculate end time given start minutes and duration
 * @param {Number} startMinutes - Start time in minutes
 * @param {Number} durationMinutes - Duration in minutes
 * @returns {Number} End time in minutes
 */
function calculateEndTime(startMinutes, durationMinutes) {
    return startMinutes + durationMinutes;
}

/**
 * Convert time string (HH:MM) to minutes since midnight
 * @param {String} timeStr - Time in HH:MM format
 * @returns {Number} Minutes since midnight
 */
function timeStringToMinutes(timeStr) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
}

/**
 * EXPORT & DOWNLOAD FUNCTIONS
 * =====================================================================
 */

/**
 * Download timetable as CSV
 * @param {Array} timetableData - Timetable data array
 * @param {String} filename - Output filename
 */
function downloadCSV(timetableData, filename = 'timetable.csv') {
    try {
        // Convert timetable data to CSV format
        let csvContent = 'Day,Period,Subject,Faculty,Classroom,Type\n';
        
        timetableData.forEach(slot => {
            const row = [
                slot.day || '',
                slot.period || '',
                slot.subject || '',
                slot.faculty || '',
                slot.classroom || '',
                slot.type || ''
            ];
            csvContent += row.map(cell => `"${cell}"`).join(',') + '\n';
        });

        // Create and download blob
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (error) {
        console.error('Error downloading CSV:', error);
        showMessage('Error downloading CSV file', 'error');
    }
}

/**
 * Download timetable as PDF (using simple HTML to PDF conversion)
 * @param {String} htmlContent - HTML content to convert to PDF
 * @param {String} filename - Output filename
 */
function downloadPDF(htmlContent, filename = 'timetable.pdf') {
    try {
        // Note: This is a simplified PDF generation using print-to-PDF
        // For production, consider using a library like jsPDF or html2pdf
        
        const printWindow = window.open('', '', 'width=900,height=600');
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        printWindow.print();
        
        // Optional: Close print window after timeout
        setTimeout(() => {
            printWindow.close();
        }, 250);
        
    } catch (error) {
        console.error('Error generating PDF:', error);
        showMessage('Error generating PDF', 'error');
    }
}

/**
 * STORAGE FUNCTIONS
 * =====================================================================
 */

/**
 * Save timetable to localStorage
 * @param {String} key - Storage key
 * @param {Object} data - Data to save
 */
function saveToLocalStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        return false;
    }
}

/**
 * Load timetable from localStorage
 * @param {String} key - Storage key
 * @returns {Object|null} Saved data or null
 */
function loadFromLocalStorage(key) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error('Error loading from localStorage:', error);
        return null;
    }
}

/**
 * Clear localStorage
 * @param {String} key - Storage key to clear (optional)
 */
function clearLocalStorage(key = null) {
    try {
        if (key) {
            localStorage.removeItem(key);
        } else {
            localStorage.clear();
        }
        return true;
    } catch (error) {
        console.error('Error clearing localStorage:', error);
        return false;
    }
}

/**
 * UI MESSAGE FUNCTIONS
 * =====================================================================
 */

/**
 * Display message to user
 * @param {String} message - Message text
 * @param {String} type - Message type (success, error, warning, info)
 * @param {Number} duration - Duration to show (ms), 0 for persistent
 */
function showMessage(message, type = 'info', duration = 5000) {
    const container = document.getElementById('messageContainer');
    if (!container) return;

    const messageEl = document.createElement('div');
    messageEl.className = `message ${type}`;
    
    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '&times;';
    closeBtn.onclick = () => messageEl.remove();
    
    const textSpan = document.createElement('span');
    textSpan.textContent = message;
    
    messageEl.appendChild(textSpan);
    messageEl.appendChild(closeBtn);
    container.appendChild(messageEl);

    if (duration > 0) {
        setTimeout(() => {
            messageEl.remove();
        }, duration);
    }
}

/**
 * ARRAY UTILITY FUNCTIONS
 * =====================================================================
 */

/**
 * Shuffle array using Fisher-Yates algorithm
 * @param {Array} array - Array to shuffle
 * @returns {Array} Shuffled array
 */
function shuffleArray(array) {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

/**
 * Get unique elements from array
 * @param {Array} array - Input array
 * @param {String} key - Property key for object arrays (optional)
 * @returns {Array} Unique elements
 */
function getUnique(array, key = null) {
    if (key) {
        const seen = new Set();
        return array.filter(item => {
            const k = item[key];
            if (seen.has(k)) return false;
            seen.add(k);
            return true;
        });
    }
    return [...new Set(array)];
}

/**
 * Deep clone object
 * @param {Object} obj - Object to clone
 * @returns {Object} Cloned object
 */
function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
}

/**
 * Chunk array into smaller arrays
 * @param {Array} array - Input array
 * @param {Number} size - Chunk size
 * @returns {Array} Array of chunks
 */
function chunkArray(array, size) {
    const chunks = [];
    for (let i = 0; i < array.length; i += size) {
        chunks.push(array.slice(i, i + size));
    }
    return chunks;
}

/**
 * Generate random ID
 * @returns {String} Random ID
 */
function generateRandomId() {
    return 'id-' + Math.random().toString(36).substr(2, 9);
}

/**
 * Check for conflicts in schedule
 * @param {Array} schedule - Schedule array
 * @returns {Object} Conflict report
 */
function checkConflicts(schedule) {
    const conflicts = {
        facultyClashes: [],
        classroomClashes: [],
        total: 0
    };

    const facultySlots = new Map();
    const classroomSlots = new Map();

    schedule.forEach(slot => {
        if (slot.type !== 'class' && slot.type !== 'lab') return;

        const facultyKey = `${slot.faculty}|${slot.day}|${slot.period}`;
        const classroomKey = `${slot.classroom}|${slot.day}|${slot.period}`;

        // Check faculty clash
        if (facultySlots.has(facultyKey)) {
            conflicts.facultyClashes.push(`${slot.faculty} clash on ${slot.day} Period ${slot.period}`);
        }
        facultySlots.set(facultyKey, true);

        // Check classroom clash
        if (classroomSlots.has(classroomKey)) {
            conflicts.classroomClashes.push(`${slot.classroom} clash on ${slot.day} Period ${slot.period}`);
        }
        classroomSlots.set(classroomKey, true);
    });

    conflicts.total = conflicts.facultyClashes.length + conflicts.classroomClashes.length;
    return conflicts;
}
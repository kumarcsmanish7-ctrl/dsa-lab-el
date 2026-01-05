/**
 * =====================================================================
 * EVENT HANDLERS MODULE - eventHandlers.js
 * =====================================================================
 * Handles all user interactions: form inputs, button clicks, tab navigation
 */

/**
 * Initialize all event listeners
 */
function initializeEventHandlers() {
    // Tab navigation
    setupTabNavigation();
    
    // Add/Remove buttons for dynamic form fields
    setupDynamicFormHandlers();
    
    // Main generation buttons
    setupGenerationHandlers();
    
    // Export/Download buttons
    setupExportHandlers();
    
    // Other features
    setupMiscHandlers();
}

/**
 * TAB NAVIGATION
 * =====================================================================
 */
function setupTabNavigation() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tabName = this.getAttribute('data-tab');
            
            // Remove active class from all buttons and contents
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Add active class to clicked button and corresponding content
            this.classList.add('active');
            const activeTab = document.getElementById(tabName);
            if (activeTab) {
                activeTab.classList.add('active');
            }
        });
    });
}

/**
 * DYNAMIC FORM HANDLERS
 * =====================================================================
 */
function setupDynamicFormHandlers() {
    // Add Subject Button
    const addSubjectBtn = document.getElementById('addSubjectBtn');
    if (addSubjectBtn) {
        addSubjectBtn.addEventListener('click', addSubjectEntry);
    }

    // Add Faculty Button
    const addFacultyBtn = document.getElementById('addFacultyBtn');
    if (addFacultyBtn) {
        addFacultyBtn.addEventListener('click', addFacultyEntry);
    }

    // Add Classroom Button
    const addClassroomBtn = document.getElementById('addClassroomBtn');
    if (addClassroomBtn) {
        addClassroomBtn.addEventListener('click', addClassroomEntry);
    }
}

/**
 * Add new subject entry row
 */
function addSubjectEntry() {
    const container = document.getElementById('subjectsContainer');
    const entryHTML = `
        <div class="subject-entry">
            <input type="text" class="subject-name" placeholder="Subject Name" required>
            <input type="text" class="subject-code" placeholder="Subject Code" required>
            <input type="number" class="subject-hours" placeholder="Hours/Week" min="1" max="6" value="3" required>
            <input type="checkbox" class="is-lab" title="Is Lab Subject?">
            <button type="button" class="btn btn-sm btn-remove" onclick="removeSubject(this)">Remove</button>
        </div>
    `;
    container.insertAdjacentHTML('beforeend', entryHTML);
}

/**
 * Remove subject entry
 */
function removeSubject(button) {
    button.closest('.subject-entry').remove();
}

/**
 * Add new faculty entry row
 */
function addFacultyEntry() {
    const container = document.getElementById('facultyContainer');
    const entryHTML = `
        <div class="faculty-entry">
            <input type="text" class="faculty-name" placeholder="Faculty Name" required>
            <input type="text" class="faculty-subject" placeholder="Subject Handles" required>
            <input type="number" class="faculty-max-periods" placeholder="Max Periods/Day" min="1" max="6" value="4" required>
            <button type="button" class="btn btn-sm btn-remove" onclick="removeFaculty(this)">Remove</button>
        </div>
    `;
    container.insertAdjacentHTML('beforeend', entryHTML);
}

/**
 * Remove faculty entry
 */
function removeFaculty(button) {
    button.closest('.faculty-entry').remove();
}

/**
 * Add new classroom entry row
 */
function addClassroomEntry() {
    const container = document.getElementById('classroomsContainer');
    const entryHTML = `
        <div class="classroom-entry">
            <input type="text" class="classroom-name" placeholder="Classroom/Lab Name" required>
            <input type="text" class="classroom-type" placeholder="Type (Classroom/Lab)" required>
            <button type="button" class="btn btn-sm btn-remove" onclick="removeClassroom(this)">Remove</button>
        </div>
    `;
    container.insertAdjacentHTML('beforeend', entryHTML);
}

/**
 * Remove classroom entry
 */
function removeClassroom(button) {
    button.closest('.classroom-entry').remove();
}

/**
 * GENERATION HANDLERS
 * =====================================================================
 */
function setupGenerationHandlers() {
    // Generate Class Timetable
    const generateClassBtn = document.getElementById('generateClassTimetableBtn');
    if (generateClassBtn) {
        generateClassBtn.addEventListener('click', handleGenerateClassTimetable);
    }

    // Load Sample Data
    const loadSampleBtn = document.getElementById('loadSampleDataBtn');
    if (loadSampleBtn) {
        loadSampleBtn.addEventListener('click', handleLoadSampleData);
    }

    // Generate Exam Timetable
    const generateExamBtn = document.getElementById('generateExamTableBtn');
    if (generateExamBtn) {
        generateExamBtn.addEventListener('click', handleGenerateExamTimetable);
    }

    // Regenerate Class Timetable
    const regenerateBtn = document.getElementById('regenerateClassTableBtn');
    if (regenerateBtn) {
        regenerateBtn.addEventListener('click', handleGenerateClassTimetable);
    }

    // Reset All
    const resetBtn = document.getElementById('resetAllBtn');
    if (resetBtn) {
        resetBtn.addEventListener('click', handleResetAll);
    }
}

/**
 * Collect form data into structured object
 */
function collectFormData() {
    const data = {
        collegeName: document.getElementById('collegeName').value,
        departmentName: document.getElementById('departmentName').value,
        semester: document.getElementById('semester').value,
        academicYear: document.getElementById('academicYear').value,
        classSection: document.getElementById('classSection').value,
        
        // Working days (ARRAY - fundamental data structure)
        workingDays: Array.from(
            document.querySelectorAll('input[name="workingDays"]:checked')
        ).map(cb => cb.value),
        
        periodsPerDay: document.getElementById('periodsPerDay').value,
        periodDuration: document.getElementById('periodDuration').value,
        shortBreakTime: document.getElementById('shortBreakTime').value,
        lunchBreakTime: document.getElementById('lunchBreakTime').value,
        
        // Subjects (ARRAY of OBJECTS)
        subjects: Array.from(document.querySelectorAll('.subject-entry')).map(entry => {
            return {
                name: entry.querySelector('.subject-name').value,
                code: entry.querySelector('.subject-code').value,
                hoursPerWeek: parseInt(entry.querySelector('.subject-hours').value),
                isLab: entry.querySelector('.is-lab').checked
            };
        }),
        
        // Faculty (ARRAY of OBJECTS)
        faculty: Array.from(document.querySelectorAll('.faculty-entry')).map(entry => {
            return {
                name: entry.querySelector('.faculty-name').value,
                subject: entry.querySelector('.faculty-subject').value,
                maxPeriodsPerDay: parseInt(entry.querySelector('.faculty-max-periods').value)
            };
        }),
        
        // Classrooms (ARRAY of OBJECTS)
        classrooms: Array.from(document.querySelectorAll('.classroom-entry')).map(entry => {
            return {
                name: entry.querySelector('.classroom-name').value,
                type: entry.querySelector('.classroom-type').value
            };
        })
    };

    return data;
}

/**
 * Handle class timetable generation
 */
function handleGenerateClassTimetable() {
    const messageContainer = document.getElementById('messageContainer');
    messageContainer.innerHTML = ''; // Clear previous messages

    try {
        const formData = collectFormData();
        
        // Validate input
        const validation = validateCollegeInput(formData);
        if (!validation.isValid) {
            validation.errors.forEach(error => {
                showMessage(error, 'error');
            });
            return;
        }

        // Show loading message
        showMessage('Generating timetable...', 'info', 0);

        // Convert form data to class objects
        const subjectObjects = formData.subjects.map(s => 
            new Subject(s.name, s.code, s.hoursPerWeek, s.isLab)
        );
        
        const facultyObjects = formData.faculty.map(f => 
            new Faculty(f.name, f.subject, f.maxPeriodsPerDay)
        );
        
        const classroomObjects = formData.classrooms.map(c => 
            new Classroom(c.name, c.type)
        );

        // Create config object for generator
        const config = {
            ...formData,
            subjects: subjectObjects,
            faculty: facultyObjects,
            classrooms: classroomObjects
        };

        // Generate timetable
        const generator = new TimetableGenerator(config);
        const result = generator.generateClassTimetable();

        if (result.success) {
            messageContainer.innerHTML = ''; // Clear loading message
            showMessage('✓ Timetable generated successfully!', 'success');
            
            // Display results
            displayClassTimetable(result, config);
            displayFacultySchedules(result.facultySchedule, config);
            displayConstraintsStatus(result.constraints);
            
            // Switch to timetable tab
            document.querySelector('[data-tab="class-timetable-section"]').click();
        } else {
            showMessage(`Error: ${result.error}`, 'error');
        }
    } catch (error) {
        console.error('Error in timetable generation:', error);
        showMessage(`Error: ${error.message}`, 'error');
    }
}

/**
 * Display class timetable in table format
 */
function displayClassTimetable(result, config) {
    const container = document.getElementById('classTableContainer');
    const schedule = result.schedule;

    let html = '<table><thead><tr><th>Period</th>';
    
    // Add day headers
    config.workingDays.forEach(day => {
        html += `<th>${day}</th>`;
    });
    html += '</tr></thead><tbody>';

    // Add period rows
    for (let p = 1; p <= config.periodsPerDay; p++) {
        html += `<tr><td><strong>P${p}</strong></td>`;
        
        config.workingDays.forEach(day => {
            const slot = schedule.find(s => s.day === day && s.period === p);
            
            if (!slot) {
                html += '<td class="empty-cell">-</td>';
            } else if (slot.type === 'break') {
                html += '<td class="break-cell">SHORT BREAK</td>';
            } else if (slot.type === 'lunch') {
                html += '<td class="break-cell">LUNCH</td>';
            } else if (slot.type === 'lab') {
                html += `<td class="lab-cell"><strong>${slot.subject}</strong><br/>
                        (Lab)<br/>${slot.faculty}<br/>${slot.classroom}</td>`;
            } else if (slot.type === 'class') {
                html += `<td class="class-cell"><strong>${slot.subject}</strong><br/>
                        ${slot.faculty}<br/>${slot.classroom}</td>`;
            } else {
                html += '<td class="empty-cell">-</td>';
            }
        });
        
        html += '</tr>';
    }

    html += '</tbody></table>';
    container.innerHTML = html;
}

/**
 * Display faculty schedules
 */
function displayFacultySchedules(facultySchedule, config) {
    const container = document.getElementById('facultyAssignmentsContainer');
    let html = '';

    for (const [faculty, slots] of Object.entries(facultySchedule)) {
        html += `<div class="assignment-card faculty-subject-highlight">
                    <h4>👨‍🏫 ${faculty}</h4>`;
        
        if (slots.length === 0) {
            html += '<p>No assignments</p>';
        } else {
            slots.forEach(slot => {
                html += `<p>📅 ${slot.day} Period ${slot.period}: ${slot.subject} (${slot.classroom})</p>`;
            });
        }
        
        html += '</div>';
    }

    container.innerHTML = html || '<p class="placeholder">No faculty assignments</p>';
}

/**
 * Display constraints validation status
 */
function displayConstraintsStatus(constraints) {
    const container = document.getElementById('constraintStatus');
    let html = '';

    // Display satisfied constraints
    constraints.satisfied.forEach(constraint => {
        html += `<div class="constraint-item satisfied">
                    <span class="constraint-icon">✓</span>
                    <span class="constraint-text">${constraint}</span>
                 </div>`;
    });

    // Display violated constraints
    constraints.violated.forEach(constraint => {
        html += `<div class="constraint-item violated">
                    <span class="constraint-icon">✗</span>
                    <span class="constraint-text">${constraint}</span>
                 </div>`;
    });

    container.innerHTML = html || '<p class="placeholder">No constraints to validate</p>';
}

/**
 * Handle exam timetable generation
 */
function handleGenerateExamTimetable() {
    const messageContainer = document.getElementById('messageContainer');
    messageContainer.innerHTML = '';

    try {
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
            validation.errors.forEach(error => {
                showMessage(error, 'error');
            });
            return;
        }

        // Get subjects from main form
        const formData = collectFormData();
        if (formData.subjects.length === 0) {
            showMessage('Please add subjects first', 'error');
            return;
        }

        showMessage('Generating exam timetable...', 'info', 0);

        // Generate exam schedule
        const config = { ...formData, ...examData, semester: formData.semester };
        const generator = new TimetableGenerator(config);
        const result = generator.generateExamTimetable(
            formData.subjects,
            examData.startDate,
            examData.endDate,
            examData
        );

        if (result.success) {
            messageContainer.innerHTML = '';
            showMessage(`✓ Exam timetable generated for ${result.totalExams} exams!`, 'success');
            displayExamTimetable(result.examSchedules);
        } else {
            showMessage(`Error: ${result.error}`, 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showMessage(`Error: ${error.message}`, 'error');
    }
}

/**
 * Display exam timetable
 */
function displayExamTimetable(examSchedules) {
    const container = document.getElementById('examTableContainer');
    
    let html = '<table><thead><tr><th>Date</th><th>Subject</th><th>Subject Code</th><th>Time</th><th>Duration</th></tr></thead><tbody>';

    examSchedules.forEach(exam => {
        const dateStr = formatDate(exam.date);
        html += `<tr>
                    <td>${dateStr}</td>
                    <td>${exam.subject.name}</td>
                    <td>${exam.subjectCode}</td>
                    <td>${exam.startTime} - ${exam.endTime}</td>
                    <td>${exam.duration} min</td>
                 </tr>`;
    });

    html += '</tbody></table>';
    container.innerHTML = html;

    // Display subject exam status
    const statusContainer = document.getElementById('subjectExamStatusContainer');
    let statusHtml = '';

    examSchedules.forEach(exam => {
        statusHtml += `<div class="status-card">
                          <h4>📝 ${exam.subject.name}</h4>
                          <p>Code: ${exam.subjectCode}</p>
                          <p>Date: ${formatDate(exam.date)}</p>
                          <p>Time: ${exam.startTime} - ${exam.endTime}</p>
                       </div>`;
    });

    statusContainer.innerHTML = statusHtml || '<p class="placeholder">No exam schedules</p>';
}

/**
 * EXPORT HANDLERS
 * =====================================================================
 */
function setupExportHandlers() {
    // Print Class Timetable
    const printClassBtn = document.getElementById('printClassTableBtn');
    if (printClassBtn) {
        printClassBtn.addEventListener('click', () => {
            window.print();
        });
    }

    // Download Class Timetable PDF
    const downloadPDFBtn = document.getElementById('downloadPDFBtn');
    if (downloadPDFBtn) {
        downloadPDFBtn.addEventListener('click', () => {
            const content = document.getElementById('classTableContainer').innerHTML;
            downloadPDF(content, 'class-timetable.pdf');
        });
    }

    // Export Class Timetable CSV
    const exportCSVBtn = document.getElementById('exportCSVBtn');
    if (exportCSVBtn) {
        exportCSVBtn.addEventListener('click', () => {
            const rows = document.querySelectorAll('#classTableContainer table tbody tr');
            const data = [];
            rows.forEach(row => {
                const cells = row.querySelectorAll('td');
                data.push(Array.from(cells).map(cell => cell.textContent));
            });
            downloadCSV(data, 'class-timetable.csv');
        });
    }

    // Print Exam Timetable
    const printExamBtn = document.getElementById('printExamTableBtn');
    if (printExamBtn) {
        printExamBtn.addEventListener('click', () => {
            window.print();
        });
    }

    // Download Exam Timetable PDF
    const downloadExamPDFBtn = document.getElementById('downloadExamPDFBtn');
    if (downloadExamPDFBtn) {
        downloadExamPDFBtn.addEventListener('click', () => {
            const content = document.getElementById('examTableContainer').innerHTML;
            downloadPDF(content, 'exam-timetable.pdf');
        });
    }

    // Export Exam Timetable CSV
    const exportExamCSVBtn = document.getElementById('exportExamCSVBtn');
    if (exportExamCSVBtn) {
        exportExamCSVBtn.addEventListener('click', () => {
            const rows = document.querySelectorAll('#examTableContainer table tbody tr');
            const data = [];
            rows.forEach(row => {
                const cells = row.querySelectorAll('td');
                data.push(Array.from(cells).map(cell => cell.textContent));
            });
            downloadCSV(data, 'exam-timetable.csv');
        });
    }
}

/**
 * MISCELLANEOUS HANDLERS
 * =====================================================================
 */
function setupMiscHandlers() {
    // Dark Mode Toggle
    const darkModeBtn = document.getElementById('darkModeToggle');
    if (darkModeBtn) {
        darkModeBtn.addEventListener('click', toggleDarkMode);
    }
}

/**
 * Toggle dark mode
 */
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDarkMode = document.body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDarkMode);
}

/**
 * Load dark mode preference from storage
 */
function loadDarkModePreference() {
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
    }
}

/**
 * Handle load sample data
 */
function handleLoadSampleData() {
    fetch('data/sampleData.json')
        .then(response => response.json())
        .then(data => {
            populateFormWithData(data);
            showMessage('✓ Sample data loaded successfully', 'success');
        })
        .catch(error => {
            console.error('Error loading sample data:', error);
            showMessage('Error loading sample data', 'error');
        });
}

/**
 * Populate form with data
 */
function populateFormWithData(data) {
    document.getElementById('collegeName').value = data.collegeName || '';
    document.getElementById('departmentName').value = data.departmentName || '';
    document.getElementById('semester').value = data.semester || '';
    document.getElementById('academicYear').value = data.academicYear || '';
    document.getElementById('classSection').value = data.classSection || '';

    // Clear and add subjects
    const subjectsContainer = document.getElementById('subjectsContainer');
    subjectsContainer.innerHTML = '';
    data.subjects.forEach(subject => {
        const entryHTML = `
            <div class="subject-entry">
                <input type="text" class="subject-name" value="${subject.name}" required>
                <input type="text" class="subject-code" value="${subject.code}" required>
                <input type="number" class="subject-hours" value="${subject.hoursPerWeek}" required>
                <input type="checkbox" class="is-lab" ${subject.isLab ? 'checked' : ''}>
                <button type="button" class="btn btn-sm btn-remove" onclick="removeSubject(this)">Remove</button>
            </div>
        `;
        subjectsContainer.insertAdjacentHTML('beforeend', entryHTML);
    });

    // Clear and add faculty
    const facultyContainer = document.getElementById('facultyContainer');
    facultyContainer.innerHTML = '';
    data.faculty.forEach(fac => {
        const entryHTML = `
            <div class="faculty-entry">
                <input type="text" class="faculty-name" value="${fac.name}" required>
                <input type="text" class="faculty-subject" value="${fac.subject}" required>
                <input type="number" class="faculty-max-periods" value="${fac.maxPeriodsPerDay}" required>
                <button type="button" class="btn btn-sm btn-remove" onclick="removeFaculty(this)">Remove</button>
            </div>
        `;
        facultyContainer.insertAdjacentHTML('beforeend', entryHTML);
    });

    // Clear and add classrooms
    const classroomsContainer = document.getElementById('classroomsContainer');
    classroomsContainer.innerHTML = '';
    data.classrooms.forEach(room => {
        const entryHTML = `
            <div class="classroom-entry">
                <input type="text" class="classroom-name" value="${room.name}" required>
                <input type="text" class="classroom-type" value="${room.type}" required>
                <button type="button" class="btn btn-sm btn-remove" onclick="removeClassroom(this)">Remove</button>
            </div>
        `;
        classroomsContainer.insertAdjacentHTML('beforeend', entryHTML);
    });
}

/**
 * Handle reset all
 */
function handleResetAll() {
    if (confirm('Are you sure? This will clear all data.')) {
        document.getElementById('collegeName').value = '';
        document.getElementById('departmentName').value = '';
        document.getElementById('semester').value = '';
        document.getElementById('academicYear').value = '';
        document.getElementById('classSection').value = '';
        document.getElementById('periodsPerDay').value = '6';
        document.getElementById('periodDuration').value = '45';
        document.getElementById('shortBreakTime').value = '2';
        document.getElementById('lunchBreakTime').value = '4';
        
        document.getElementById('subjectsContainer').innerHTML = '<div class="subject-entry"><input type="text" class="subject-name" placeholder="Subject Name" required><input type="text" class="subject-code" placeholder="Subject Code" required><input type="number" class="subject-hours" placeholder="Hours/Week" min="1" max="6" value="3" required><input type="checkbox" class="is-lab" title="Is Lab Subject?"><button type="button" class="btn btn-sm btn-remove" onclick="removeSubject(this)">Remove</button></div>';
        
        document.getElementById('facultyContainer').innerHTML = '<div class="faculty-entry"><input type="text" class="faculty-name" placeholder="Faculty Name" required><input type="text" class="faculty-subject" placeholder="Subject Handles" required><input type="number" class="faculty-max-periods" placeholder="Max Periods/Day" min="1" max="6" value="4" required><button type="button" class="btn btn-sm btn-remove" onclick="removeFaculty(this)">Remove</button></div>';
        
        document.getElementById('classroomsContainer').innerHTML = '<div class="classroom-entry"><input type="text" class="classroom-name" placeholder="Classroom/Lab Name" required><input type="text" class="classroom-type" placeholder="Type (Classroom/Lab)" required><button type="button" class="btn btn-sm btn-remove" onclick="removeClassroom(this)">Remove</button></div>';
        
        document.getElementById('messageContainer').innerHTML = '';
        clearLocalStorage();
        
        showMessage('✓ All data cleared', 'success');
    }
}

// Initialize event handlers when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    loadDarkModePreference();
    initializeEventHandlers();
});
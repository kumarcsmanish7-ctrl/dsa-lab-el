/**
 * =====================================================================
 * DATA STRUCTURES MODULE - dataStructures.js
 * =====================================================================
 * This module implements essential data structures for the timetable
 * generator: Queue, Set, Map, and Adjacency List representations.
 * 
 * WHY THESE DATA STRUCTURES ARE CRITICAL:
 * =====================================
 * - Queue: For scheduling exams in FIFO order with constraints
 * - Set: For tracking occupied faculty/classroom slots (no duplicates)
 * - Map: For fast faculty-to-schedule lookups (O(1) average)
 * - Adjacency List: For subject-to-day allocation graph representation
 * - Array: Foundation for storing days, periods, subjects
 * - Objects: For structured data (Faculty, Subject, Classroom)
 */

/**
 * QUEUE DATA STRUCTURE
 * =====================================================================
 * Purpose: Store exams in a queue for Priority Queue-based scheduling
 * Time Complexity: O(1) for enqueue, dequeue, peek
 * Space Complexity: O(n) where n is number of exams
 */
class Queue {
    constructor() {
        this.items = [];
    }

    /**
     * Add exam to end of queue (FIFO)
     * @param {Object} exam - Exam object with subject, date, time
     */
    enqueue(exam) {
        this.items.push(exam);
    }

    /**
     * Remove exam from front of queue
     * @returns {Object} First exam in queue
     */
    dequeue() {
        return this.items.shift();
    }

    /**
     * View front exam without removing
     * @returns {Object} Front exam
     */
    peek() {
        return this.items.length > 0 ? this.items[0] : null;
    }

    /**
     * Check if queue is empty
     * @returns {Boolean}
     */
    isEmpty() {
        return this.items.length === 0;
    }

    /**
     * Get queue size
     * @returns {Number}
     */
    size() {
        return this.items.length;
    }

    /**
     * Clear queue
     */
    clear() {
        this.items = [];
    }

    /**
     * Get all items
     * @returns {Array}
     */
    getAll() {
        return [...this.items];
    }
}

/**
 * PRIORITY QUEUE DATA STRUCTURE
 * =====================================================================
 * Purpose: Schedule exams based on priority (semester preference)
 * Time Complexity: O(n) for insertion (maintains sorted order)
 * Space Complexity: O(n)
 */
class PriorityQueue {
    constructor() {
        this.items = [];
    }

    /**
     * Enqueue with priority (lower priority value = higher priority)
     * @param {Object} exam - Exam object
     * @param {Number} priority - Priority value
     */
    enqueue(exam, priority = 0) {
        const queueItem = { exam, priority };
        let added = false;

        for (let i = 0; i < this.items.length; i++) {
            if (queueItem.priority < this.items[i].priority) {
                this.items.splice(i, 0, queueItem);
                added = true;
                break;
            }
        }

        if (!added) {
            this.items.push(queueItem);
        }
    }

    dequeue() {
        const item = this.items.shift();
        return item ? item.exam : null;
    }

    peek() {
        return this.items.length > 0 ? this.items[0].exam : null;
    }

    isEmpty() {
        return this.items.length === 0;
    }

    size() {
        return this.items.length;
    }
}

/**
 * SET DATA STRUCTURE (Using JavaScript's built-in Set)
 * =====================================================================
 * Purpose: Track occupied slots for Faculty and Classrooms
 * Why: Prevents duplicates, O(1) lookup, prevents scheduling conflicts
 * 
 * Usage: 
 * - facultyOccupiedSlots: Set to store "Faculty_Day_Period" strings
 * - classroomOccupiedSlots: Set to store "Classroom_Day_Period" strings
 * 
 * Time Complexity: O(1) for add, has, delete operations
 * Space Complexity: O(n) where n is number of occupied slots
 */
class SlotTracker {
    constructor() {
        // Using JavaScript Set - efficient for unique slot tracking
        // Format: "Faculty_Name|Day|Period" or "Classroom|Day|Period"
        this.occupiedSlots = new Set();
    }

    /**
     * Mark a slot as occupied
     * @param {String} entityId - Faculty name or classroom name
     * @param {String} day - Day of week (Mon, Tue, etc.)
     * @param {Number} period - Period number
     */
    markOccupied(entityId, day, period) {
        const slotKey = `${entityId}|${day}|${period}`;
        this.occupiedSlots.add(slotKey);
    }

    /**
     * Check if slot is available
     * @param {String} entityId - Faculty or classroom
     * @param {String} day - Day of week
     * @param {Number} period - Period number
     * @returns {Boolean} true if available
     */
    isAvailable(entityId, day, period) {
        const slotKey = `${entityId}|${day}|${period}`;
        return !this.occupiedSlots.has(slotKey);
    }

    /**
     * Get all occupied slots for an entity
     * @param {String} entityId - Faculty or classroom
     * @returns {Array} Array of occupied day-period pairs
     */
    getOccupiedForEntity(entityId) {
        const occupied = [];
        for (const slot of this.occupiedSlots) {
            if (slot.startsWith(entityId + '|')) {
                occupied.push(slot.split('|').slice(1));
            }
        }
        return occupied;
    }

    /**
     * Clear all occupied slots
     */
    clear() {
        this.occupiedSlots.clear();
    }

    /**
     * Get total occupied slots
     */
    size() {
        return this.occupiedSlots.size;
    }
}

/**
 * MAP DATA STRUCTURE (Using JavaScript's built-in Map)
 * =====================================================================
 * Purpose: Map Faculty/Subjects to their assigned time slots
 * Why: O(1) lookup, maintains order, efficient for faculty schedules
 * 
 * Usage:
 * - Faculty → Array of assigned periods
 * - Subject → Array of time slots
 * 
 * Time Complexity: O(1) for get, set, has operations
 * Space Complexity: O(n) where n is number of unique keys
 */
class ScheduleMap {
    constructor() {
        // JavaScript Map for O(1) lookups
        this.facultySchedule = new Map(); // Faculty -> [slots]
        this.subjectSchedule = new Map(); // Subject -> [slots]
    }

    /**
     * Assign time slot to faculty
     * @param {String} facultyName - Faculty name
     * @param {Object} slot - {day, period, subject, classroom}
     */
    assignFacultySlot(facultyName, slot) {
        if (!this.facultySchedule.has(facultyName)) {
            this.facultySchedule.set(facultyName, []);
        }
        this.facultySchedule.get(facultyName).push(slot);
    }

    /**
     * Get faculty schedule
     * @param {String} facultyName - Faculty name
     * @returns {Array} Array of time slots
     */
    getFacultySchedule(facultyName) {
        return this.facultySchedule.get(facultyName) || [];
    }

    /**
     * Assign time slot to subject
     * @param {String} subjectCode - Subject code
     * @param {Object} slot - {day, period, faculty, classroom}
     */
    assignSubjectSlot(subjectCode, slot) {
        if (!this.subjectSchedule.has(subjectCode)) {
            this.subjectSchedule.set(subjectCode, []);
        }
        this.subjectSchedule.get(subjectCode).push(slot);
    }

    /**
     * Get subject schedule
     * @param {String} subjectCode - Subject code
     * @returns {Array} Array of time slots
     */
    getSubjectSchedule(subjectCode) {
        return this.subjectSchedule.get(subjectCode) || [];
    }

    /**
     * Get all faculty with assignments
     * @returns {Array} Array of faculty names
     */
    getAllFaculty() {
        return Array.from(this.facultySchedule.keys());
    }

    /**
     * Get all subjects with assignments
     * @returns {Array} Array of subject codes
     */
    getAllSubjects() {
        return Array.from(this.subjectSchedule.keys());
    }

    /**
     * Clear all assignments
     */
    clear() {
        this.facultySchedule.clear();
        this.subjectSchedule.clear();
    }
}

/**
 * ADJACENCY LIST DATA STRUCTURE
 * =====================================================================
 * Purpose: Represent subject allocation as a graph (Subject → Days)
 * Why: Shows which subjects are scheduled on which days
 * Applications: Constraint checking, visualization of schedule
 * 
 * Time Complexity: O(1) for edge addition, O(n) for traversal
 * Space Complexity: O(V + E) where V=subjects, E=day allocations
 */
class SubjectAllocationGraph {
    constructor() {
        // Adjacency list representation
        // Key: Subject Code
        // Value: Set of days on which subject is scheduled
        this.adjacencyList = new Map();
    }

    /**
     * Add subject to graph
     * @param {String} subjectCode - Subject code
     */
    addSubject(subjectCode) {
        if (!this.adjacencyList.has(subjectCode)) {
            this.adjacencyList.set(subjectCode, new Set());
        }
    }

    /**
     * Add day allocation for subject
     * @param {String} subjectCode - Subject code
     * @param {String} day - Day (Mon, Tue, etc.)
     */
    allocateDay(subjectCode, day) {
        this.addSubject(subjectCode);
        this.adjacencyList.get(subjectCode).add(day);
    }

    /**
     * Get all days for a subject
     * @param {String} subjectCode - Subject code
     * @returns {Array} Array of days
     */
    getDaysForSubject(subjectCode) {
        if (!this.adjacencyList.has(subjectCode)) {
            return [];
        }
        return Array.from(this.adjacencyList.get(subjectCode));
    }

    /**
     * Check if subject is allocated to day
     * @param {String} subjectCode - Subject code
     * @param {String} day - Day
     * @returns {Boolean}
     */
    isAllocatedToDay(subjectCode, day) {
        if (!this.adjacencyList.has(subjectCode)) {
            return false;
        }
        return this.adjacencyList.get(subjectCode).has(day);
    }

    /**
     * Get all subjects
     * @returns {Array} Array of subject codes
     */
    getAllSubjects() {
        return Array.from(this.adjacencyList.keys());
    }

    /**
     * Get all allocations
     * @returns {Object} Subject -> Days mapping
     */
    getAllAllocations() {
        const result = {};
        for (const [subject, days] of this.adjacencyList) {
            result[subject] = Array.from(days);
        }
        return result;
    }

    /**
     * Clear graph
     */
    clear() {
        this.adjacencyList.clear();
    }
}

/**
 * TIMETABLE SLOT OBJECT
 * =====================================================================
 * Represents a single slot in the timetable
 */
class TimetableSlot {
    constructor(day, period, type = 'class') {
        this.day = day;
        this.period = period;
        this.type = type; // 'class', 'break', 'lunch', 'lab', 'empty'
        this.subject = null;
        this.subjectCode = null;
        this.faculty = null;
        this.classroom = null;
        this.startTime = null;
        this.endTime = null;
    }

    /**
     * Assign class to slot
     * @param {Object} classData - {subject, subjectCode, faculty, classroom}
     */
    assignClass(classData) {
        this.type = 'class';
        this.subject = classData.subject;
        this.subjectCode = classData.subjectCode;
        this.faculty = classData.faculty;
        this.classroom = classData.classroom;
    }

    /**
     * Mark as break
     * @param {String} breakType - 'break' or 'lunch'
     */
    markAsBreak(breakType = 'break') {
        this.type = breakType;
    }

    /**
     * Check if slot is empty
     */
    isEmpty() {
        return this.type === 'empty' || this.subject === null;
    }
}

/**
 * FACULTY OBJECT
 * =====================================================================
 * Represents a faculty member with constraints
 */
class Faculty {
    constructor(name, subject, maxPeriodsPerDay = 4) {
        this.name = name;
        this.subject = subject; // Subject they teach
        this.maxPeriodsPerDay = maxPeriodsPerDay;
        this.periodsAssignedToday = 0; // Tracks today's assignment count
        this.allAssignments = []; // Complete schedule
    }

    /**
     * Check if faculty can take another period today
     */
    canTeachToday() {
        return this.periodsAssignedToday < this.maxPeriodsPerDay;
    }

    /**
     * Add assignment to faculty
     * @param {Object} assignment - {day, period, subject, classroom}
     */
    addAssignment(assignment) {
        this.allAssignments.push(assignment);
    }

    /**
     * Get faculty summary
     */
    getSummary() {
        return {
            name: this.name,
            subject: this.subject,
            totalAssignments: this.allAssignments.length,
            maxPerDay: this.maxPeriodsPerDay
        };
    }
}

/**
 * SUBJECT OBJECT
 * =====================================================================
 * Represents a subject with scheduling constraints
 */
class Subject {
    constructor(name, code, hoursPerWeek, isLab = false) {
        this.name = name;
        this.code = code;
        this.hoursPerWeek = hoursPerWeek;
        this.isLab = isLab;
        this.scheduledHours = 0; // Track assigned hours
        this.assignments = []; // All time slots
    }

    /**
     * Check if subject needs more scheduling
     */
    needsMoreScheduling() {
        return this.scheduledHours < this.hoursPerWeek;
    }

    /**
     * Add assignment
     * @param {Object} assignment - {day, period, faculty, classroom}
     */
    addAssignment(assignment) {
        this.assignments.push(assignment);
        this.scheduledHours += 1; // 1 period per assignment
    }

    /**
     * Get subject summary
     */
    getSummary() {
        return {
            name: this.name,
            code: this.code,
            hoursRequired: this.hoursPerWeek,
            hoursScheduled: this.scheduledHours,
            isLab: this.isLab,
            status: this.needsMoreScheduling() ? 'Incomplete' : 'Complete'
        };
    }
}

/**
 * CLASSROOM OBJECT
 * =====================================================================
 * Represents a classroom or lab
 */
class Classroom {
    constructor(name, type = 'Classroom') {
        this.name = name;
        this.type = type; // 'Classroom' or 'Lab'
        this.assignments = [];
    }

    /**
     * Add assignment
     * @param {Object} assignment - {day, period, subject, faculty}
     */
    addAssignment(assignment) {
        this.assignments.push(assignment);
    }

    /**
     * Get summary
     */
    getSummary() {
        return {
            name: this.name,
            type: this.type,
            utilizationCount: this.assignments.length
        };
    }
}

/**
 * EXAM SCHEDULE OBJECT
 * =====================================================================
 * Represents a single exam in the schedule
 */
class ExamSchedule {
    constructor(subject, date, startTime, endTime, duration) {
        this.subject = subject;
        this.subjectCode = subject.code || '';
        this.date = date; // JavaScript Date object
        this.startTime = startTime; // HH:MM format
        this.endTime = endTime;
        this.duration = duration; // in minutes
        this.hasPassed = false;
    }

    /**
     * Get exam details
     */
    getDetails() {
        return {
            subject: this.subject,
            date: this.date.toISOString().split('T')[0],
            time: `${this.startTime} - ${this.endTime}`,
            duration: this.duration
        };
    }
}
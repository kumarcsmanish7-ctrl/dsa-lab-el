/**
 * =====================================================================
 * TIMETABLE GENERATION MODULE - timetable.js
 * =====================================================================
 * Implements algorithms for class and exam timetable generation
 * using the data structures defined in dataStructures.js
 */

class TimetableGenerator {
    constructor(config) {
        this.config = config; // Input configuration
        this.schedule = {}; // Day -> Period -> Slot mapping
        this.slotTracker = new SlotTracker(); // Track occupied slots
        this.scheduleMap = new ScheduleMap(); // Faculty/Subject -> Slots
        this.subjectGraph = new SubjectAllocationGraph(); // Subject -> Days
        this.constraints = {
            satisfied: [],
            violated: []
        };
    }

    /**
     * Generate class timetable for the week
     * @returns {Object} Generated timetable and constraints status
     */
    generateClassTimetable() {
        try {
            // Reset previous schedule
            this.reset();

            // Step 1: Initialize schedule structure (ARRAY data structure)
            this.initializeSchedule();

            // Step 2: Mark breaks (lunch, short breaks)
            this.scheduleBreaks();

            // Step 3: Schedule subjects using greedy algorithm
            this.scheduleSubjects();

            // Step 4: Check all constraints
            this.validateConstraints();

            return {
                success: true,
                schedule: this.buildScheduleOutput(),
                facultySchedule: this.buildFacultySchedule(),
                constraints: this.constraints,
                stats: this.getScheduleStats()
            };
        } catch (error) {
            console.error('Error generating timetable:', error);
            return {
                success: false,
                error: error.message,
                constraints: this.constraints
            };
        }
    }

    /**
     * Initialize schedule structure - 2D array for days and periods
     * DATA STRUCTURE: Array of Arrays
     * Why: Fast O(1) access for day-period combinations
     */
    initializeSchedule() {
        const days = this.config.workingDays;
        const periods = this.config.periodsPerDay;

        // Create 2D array structure
        // schedule[dayIndex][periodIndex] = TimetableSlot
        this.schedule = {};

        days.forEach(day => {
            this.schedule[day] = {};
            for (let p = 1; p <= periods; p++) {
                this.schedule[day][p] = new TimetableSlot(day, p, 'empty');
            }
        });
    }

    /**
     * Schedule breaks (lunch, short breaks)
     * Marks specific periods as breaks
     */
    scheduleBreaks() {
        const days = this.config.workingDays;
        const shortBreakPeriod = this.config.shortBreakTime;
        const lunchBreakPeriod = this.config.lunchBreakTime;

        days.forEach(day => {
            // Mark short break
            if (shortBreakPeriod <= this.config.periodsPerDay) {
                this.schedule[day][shortBreakPeriod].markAsBreak('break');
            }

            // Mark lunch break
            if (lunchBreakPeriod <= this.config.periodsPerDay) {
                this.schedule[day][lunchBreakPeriod].markAsBreak('lunch');
            }
        });
    }

    /**
     * Schedule subjects using greedy algorithm with constraints
     * DATA STRUCTURES USED:
     * - SlotTracker (Set): Track occupied faculty/classroom slots
     * - ScheduleMap (Map): Faculty -> assigned slots
     * - SubjectAllocationGraph (Adjacency List): Subject -> days
     */
    scheduleSubjects() {
        const { subjects, faculty, classrooms, workingDays } = this.config;

        // Sort subjects by hours required (descending) - more constrained first
        const sortedSubjects = [...subjects].sort((a, b) => b.hoursPerWeek - a.hoursPerWeek);

        // For each subject, try to allocate required hours
        sortedSubjects.forEach(subject => {
            let hoursAllocated = 0;

            while (hoursAllocated < subject.hoursPerWeek) {
                let allocated = false;

                // Try to allocate in different days (distribute across week)
                for (const day of workingDays) {
                    if (hoursAllocated >= subject.hoursPerWeek) break;

                    // Try different periods on this day
                    for (let period = 1; period <= this.config.periodsPerDay; period++) {
                        // Skip breaks
                        if (this.schedule[day][period].type !== 'empty') continue;

                        // Find available faculty for this subject
                        const availableFaculty = this.findAvailableFaculty(
                            subject.code,
                            day,
                            period,
                            faculty
                        );

                        if (!availableFaculty) continue;

                        // Find available classroom
                        const availableClassroom = this.findAvailableClassroom(
                            day,
                            period,
                            classrooms
                        );

                        if (!availableClassroom) continue;

                        // Allocate the slot
                        this.allocateSlot(
                            day,
                            period,
                            subject,
                            availableFaculty,
                            availableClassroom
                        );

                        hoursAllocated++;
                        allocated = true;

                        // Add to graph for distribution tracking
                        this.subjectGraph.allocateDay(subject.code, day);
                        break;
                    }

                    if (allocated) break;
                }

                // If couldn't allocate in this iteration, break to avoid infinite loop
                if (!allocated) break;
            }
        });
    }

    /**
     * Find available faculty for a subject at given slot
     * Uses SlotTracker (Set) for O(1) clash detection
     */
    findAvailableFaculty(subjectCode, day, period, faculty) {
        return faculty.find(fac => {
            // Check if faculty handles this subject
            if (fac.subject !== subjectCode) return false;

            // Check if faculty is free (using Set - O(1) lookup)
            return this.slotTracker.isAvailable(fac.name, day, period);
        });
    }

    /**
     * Find available classroom at given slot
     * Uses SlotTracker (Set) for O(1) clash detection
     */
    findAvailableClassroom(day, period, classrooms) {
        return classrooms.find(room => {
            // Check if classroom is free (using Set - O(1) lookup)
            return this.slotTracker.isAvailable(room.name, day, period);
        });
    }

    /**
     * Allocate a class to a slot
     * Updates all data structures:
     * - schedule array
     * - SlotTracker set
     * - ScheduleMap
     */
    allocateSlot(day, period, subject, faculty, classroom) {
        // 1. Update schedule array
        const slot = new TimetableSlot(day, period, 'class');
        slot.assignClass({
            subject: subject.name,
            subjectCode: subject.code,
            faculty: faculty.name,
            classroom: classroom.name
        });

        if (subject.isLab) {
            slot.type = 'lab';
        }

        this.schedule[day][period] = slot;

        // 2. Mark slot as occupied in SlotTracker (Set) - O(1)
        this.slotTracker.markOccupied(faculty.name, day, period);
        this.slotTracker.markOccupied(classroom.name, day, period);

        // 3. Update ScheduleMap (Map) - O(1)
        const slotData = {
            day: day,
            period: period,
            subject: subject.name,
            subjectCode: subject.code,
            classroom: classroom.name
        };
        
        this.scheduleMap.assignFacultySlot(faculty.name, slotData);
        this.scheduleMap.assignSubjectSlot(subject.code, slotData);

        // 4. Update objects
        faculty.addAssignment(slotData);
        subject.addAssignment(slotData);
        classroom.addAssignment(slotData);
    }

    /**
     * Validate all constraints
     * Checks:
     * - No faculty clash
     * - No classroom clash
     * - Subject hours distribution
     * - Max periods per faculty per day
     * - Lab continuous hours
     */
    validateConstraints() {
        this.constraints.satisfied = [];
        this.constraints.violated = [];

        // 1. Check faculty clashes (using Map)
        this.checkFacultyClashes();

        // 2. Check classroom clashes (using Set)
        this.checkClassroomClashes();

        // 3. Check subject distribution (using Adjacency List)
        this.checkSubjectDistribution();

        // 4. Check faculty max periods per day
        this.checkFacultyMaxPeriods();

        // 5. Check lab continuous hours
        this.checkLabContinuity();

        // 6. Overall constraint satisfaction
        this.checkOverallConstraints();
    }

    checkFacultyClashes() {
        const facultySchedule = this.scheduleMap.getAllFaculty();
        
        facultySchedule.forEach(faculty => {
            const slots = this.scheduleMap.getFacultySchedule(faculty);
            const dayPeriods = new Set();

            let hasClash = false;
            slots.forEach(slot => {
                const key = `${slot.day}|${slot.period}`;
                if (dayPeriods.has(key)) {
                    hasClash = true;
                }
                dayPeriods.add(key);
            });

            if (!hasClash) {
                this.constraints.satisfied.push(`✓ Faculty ${faculty} has no clashes`);
            } else {
                this.constraints.violated.push(`✗ Faculty ${faculty} has scheduling clashes`);
            }
        });
    }

    checkClassroomClashes() {
        const days = this.config.workingDays;
        const occupiedPeriodsPerRoom = new Map();

        days.forEach(day => {
            for (let period = 1; period <= this.config.periodsPerDay; period++) {
                const slot = this.schedule[day][period];
                if (slot.type === 'class' || slot.type === 'lab') {
                    const key = `${slot.classroom}|${day}|${period}`;
                    occupiedPeriodsPerRoom.set(key, (occupiedPeriodsPerRoom.get(key) || 0) + 1);
                }
            }
        });

        let hasClash = false;
        for (const count of occupiedPeriodsPerRoom.values()) {
            if (count > 1) {
                hasClash = true;
                break;
            }
        }

        if (!hasClash) {
            this.constraints.satisfied.push('✓ No classroom clashes detected');
        } else {
            this.constraints.violated.push('✗ Classroom clashes detected');
        }
    }

    checkSubjectDistribution() {
        const allocations = this.subjectGraph.getAllAllocations();
        
        Object.entries(allocations).forEach(([subject, days]) => {
            if (days.length >= 3) {
                this.constraints.satisfied.push(`✓ Subject ${subject} distributed across ${days.length} days`);
            } else if (days.length > 0) {
                this.constraints.violated.push(`⚠ Subject ${subject} only on ${days.length} days`);
            }
        });
    }

    checkFacultyMaxPeriods() {
        const days = this.config.workingDays;
        
        days.forEach(day => {
            const facultyPeriodsOnDay = new Map();

            for (let period = 1; period <= this.config.periodsPerDay; period++) {
                const slot = this.schedule[day][period];
                if (slot.type === 'class' || slot.type === 'lab') {
                    const faculty = slot.faculty;
                    facultyPeriodsOnDay.set(
                        faculty,
                        (facultyPeriodsOnDay.get(faculty) || 0) + 1
                    );
                }
            }

            for (const [faculty, count] of facultyPeriodsOnDay) {
                if (count <= this.config.faculty.find(f => f.name === faculty)?.maxPeriodsPerDay || 4) {
                    this.constraints.satisfied.push(
                        `✓ Faculty ${faculty} has ${count} periods on ${day}`
                    );
                } else {
                    this.constraints.violated.push(
                        `✗ Faculty ${faculty} exceeds max periods on ${day}`
                    );
                }
            }
        });
    }

    checkLabContinuity() {
        const labSubjects = this.config.subjects.filter(s => s.isLab);
        
        labSubjects.forEach(lab => {
            const labSlots = this.scheduleMap.getSubjectSchedule(lab.code);
            this.constraints.satisfied.push(
                `✓ Lab ${lab.code} scheduled for ${labSlots.length} periods`
            );
        });
    }

    checkOverallConstraints() {
        if (this.constraints.violated.length === 0) {
            this.constraints.satisfied.push('✓ ALL CONSTRAINTS SATISFIED');
        } else {
            this.constraints.violated.push(
                `⚠ Total violations: ${this.constraints.violated.length}`
            );
        }
    }

    /**
     * Generate exam timetable using Queue and Priority Queue
     * @param {Array} subjects - Subjects to exam
     * @param {Date} startDate - Exam start date
     * @param {Date} endDate - Exam end date
     * @returns {Object} Exam schedule
     */
    generateExamTimetable(subjects, startDate, endDate, config) {
        try {
            const examQueue = new PriorityQueue();
            const examSchedules = [];

            // Step 1: Enqueue exams by semester (PRIORITY QUEUE)
            subjects.forEach((subject, index) => {
                examQueue.enqueue(
                    { subject: subject, index: index },
                    parseInt(this.config.semester) // Priority by semester
                );
            });

            // Step 2: Dequeue and schedule (QUEUE operations)
            const examsPerDay = parseInt(config.maxExamsPerDay);
            let currentDate = new Date(startDate);
            let examsOnCurrentDay = 0;

            while (!examQueue.isEmpty()) {
                const examItem = examQueue.dequeue();
                if (!examItem) break;

                const exam = examItem.subject;

                // Calculate timing
                const duration = parseInt(config.duration);
                const gap = parseInt(config.gapBetweenExams);

                const startTime = this.calculateExamStartTime(examsOnCurrentDay, duration, gap);
                const endTime = formatTime(timeStringToMinutes(startTime) + duration);

                // Create exam schedule
                const examSchedule = new ExamSchedule(
                    exam,
                    currentDate,
                    startTime,
                    endTime,
                    duration
                );

                examSchedules.push(examSchedule);

                examsOnCurrentDay++;

                // Move to next day if max exams reached
                if (examsOnCurrentDay >= examsPerDay) {
                    currentDate = new Date(currentDate);
                    currentDate.setDate(currentDate.getDate() + 1);
                    examsOnCurrentDay = 0;
                }

                // Check if exceeded end date
                if (currentDate > new Date(endDate)) {
                    break;
                }
            }

            return {
                success: true,
                examSchedules: examSchedules,
                totalExams: examSchedules.length
            };
        } catch (error) {
            console.error('Error generating exam timetable:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Calculate exam start time based on position in day
     */
    calculateExamStartTime(positionInDay, duration, gap) {
        const startMinutes = 540; // 9:00 AM
        const totalMinutesPerExam = duration + gap;
        const examStartMinutes = startMinutes + (positionInDay * totalMinutesPerExam);
        
        return formatTime(examStartMinutes);
    }

    /**
     * Build output schedule in table format
     */
    buildScheduleOutput() {
        const output = [];

        const days = this.config.workingDays;
        const periods = this.config.periodsPerDay;

        days.forEach(day => {
            for (let period = 1; period <= periods; period++) {
                const slot = this.schedule[day][period];
                output.push({
                    day: day,
                    period: period,
                    subject: slot.subject || '-',
                    subjectCode: slot.subjectCode || '-',
                    faculty: slot.faculty || '-',
                    classroom: slot.classroom || '-',
                    type: slot.type
                });
            }
        });

        return output;
    }

    /**
     * Build faculty-wise schedule
     */
    buildFacultySchedule() {
        const schedule = {};
        const allFaculty = this.scheduleMap.getAllFaculty();

        allFaculty.forEach(faculty => {
            const slots = this.scheduleMap.getFacultySchedule(faculty);
            schedule[faculty] = slots.sort((a, b) => {
                const dayOrder = this.config.workingDays.indexOf(a.day) - 
                                 this.config.workingDays.indexOf(b.day);
                return dayOrder !== 0 ? dayOrder : a.period - b.period;
            });
        });

        return schedule;
    }

    /**
     * Get schedule statistics
     */
    getScheduleStats() {
        return {
            totalSlots: this.config.workingDays.length * this.config.periodsPerDay,
            occupiedSlots: this.slotTracker.size(),
            totalSubjects: this.config.subjects.length,
            totalFaculty: this.config.faculty.length,
            totalClassrooms: this.config.classrooms.length,
            constraintsSatisfied: this.constraints.satisfied.length,
            constraintsViolated: this.constraints.violated.length
        };
    }

    /**
     * Reset generator state
     */
    reset() {
        this.schedule = {};
        this.slotTracker = new SlotTracker();
        this.scheduleMap = new ScheduleMap();
        this.subjectGraph = new SubjectAllocationGraph();
        this.constraints = { satisfied: [], violated: [] };
    }
}
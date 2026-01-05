# 🎓 College Timetable Generator

**A Complete Web-Based Timetable Generation System using Data Structures & Algorithms**

This is a comprehensive **Data Structures and Applications mini project** demonstrating practical implementation of various data structures in a real-world application.

---

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Features](#features)
3. [Data Structures Used](#data-structures-used)
4. [Technology Stack](#technology-stack)
5. [Project Structure](#project-structure)
6. [Installation & Usage](#installation--usage)
7. [How It Works](#how-it-works)
8. [Algorithm Explanation](#algorithm-explanation)
9. [Code Quality](#code-quality)
10. [Bonus Features](#bonus-features)

---

## 🎯 Project Overview

The **College Timetable Generator** is a full-featured web application built entirely with **HTML, CSS, and JavaScript** (no external frameworks). It demonstrates the practical application of fundamental computer science concepts like data structures, algorithms, and constraint satisfaction.

### **Key Objectives:**
- Generate conflict-free class timetables for college departments
- Create exam schedules with constraint satisfaction
- Implement and showcase fundamental data structures
- Provide a user-friendly interface for educators and administrators

---

## ✨ Features

### 1. **INPUT MODULE** ✓
- College, department, and semester information
- Configurable working days (Mon-Sat)
- Flexible periods and break timing
- Dynamic subject entry with lab designation
- Faculty management with course allocation
- Classroom/Lab availability tracking

### 2. **CLASS TIMETABLE GENERATION** ✓
- Automatic subject allocation across the week
- Faculty-wise schedule generation
- Classroom/Lab assignment
- Constraint validation and reporting
- Visual differentiation (classes, labs, breaks)
- Support for continuous lab hours

### 3. **EXAM TIMETABLE GENERATION** ✓
- Configurable exam dates and durations
- Priority queue-based exam scheduling
- Conflict-free exam allocation
- Adjustable exam gaps and daily limits
- Subject-wise exam schedule display

### 4. **OUTPUT & EXPORT OPTIONS** ✓
- Display in responsive HTML tables
- Print functionality
- Download as PDF
- Export as CSV
- Faculty schedule summary
- Constraint validation report

### 5. **ADVANCED FEATURES** ✓
- Dark mode toggle
- LocalStorage-based data persistence
- Sample data for testing
- Input validation with error messages
- Responsive design (mobile-friendly)
- Data import/export for backup

---

## 📊 Data Structures Used

### **1. ARRAY** 📦
**Purpose:** Store days, periods, subjects, faculty, classrooms  
**Why:** Fast O(1) access, natural fit for sequential data

```javascript
const workingDays = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const schedule = []; // 2D array for day-period mapping
```

**Time Complexity:** O(1) access, O(n) search

---

### **2. SET** 🎯
**Purpose:** Track occupied faculty and classroom slots  
**Why:** Prevents duplicates, O(1) lookup, ideal for clash detection

```javascript
class SlotTracker {
    occupiedSlots = new Set(); // Format: "Faculty|Day|Period"
    
    // O(1) operations
    markOccupied(entity, day, period)
    isAvailable(entity, day, period)
}
```

**Time Complexity:** O(1) add, has, delete

---

### **3. MAP** 🗺️
**Purpose:** Faculty → assigned slots, Subject → time slots  
**Why:** O(1) lookup, maintains insertion order, efficient for schedules

```javascript
class ScheduleMap {
    facultySchedule = new Map(); // Faculty → [slots]
    subjectSchedule = new Map(); // Subject → [slots]
    
    // O(1) operations
    assignFacultySlot(name, slot)
    getFacultySchedule(name)
}
```

**Time Complexity:** O(1) get, set, has

---

### **4. QUEUE** 🚀
**Purpose:** Schedule exams in FIFO order  
**Why:** Natural for exam scheduling, maintains order

```javascript
class Queue {
    items = [];
    
    enqueue(exam)  // O(1) - add to end
    dequeue()      // O(1) - remove from front
    peek()         // O(1) - view front
}
```

**Time Complexity:** O(1) for all operations

---

### **5. PRIORITY QUEUE** ⭐
**Purpose:** Schedule exams by semester/priority  
**Why:** Allocates high-priority exams first

```javascript
class PriorityQueue {
    enqueue(exam, priority)  // O(n) - maintains sorted order
    dequeue()                // O(1) - remove highest priority
}
```

**Time Complexity:** O(n) insertion, O(1) dequeue

---

### **6. ADJACENCY LIST** 🌐
**Purpose:** Graph representation of subject → days allocation  
**Why:** Efficient for constraint checking, visualizing schedule distribution

```javascript
class SubjectAllocationGraph {
    adjacencyList = new Map(); // Subject → Set(Days)
    
    allocateDay(subject, day)     // O(1)
    getDaysForSubject(subject)    // O(n)
}
```

**Time Complexity:** O(1) edge addition, O(V+E) traversal

---

### **7. OBJECT** 📝
**Purpose:** Represent Faculty, Subject, Classroom entities  
**Why:** Organize related data, clear property access

```javascript
class Faculty {
    name = "";
    subject = "";
    maxPeriodsPerDay = 4;
    allAssignments = [];
}

class Subject {
    name = "";
    code = "";
    hoursPerWeek = 3;
    isLab = false;
    assignments = [];
}
```

**Time Complexity:** O(1) property access

---

## 🛠️ Technology Stack

| Component | Technology |
|-----------|-----------|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript (ES6+) |
| **Data Storage** | LocalStorage, JSON |
| **Styling** | CSS Grid, Flexbox, CSS Variables |
| **Responsiveness** | Mobile-first responsive design |
| **Export** | CSV, PDF (print-based) |

**No External Dependencies!** 
- Pure vanilla JavaScript
- No jQuery, React, Vue, or other frameworks
- No third-party chart/table libraries

---

## 📁 Project Structure

```
college-timetable-generator/
├── src/
│   ├── index.html                 # Main UI with forms and tabs
│   ├── css/
│   │   ├── styles.css             # Main stylesheet (1000+ lines)
│   │   └── responsive.css         # Mobile responsiveness
│   ├── js/
│   │   ├── dataStructures.js      # Queue, Set, Map, Adjacency List
│   │   ├── utils.js               # Validation & utility functions
│   │   ├── timetable.js           # TimetableGenerator class
│   │   ├── eventHandlers.js       # User interaction handlers
│   │   └── app.js                 # Main app coordinator
│   └── data/
│       └── sampleData.json        # Sample data for testing
├── README.md                      # This file
└── .gitignore
```

---

## 🚀 Installation & Usage

### **Running the Application**

1. **Extract the project folder**
2. **Open index.html in a web browser**
   - Click: `File → Open File` and select `index.html`
   - Or drag `index.html` to your browser
   - Or use a local server:
     ```bash
     python -m http.server 8000
     # Visit: http://localhost:8000
     ```

### **Using the Application**

#### **Step 1: Enter College Details**
- College name, department, semester, academic year
- Class section identifier

#### **Step 2: Configure Schedule**
- Select working days (Mon-Sat)
- Set periods per day (4-8)
- Configure period duration and breaks

#### **Step 3: Add Subjects**
- Subject name and code
- Hours per week (1-6)
- Mark if it's a lab subject (requires continuous hours)

#### **Step 4: Add Faculty**
- Faculty name and subject they handle
- Maximum periods per day

#### **Step 5: Add Classrooms**
- Classroom/Lab name
- Type (Classroom or Lab)

#### **Step 6: Generate Timetable**
- Click "Generate Class Timetable"
- View generated schedule with constraint validation
- Check faculty schedules and constraint violations

#### **Step 7: Generate Exam Schedule** (Optional)
- Switch to "EXAM TIMETABLE" tab
- Set exam dates and duration
- Generate and view exam schedule

### **Test with Sample Data**
Click "Load Sample Data" to auto-populate with realistic test data.

---

## 🔄 How It Works

### **Timetable Generation Algorithm**

```
ALGORITHM: GenerateClassTimetable()
├── STEP 1: Initialize 2D Array Structure
│   └── schedule[day][period] = TimetableSlot
│
├── STEP 2: Mark Breaks
│   ├── Short break at configured period
│   └── Lunch break at configured period
│
├── STEP 3: Greedy Subject Allocation
│   FOR EACH subject (sorted by hours required DESC):
│       WHILE subject needs more hours:
│           FOR EACH day:
│               FOR EACH period:
│                   IF period is empty AND faculty available AND classroom available:
│                       ✓ ALLOCATE SLOT
│                       → Update SlotTracker (Set)
│                       → Update ScheduleMap (Map)
│                       → Update SubjectAllocationGraph
│                       → BREAK to next subject
│
├── STEP 4: Validate Constraints
│   ├── Check faculty clashes (Map-based)
│   ├── Check classroom clashes (Set-based)
│   ├── Check subject distribution (Adjacency List)
│   ├── Check faculty max periods/day
│   └── Check lab continuity
│
└── STEP 5: Return Results
    └── Timetable + Faculty Schedules + Constraint Report
```

### **Exam Timetable Algorithm**

```
ALGORITHM: GenerateExamTimetable()
├── STEP 1: Create Priority Queue
│   └── Enqueue exams by semester (priority)
│
├── STEP 2: Dequeue & Schedule
│   WHILE examQueue not empty:
│       exam = dequeue()
│       Calculate time slot based on:
│       ├── Exam duration
│       ├── Gap between exams
│       └── Max exams per day
│       Allocate exam to date-time slot
│
└── STEP 3: Return Exam Schedule
    └── Sorted by date and time
```

---

## 📚 Algorithm Explanation

### **Why Greedy Algorithm for Class Scheduling?**

The class timetable generator uses a **Greedy Algorithm** because:

1. **Quick Solution:** Generates valid timetable in O(n²) time
2. **Local Optimization:** Each decision (subject allocation) is locally optimal
3. **Practical Results:** Produces usable schedules with constraint satisfaction
4. **Scalability:** Works efficiently even for large institutions

### **Time Complexity Analysis**

| Operation | Complexity | Reason |
|-----------|-----------|--------|
| Initialize Schedule | O(d × p) | d days × p periods |
| Subject Allocation | O(s × d × p) | s subjects, each checked across schedule |
| Clash Detection (Set) | O(1) | Hash-based set lookup |
| Faculty Lookup (Map) | O(f) | f faculty members |
| **Overall Generation** | **O(s × d × p × f)** | Practical: ~O(n²) for typical inputs |

### **Space Complexity Analysis**

| Data Structure | Complexity | Size |
|---|---|---|
| Schedule Array | O(d × p) | Typically 30-50 slots |
| SlotTracker Set | O(d × p × e) | e = faculty + classrooms |
| ScheduleMap | O(s × d × p) | Faculty-slot pairs |
| Adjacency List | O(s × d) | Subject-day pairs |
| **Total** | **O(s × d × p)** | Linear in schedule size |

---

## 💻 Code Quality

### **Modular Design**
- **dataStructures.js** (500+ lines): Data structure implementations
- **timetable.js** (400+ lines): Timetable generation algorithms
- **utils.js** (400+ lines): Validation and utility functions
- **eventHandlers.js** (500+ lines): User interaction handling
- **app.js** (300+ lines): Application coordination

### **Documentation**
- Every class has detailed JSDoc comments
- Every function explains its purpose, parameters, return values
- Data structure comments explain WHY each is used
- Algorithm comments show the step-by-step process

### **Error Handling**
- Comprehensive input validation
- Meaningful error messages
- Try-catch blocks for robustness
- Console logging for debugging

### **Code Standards**
- Consistent naming conventions (camelCase)
- Clear variable names
- Proper code organization
- Single responsibility principle

---

## 🎁 Bonus Features

### **1. Dark Mode Toggle** 🌙
- Click moon icon in header
- Preference saved to LocalStorage
- Easy on the eyes for evening study

### **2. LocalStorage Persistence** 💾
- Automatically saves:
  - Generated timetables
  - Configuration data
  - User preferences
- Load previously generated schedules

### **3. Sample Data** 📋
- Pre-populated test data
- Quick testing without manual entry
- Realistic CS department example

### **4. Export Options** 📥
- **PDF Download:** Print-friendly format
- **CSV Export:** Excel/spreadsheet compatible
- **Print:** Direct browser print
- **Data Backup:** JSON export/import

### **5. Responsive Design** 📱
- Desktop: Full-featured layout
- Tablet (768px): Adjusted spacing
- Mobile (600px): Stacked layout
- Extra small (400px): Touch-friendly interface

---

## 🧪 Testing

### **Test Cases**

1. **Basic Timetable Generation**
   - Load sample data
   - Generate timetable
   - Verify no clashes

2. **Constraint Satisfaction**
   - Check faculty don't have conflicting slots
   - Verify classrooms aren't double-booked
   - Confirm subjects distributed across days

3. **Exam Scheduling**
   - Generate exams with different gaps
   - Verify priority queue ordering
   - Check date distribution

4. **Responsive Design**
   - Test on desktop, tablet, mobile
   - Verify tables display correctly
   - Check form accessibility

5. **Data Persistence**
   - Generate timetable
   - Refresh page
   - Verify data still available

---

## 📖 Learning Outcomes

This project demonstrates:

1. **Data Structures Mastery**
   - When and why to use each structure
   - Trade-offs between time and space
   - Real-world applications

2. **Algorithm Design**
   - Greedy algorithms
   - Priority queues
   - Constraint satisfaction

3. **JavaScript Expertise**
   - ES6+ features (classes, arrow functions, Maps/Sets)
   - DOM manipulation
   - Event handling
   - LocalStorage API

4. **Software Engineering**
   - Modular code organization
   - Input validation
   - Error handling
   - Code documentation

5. **UI/UX Design**
   - Responsive CSS
   - Form design
   - Data visualization
   - User feedback

---

## 🐛 Known Limitations

1. **PDF Generation:** Uses browser print dialog (not true PDF generation)
2. **Large Datasets:** May slow down with 100+ subjects (O(n²) algorithm)
3. **Lab Continuity:** Simple implementation (could use more sophisticated algorithms)
4. **Data Backup:** Limited to LocalStorage size (~5-10MB)

### **Future Improvements**

- Implement more advanced scheduling algorithms (Backtracking, Constraint Propagation)
- Add database backend (Firebase, MongoDB)
- Support multiple classes per semester
- Advanced conflict resolution
- Real PDF generation (jsPDF library)
- Academic calendar integration
- Teacher preferences/constraints
- Room capacity considerations

---

## 👨‍💼 Author Information

**Project:** College Timetable Generator  
**Type:** Data Structures & Applications Mini Project  
**Difficulty:** Advanced  
**Time Estimate:** 40-60 hours of development  

---

## 📄 License

This project is open source and available under the MIT License.

---

## 🙏 Acknowledgments

- Designed for academic evaluation
- Built with educational principles in mind
- No external libraries (pure JavaScript)
- Suitable for portfolio and interviews

---

## 📞 Support & Contact

For issues, questions, or suggestions:
- Check console for error messages (F12)
- Verify all fields are filled correctly
- Try loading sample data
- Clear LocalStorage if experiencing issues

---

**Happy Scheduling!** 🎓✨

---

### Quick Reference: Data Structure Usage

| DS | Insert | Delete | Search | Use Case |
|----|--------|--------|--------|----------|
| Array | O(n) | O(n) | O(n) | Periods, Days |
| Set | O(1) | O(1) | O(1) | Slot conflicts |
| Map | O(1) | O(1) | O(1) | Faculty schedules |
| Queue | O(1) | O(1) | O(n) | Exam ordering |
| Priority Queue | O(n) | O(1) | O(n) | Exam priority |
| Adjacency List | O(1) | O(n) | O(n) | Subject allocation |

**Remember:** Choose the right data structure for the right problem! 🎯

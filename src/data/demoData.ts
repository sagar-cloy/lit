import { AttendanceRecord, StudentProfile, Subject } from '../types/attendance';

export const STUDENT_AVATAR_URL =
  '/src/assets/images/student_avatar_shivakumar_1796400848047.jpg';

export const DEFAULT_PROFILE: StudentProfile = {
  name: 'SAGAR',
  university: 'REVA University',
  course: 'B.Tech Computer Science Engineering (AI & ML)',
  academicYear: 'Second Year (2026–27)',
  semester: 'Semester 4',
  rollNumber: 'R25EN042',
};

export const DEMO_SUBJECTS: Subject[] = [
  {
    id: 'sub-ds',
    name: 'Data Structures',
    code: 'B23CI0301',
    faculty: 'Dr. Ananya Deshmukh',
    semester: 'Semester 4',
    totalClasses: 45,
    createdAt: '2026-09-01T08:30:00.000Z',
  },
  {
    id: 'sub-dm',
    name: 'Discrete Mathematics',
    code: 'B23CI0302',
    faculty: 'Prof. Raghavendra Rao',
    semester: 'Semester 4',
    totalClasses: 42,
    createdAt: '2026-09-01T08:35:00.000Z',
  },
  {
    id: 'sub-ai',
    name: 'Artificial Intelligence',
    code: 'B23CI0303',
    faculty: 'Dr. Meera Nair',
    semester: 'Semester 4',
    totalClasses: 40,
    createdAt: '2026-09-01T08:40:00.000Z',
  },
  {
    id: 'sub-dbms',
    name: 'Database Management Systems',
    code: 'B23CI0304',
    faculty: 'Prof. Karthik Kulkarni',
    semester: 'Semester 4',
    totalClasses: 44,
    createdAt: '2026-09-01T08:45:00.000Z',
  },
  {
    id: 'sub-cn',
    name: 'Computer Networks',
    code: 'B23CI0305',
    faculty: 'Dr. Vikram Shetty',
    semester: 'Semester 4',
    totalClasses: 40,
    createdAt: '2026-09-01T08:50:00.000Z',
  },
];

// Carefully balanced across Sep–Dec 2026 with zero duplicate (subjectId, date) pairs.
// Data Structures: 14P / 16T = 87.5% (Good)
// Discrete Mathematics: 12P / 15T = 80.0% (Satisfactory)
// Artificial Intelligence: 12P / 13T = 92.3% (Good)
// Database Management Systems: 11P / 16T = 68.8% (Low Warning — needs 4 consecutive classes)
// Computer Networks: 9P / 14T = 64.3% (Low Warning — needs 6 consecutive classes)
// Overall: 58P / 74T = 78.4% (Satisfactory)
export const DEMO_RECORDS: AttendanceRecord[] = [
  // --- Data Structures (16 records: 14 Present, 2 Absent) ---
  { id: 'rec-ds-01', subjectId: 'sub-ds', date: '2026-09-02', description: 'Asymptotic notation and time complexity analysis', status: 'Present', teacher: 'Dr. Ananya Deshmukh', remarks: 'Course syllabus reviewed', createdAt: '2026-09-02T09:00:00.000Z' },
  { id: 'rec-ds-02', subjectId: 'sub-ds', date: '2026-09-09', description: 'Dynamic arrays and amortized growth', status: 'Present', teacher: 'Dr. Ananya Deshmukh', remarks: 'Solved complexity quiz', createdAt: '2026-09-09T09:00:00.000Z' },
  { id: 'rec-ds-03', subjectId: 'sub-ds', date: '2026-09-16', description: 'Singly and doubly linked lists implementation', status: 'Present', teacher: 'Dr. Ananya Deshmukh', remarks: 'Lab demonstration in C++', createdAt: '2026-09-16T09:00:00.000Z' },
  { id: 'rec-ds-04', subjectId: 'sub-ds', date: '2026-09-23', description: 'Circular linked lists and memory pools', status: 'Absent', teacher: 'Dr. Ananya Deshmukh', remarks: 'Fever — medical rest', createdAt: '2026-09-23T09:00:00.000Z' },
  { id: 'rec-ds-05', subjectId: 'sub-ds', date: '2026-09-30', description: 'Stacks, expression conversion, and call stack', status: 'Present', teacher: 'Dr. Ananya Deshmukh', remarks: 'Infix to postfix exercise', createdAt: '2026-09-30T09:00:00.000Z' },
  { id: 'rec-ds-06', subjectId: 'sub-ds', date: '2026-10-07', description: 'Queues, circular buffers, and deques', status: 'Present', teacher: 'Dr. Ananya Deshmukh', remarks: '', createdAt: '2026-10-07T09:00:00.000Z' },
  { id: 'rec-ds-07', subjectId: 'sub-ds', date: '2026-10-14', description: 'Recursion trees and divide-and-conquer', status: 'Present', teacher: 'Dr. Ananya Deshmukh', remarks: 'Assignment 1 submitted', createdAt: '2026-10-14T09:00:00.000Z' },
  { id: 'rec-ds-08', subjectId: 'sub-ds', date: '2026-10-21', description: 'Binary trees and depth-first traversals', status: 'Present', teacher: 'Dr. Ananya Deshmukh', remarks: 'Preorder/inorder/postorder', createdAt: '2026-10-21T09:00:00.000Z' },
  { id: 'rec-ds-09', subjectId: 'sub-ds', date: '2026-10-28', description: 'Binary search trees: insertion and deletion', status: 'Present', teacher: 'Dr. Ananya Deshmukh', remarks: '', createdAt: '2026-10-28T09:00:00.000Z' },
  { id: 'rec-ds-10', subjectId: 'sub-ds', date: '2026-11-04', description: 'AVL tree rotations and balance factors', status: 'Present', teacher: 'Dr. Ananya Deshmukh', remarks: 'Board walkthrough completed', createdAt: '2026-11-04T09:00:00.000Z' },
  { id: 'rec-ds-11', subjectId: 'sub-ds', date: '2026-11-11', description: 'Binary heaps and priority queues', status: 'Absent', teacher: 'Dr. Ananya Deshmukh', remarks: 'Attended hackathon briefing', createdAt: '2026-11-11T09:00:00.000Z' },
  { id: 'rec-ds-12', subjectId: 'sub-ds', date: '2026-11-16', description: 'Hash tables and collision resolution', status: 'Present', teacher: 'Dr. Ananya Deshmukh', remarks: 'Open addressing vs chaining', createdAt: '2026-11-16T09:00:00.000Z' },
  { id: 'rec-ds-13', subjectId: 'sub-ds', date: '2026-11-23', description: 'Graph representations: adjacency list & matrix', status: 'Present', teacher: 'Dr. Ananya Deshmukh', remarks: '', createdAt: '2026-11-23T09:00:00.000Z' },
  { id: 'rec-ds-14', subjectId: 'sub-ds', date: '2026-11-27', description: 'Breadth-first and depth-first graph traversal', status: 'Present', teacher: 'Dr. Ananya Deshmukh', remarks: 'Topological sort preview', createdAt: '2026-11-27T09:00:00.000Z' },
  { id: 'rec-ds-15', subjectId: 'sub-ds', date: '2026-12-01', description: 'Dijkstra shortest path algorithm', status: 'Present', teacher: 'Dr. Ananya Deshmukh', remarks: 'Lab worksheet completed', createdAt: '2026-12-01T09:00:00.000Z' },
  { id: 'rec-ds-16', subjectId: 'sub-ds', date: '2026-12-04', description: 'Minimum spanning trees: Kruskal and Prim', status: 'Present', teacher: 'Dr. Ananya Deshmukh', remarks: 'IA-2 revision started', createdAt: '2026-12-04T09:00:00.000Z' },

  // --- Discrete Mathematics (15 records: 12 Present, 3 Absent) ---
  { id: 'rec-dm-01', subjectId: 'sub-dm', date: '2026-09-03', description: 'Propositional logic and truth tables', status: 'Present', teacher: 'Prof. Raghavendra Rao', remarks: '', createdAt: '2026-09-03T10:15:00.000Z' },
  { id: 'rec-dm-02', subjectId: 'sub-dm', date: '2026-09-10', description: 'Logical equivalences and normal forms', status: 'Present', teacher: 'Prof. Raghavendra Rao', remarks: 'CNF and DNF practice', createdAt: '2026-09-10T10:15:00.000Z' },
  { id: 'rec-dm-03', subjectId: 'sub-dm', date: '2026-09-17', description: 'Predicate logic and nested quantifiers', status: 'Present', teacher: 'Prof. Raghavendra Rao', remarks: '', createdAt: '2026-09-17T10:15:00.000Z' },
  { id: 'rec-dm-04', subjectId: 'sub-dm', date: '2026-09-24', description: 'Rules of inference and proof techniques', status: 'Absent', teacher: 'Prof. Raghavendra Rao', remarks: 'Medical leave', createdAt: '2026-09-24T10:15:00.000Z' },
  { id: 'rec-dm-05', subjectId: 'sub-dm', date: '2026-10-01', description: 'Set theory identities and power sets', status: 'Present', teacher: 'Prof. Raghavendra Rao', remarks: 'Tutorial sheet 1', createdAt: '2026-10-01T10:15:00.000Z' },
  { id: 'rec-dm-06', subjectId: 'sub-dm', date: '2026-10-08', description: 'Relations, equivalence classes, and partitions', status: 'Present', teacher: 'Prof. Raghavendra Rao', remarks: '', createdAt: '2026-10-08T10:15:00.000Z' },
  { id: 'rec-dm-07', subjectId: 'sub-dm', date: '2026-10-15', description: 'Partial orders and Hasse diagrams', status: 'Absent', teacher: 'Prof. Raghavendra Rao', remarks: 'Late commute — missed morning slot', createdAt: '2026-10-15T10:15:00.000Z' },
  { id: 'rec-dm-08', subjectId: 'sub-dm', date: '2026-10-22', description: 'Functions, bijections, and pigeonhole principle', status: 'Present', teacher: 'Prof. Raghavendra Rao', remarks: 'Solved 8 proof problems', createdAt: '2026-10-22T10:15:00.000Z' },
  { id: 'rec-dm-09', subjectId: 'sub-dm', date: '2026-10-29', description: 'Mathematical induction and strong induction', status: 'Present', teacher: 'Prof. Raghavendra Rao', remarks: '', createdAt: '2026-10-29T10:15:00.000Z' },
  { id: 'rec-dm-10', subjectId: 'sub-dm', date: '2026-11-05', description: 'Permutations, combinations, and binomial theorem', status: 'Present', teacher: 'Prof. Raghavendra Rao', remarks: 'Quiz 2 scored 9/10', createdAt: '2026-11-05T10:15:00.000Z' },
  { id: 'rec-dm-11', subjectId: 'sub-dm', date: '2026-11-12', description: 'Linear homogeneous recurrence relations', status: 'Present', teacher: 'Prof. Raghavendra Rao', remarks: '', createdAt: '2026-11-12T10:15:00.000Z' },
  { id: 'rec-dm-12', subjectId: 'sub-dm', date: '2026-11-19', description: 'Generating functions and inclusion-exclusion', status: 'Absent', teacher: 'Prof. Raghavendra Rao', remarks: 'Copied notes from classmate', createdAt: '2026-11-19T10:15:00.000Z' },
  { id: 'rec-dm-13', subjectId: 'sub-dm', date: '2026-11-26', description: 'Eulerian and Hamiltonian graph paths', status: 'Present', teacher: 'Prof. Raghavendra Rao', remarks: '', createdAt: '2026-11-26T10:15:00.000Z' },
  { id: 'rec-dm-14', subjectId: 'sub-dm', date: '2026-12-01', description: 'Planar graphs and chromatic numbers', status: 'Present', teacher: 'Prof. Raghavendra Rao', remarks: 'Four-color theorem discussion', createdAt: '2026-12-01T10:15:00.000Z' },
  { id: 'rec-dm-15', subjectId: 'sub-dm', date: '2026-12-03', description: 'Groups, rings, and Boolean algebra review', status: 'Present', teacher: 'Prof. Raghavendra Rao', remarks: 'Model question paper shared', createdAt: '2026-12-03T10:15:00.000Z' },

  // --- Artificial Intelligence (13 records: 12 Present, 1 Absent) ---
  { id: 'rec-ai-01', subjectId: 'sub-ai', date: '2026-09-04', description: 'Intelligent agents and PEAS environments', status: 'Present', teacher: 'Dr. Meera Nair', remarks: 'Case study on autonomous drones', createdAt: '2026-09-04T11:30:00.000Z' },
  { id: 'rec-ai-02', subjectId: 'sub-ai', date: '2026-09-11', description: 'Uninformed search: BFS, DFS, and IDS', status: 'Present', teacher: 'Dr. Meera Nair', remarks: '', createdAt: '2026-09-11T11:30:00.000Z' },
  { id: 'rec-ai-03', subjectId: 'sub-ai', date: '2026-09-18', description: 'Informed search: greedy best-first and A*', status: 'Present', teacher: 'Dr. Meera Nair', remarks: '8-puzzle Python notebook', createdAt: '2026-09-18T11:30:00.000Z' },
  { id: 'rec-ai-04', subjectId: 'sub-ai', date: '2026-09-25', description: 'Admissible and consistent heuristic functions', status: 'Present', teacher: 'Dr. Meera Nair', remarks: '', createdAt: '2026-09-25T11:30:00.000Z' },
  { id: 'rec-ai-05', subjectId: 'sub-ai', date: '2026-10-09', description: 'Local search: hill climbing & simulated annealing', status: 'Present', teacher: 'Dr. Meera Nair', remarks: 'N-Queens demo', createdAt: '2026-10-09T11:30:00.000Z' },
  { id: 'rec-ai-06', subjectId: 'sub-ai', date: '2026-10-16', description: 'Adversarial search: minimax and alpha-beta pruning', status: 'Present', teacher: 'Dr. Meera Nair', remarks: 'Game tree exercise', createdAt: '2026-10-16T11:30:00.000Z' },
  { id: 'rec-ai-07', subjectId: 'sub-ai', date: '2026-10-23', description: 'Constraint satisfaction problems & backtracking', status: 'Present', teacher: 'Dr. Meera Nair', remarks: 'Map coloring & Sudoku solver', createdAt: '2026-10-23T11:30:00.000Z' },
  { id: 'rec-ai-08', subjectId: 'sub-ai', date: '2026-10-30', description: 'First-order logic and knowledge representation', status: 'Absent', teacher: 'Dr. Meera Nair', remarks: 'Family function out of station', createdAt: '2026-10-30T11:30:00.000Z' },
  { id: 'rec-ai-09', subjectId: 'sub-ai', date: '2026-11-06', description: 'Forward chaining, backward chaining & resolution', status: 'Present', teacher: 'Dr. Meera Nair', remarks: '', createdAt: '2026-11-06T11:30:00.000Z' },
  { id: 'rec-ai-10', subjectId: 'sub-ai', date: '2026-11-13', description: 'Uncertainty, Bayes rule, and Bayesian networks', status: 'Present', teacher: 'Dr. Meera Nair', remarks: 'Mini-project proposal approved', createdAt: '2026-11-13T11:30:00.000Z' },
  { id: 'rec-ai-11', subjectId: 'sub-ai', date: '2026-11-20', description: 'Markov decision processes and value iteration', status: 'Present', teacher: 'Dr. Meera Nair', remarks: '', createdAt: '2026-11-20T11:30:00.000Z' },
  { id: 'rec-ai-12', subjectId: 'sub-ai', date: '2026-11-27', description: 'Introduction to reinforcement learning & Q-learning', status: 'Present', teacher: 'Dr. Meera Nair', remarks: 'Gridworld simulation', createdAt: '2026-11-27T11:30:00.000Z' },
  { id: 'rec-ai-13', subjectId: 'sub-ai', date: '2026-12-03', description: 'Neural networks overview and backpropagation', status: 'Present', teacher: 'Dr. Meera Nair', remarks: 'Guest seminar by Dr. S. Iyer', createdAt: '2026-12-03T11:30:00.000Z' },

  // --- Database Management Systems (16 records: 11 Present, 5 Absent — 68.75% Low Warning!) ---
  { id: 'rec-db-01', subjectId: 'sub-dbms', date: '2026-09-02', description: 'Database architectures and 3-schema abstraction', status: 'Present', teacher: 'Prof. Karthik Kulkarni', remarks: '', createdAt: '2026-09-02T14:00:00.000Z' },
  { id: 'rec-db-02', subjectId: 'sub-dbms', date: '2026-09-07', description: 'Entity-Relationship (ER) modeling fundamentals', status: 'Present', teacher: 'Prof. Karthik Kulkarni', remarks: 'University schema diagram', createdAt: '2026-09-07T14:00:00.000Z' },
  { id: 'rec-db-03', subjectId: 'sub-dbms', date: '2026-09-14', description: 'Enhanced ER diagrams and specialization', status: 'Absent', teacher: 'Prof. Karthik Kulkarni', remarks: 'Missed afternoon lecture', createdAt: '2026-09-14T14:00:00.000Z' },
  { id: 'rec-db-04', subjectId: 'sub-dbms', date: '2026-09-21', description: 'Relational model constraints and keys', status: 'Present', teacher: 'Prof. Karthik Kulkarni', remarks: '', createdAt: '2026-09-21T14:00:00.000Z' },
  { id: 'rec-db-05', subjectId: 'sub-dbms', date: '2026-09-28', description: 'Relational algebra operations and joins', status: 'Present', teacher: 'Prof. Karthik Kulkarni', remarks: 'Query drill sheet completed', createdAt: '2026-09-28T14:00:00.000Z' },
  { id: 'rec-db-06', subjectId: 'sub-dbms', date: '2026-10-05', description: 'SQL DDL, DML, and nested subqueries', status: 'Present', teacher: 'Prof. Karthik Kulkarni', remarks: 'PostgreSQL lab setup', createdAt: '2026-10-05T14:00:00.000Z' },
  { id: 'rec-db-07', subjectId: 'sub-dbms', date: '2026-10-12', description: 'Aggregate functions, GROUP BY, and views', status: 'Absent', teacher: 'Prof. Karthik Kulkarni', remarks: 'Dental appointment', createdAt: '2026-10-12T14:00:00.000Z' },
  { id: 'rec-db-08', subjectId: 'sub-dbms', date: '2026-10-19', description: 'Functional dependencies and Armstrong axioms', status: 'Present', teacher: 'Prof. Karthik Kulkarni', remarks: '', createdAt: '2026-10-19T14:00:00.000Z' },
  { id: 'rec-db-09', subjectId: 'sub-dbms', date: '2026-10-26', description: 'Normalization: 1NF, 2NF, 3NF, and BCNF', status: 'Present', teacher: 'Prof. Karthik Kulkarni', remarks: 'Key decomposition example', createdAt: '2026-10-26T14:00:00.000Z' },
  { id: 'rec-db-10', subjectId: 'sub-dbms', date: '2026-11-02', description: 'Lossless join and dependency preservation', status: 'Absent', teacher: 'Prof. Karthik Kulkarni', remarks: 'Personal errand', createdAt: '2026-11-02T14:00:00.000Z' },
  { id: 'rec-db-11', subjectId: 'sub-dbms', date: '2026-11-09', description: 'Indexing structures: B-trees and B+ trees', status: 'Present', teacher: 'Prof. Karthik Kulkarni', remarks: '', createdAt: '2026-11-09T14:00:00.000Z' },
  { id: 'rec-db-12', subjectId: 'sub-dbms', date: '2026-11-16', description: 'Query optimization and cost estimation', status: 'Absent', teacher: 'Prof. Karthik Kulkarni', remarks: 'Club coordination meeting', createdAt: '2026-11-16T14:00:00.000Z' },
  { id: 'rec-db-13', subjectId: 'sub-dbms', date: '2026-11-23', description: 'Transaction states and ACID properties', status: 'Present', teacher: 'Prof. Karthik Kulkarni', remarks: '', createdAt: '2026-11-23T14:00:00.000Z' },
  { id: 'rec-db-14', subjectId: 'sub-dbms', date: '2026-11-25', description: 'Conflict serializability and precedence graphs', status: 'Absent', teacher: 'Prof. Karthik Kulkarni', remarks: 'Sick leave', createdAt: '2026-11-25T14:00:00.000Z' },
  { id: 'rec-db-15', subjectId: 'sub-dbms', date: '2026-11-30', description: 'Two-phase locking and deadlock prevention', status: 'Present', teacher: 'Prof. Karthik Kulkarni', remarks: 'Submitted ER project report', createdAt: '2026-11-30T14:00:00.000Z' },
  { id: 'rec-db-16', subjectId: 'sub-dbms', date: '2026-12-02', description: 'Write-ahead logging and ARIES recovery', status: 'Present', teacher: 'Prof. Karthik Kulkarni', remarks: 'Faculty reminded about 75% rule', createdAt: '2026-12-02T14:00:00.000Z' },

  // --- Computer Networks (14 records: 9 Present, 5 Absent — 64.29% Low Warning!) ---
  { id: 'rec-cn-01', subjectId: 'sub-cn', date: '2026-09-08', description: 'OSI reference model and TCP/IP suite', status: 'Present', teacher: 'Dr. Vikram Shetty', remarks: '', createdAt: '2026-09-08T15:15:00.000Z' },
  { id: 'rec-cn-02', subjectId: 'sub-cn', date: '2026-09-15', description: 'Physical layer media, bandwidth, and latency', status: 'Present', teacher: 'Dr. Vikram Shetty', remarks: '', createdAt: '2026-09-15T15:15:00.000Z' },
  { id: 'rec-cn-03', subjectId: 'sub-cn', date: '2026-09-22', description: 'Error detection: CRC, parity, and checksums', status: 'Absent', teacher: 'Dr. Vikram Shetty', remarks: 'Fever', createdAt: '2026-09-22T15:15:00.000Z' },
  { id: 'rec-cn-04', subjectId: 'sub-cn', date: '2026-09-29', description: 'Sliding window protocols: Go-Back-N & SR', status: 'Present', teacher: 'Dr. Vikram Shetty', remarks: 'Wireshark capture demo', createdAt: '2026-09-29T15:15:00.000Z' },
  { id: 'rec-cn-05', subjectId: 'sub-cn', date: '2026-10-06', description: 'MAC sublayer: CSMA/CD and Ethernet frames', status: 'Present', teacher: 'Dr. Vikram Shetty', remarks: '', createdAt: '2026-10-06T15:15:00.000Z' },
  { id: 'rec-cn-06', subjectId: 'sub-cn', date: '2026-10-13', description: 'Switching, VLANs, and spanning tree protocol', status: 'Absent', teacher: 'Dr. Vikram Shetty', remarks: 'Missed last hour', createdAt: '2026-10-13T15:15:00.000Z' },
  { id: 'rec-cn-07', subjectId: 'sub-cn', date: '2026-10-20', description: 'IPv4 addressing, CIDR, and subnetting practice', status: 'Present', teacher: 'Dr. Vikram Shetty', remarks: 'Subnet worksheet completed', createdAt: '2026-10-20T15:15:00.000Z' },
  { id: 'rec-cn-08', subjectId: 'sub-cn', date: '2026-10-27', description: 'Distance vector vs link state routing', status: 'Absent', teacher: 'Dr. Vikram Shetty', remarks: 'Inter-college seminar', createdAt: '2026-10-27T15:15:00.000Z' },
  { id: 'rec-cn-09', subjectId: 'sub-cn', date: '2026-11-03', description: 'OSPF, BGP, and autonomous systems', status: 'Present', teacher: 'Dr. Vikram Shetty', remarks: '', createdAt: '2026-11-03T15:15:00.000Z' },
  { id: 'rec-cn-10', subjectId: 'sub-cn', date: '2026-11-10', description: 'UDP header structure and socket basics', status: 'Absent', teacher: 'Dr. Vikram Shetty', remarks: 'Project sprint prep', createdAt: '2026-11-10T15:15:00.000Z' },
  { id: 'rec-cn-11', subjectId: 'sub-cn', date: '2026-11-17', description: 'TCP three-way handshake and flow control', status: 'Present', teacher: 'Dr. Vikram Shetty', remarks: 'Packet trace lab', createdAt: '2026-11-17T15:15:00.000Z' },
  { id: 'rec-cn-12', subjectId: 'sub-cn', date: '2026-11-24', description: 'TCP congestion control: Reno and CUBIC', status: 'Absent', teacher: 'Dr. Vikram Shetty', remarks: 'Unwell — returned home early', createdAt: '2026-11-24T15:15:00.000Z' },
  { id: 'rec-cn-13', subjectId: 'sub-cn', date: '2026-12-02', description: 'DNS resolution hierarchy and caching', status: 'Present', teacher: 'Dr. Vikram Shetty', remarks: '', createdAt: '2026-12-02T15:15:00.000Z' },
  { id: 'rec-cn-14', subjectId: 'sub-cn', date: '2026-12-04', description: 'HTTP/2, HTTPS, and TLS handshake overview', status: 'Present', teacher: 'Dr. Vikram Shetty', remarks: 'Must attend upcoming 6 classes', createdAt: '2026-12-04T15:15:00.000Z' },
];

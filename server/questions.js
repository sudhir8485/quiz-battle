const questions = [
  {
    id: 1,
    question: "What does CPU stand for?",
    options: ["Central Processing Unit", "Computer Personal Unit", "Central Program Utility", "Core Processing Unit"],
    correct: 0,
    category: "Technology",
    points: 100
  },
  {
    id: 2,
    question: "Which protocol is used for secure web browsing?",
    options: ["HTTP", "FTP", "HTTPS", "SMTP"],
    correct: 2,
    category: "Networking",
    points: 100
  },
  {
    id: 3,
    question: "What is the time complexity of binary search?",
    options: ["O(n)", "O(log n)", "O(n²)", "O(1)"],
    correct: 1,
    category: "Algorithms",
    points: 150
  },
  {
    id: 4,
    question: "Which language is primarily used for styling web pages?",
    options: ["HTML", "JavaScript", "CSS", "Python"],
    correct: 2,
    category: "Web Dev",
    points: 100
  },
  {
    id: 5,
    question: "What does RAM stand for?",
    options: ["Read Access Memory", "Random Access Memory", "Rapid Allocation Memory", "Remote Access Module"],
    correct: 1,
    category: "Technology",
    points: 100
  },
  {
    id: 6,
    question: "Which data structure uses LIFO order?",
    options: ["Queue", "Stack", "Linked List", "Tree"],
    correct: 1,
    category: "Data Structures",
    points: 150
  },
  {
    id: 7,
    question: "What is the purpose of DNS?",
    options: ["Encrypt data", "Translate domain names to IP addresses", "Store cookies", "Manage bandwidth"],
    correct: 1,
    category: "Networking",
    points: 150
  },
  {
    id: 8,
    question: "Which sorting algorithm has the best average-case time complexity?",
    options: ["Bubble Sort", "Selection Sort", "Quick Sort", "Insertion Sort"],
    correct: 2,
    category: "Algorithms",
    points: 200
  },
  {
    id: 9,
    question: "What does API stand for?",
    options: ["Application Programming Interface", "Applied Program Integration", "Automated Processing Input", "Application Process Index"],
    correct: 0,
    category: "Technology",
    points: 100
  },
  {
    id: 10,
    question: "Which of these is NOT a JavaScript framework?",
    options: ["React", "Vue", "Django", "Angular"],
    correct: 2,
    category: "Web Dev",
    points: 150
  },
  {
    id: 11,
    question: "What is a deadlock in operating systems?",
    options: ["A process that runs forever", "Two processes waiting for each other indefinitely", "A crashed process", "An encrypted process"],
    correct: 1,
    category: "OS",
    points: 200
  },
  {
    id: 12,
    question: "Which OSI layer handles routing?",
    options: ["Layer 1 (Physical)", "Layer 2 (Data Link)", "Layer 3 (Network)", "Layer 4 (Transport)"],
    correct: 2,
    category: "Networking",
    points: 200
  },
  {
    id: 13,
    question: "What does SQL stand for?",
    options: ["Structured Query Language", "Simple Query Logic", "Sequential Question List", "Standard Query Layer"],
    correct: 0,
    category: "Databases",
    points: 100
  },
  {
    id: 14,
    question: "What is polymorphism in OOP?",
    options: ["Multiple inheritance", "Same interface for different types", "Data hiding", "Code reuse"],
    correct: 1,
    category: "Programming",
    points: 150
  },
  {
    id: 15,
    question: "Which command shows running processes in Linux?",
    options: ["ls", "grep", "ps", "cat"],
    correct: 2,
    category: "OS",
    points: 100
  }
];

module.exports = questions;

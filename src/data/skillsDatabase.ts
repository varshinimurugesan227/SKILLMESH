import { SkillDomain, SkillNode } from '../types/skillmesh';

export const ALL_DOMAINS: SkillDomain[] = [
  'Programming',
  'Artificial Intelligence',
  'Data Science',
  'Cybersecurity',
  'Web Development',
  'Cloud Computing',
  'UI/UX Design',
  'Biotechnology',
  'Bioinformatics',
  'Business and Communication',
];

export const DOMAIN_STYLE_MAP: Record<
  SkillDomain,
  { bg: string; border: string; text: string; nodeBg: string; accent: string }
> = {
  Programming: {
    bg: '#EEF2FF',
    border: '#C7D2FE',
    text: '#3730A3',
    nodeBg: '#F5F7FF',
    accent: '#4F46E5',
  },
  'Artificial Intelligence': {
    bg: '#F3E8FF',
    border: '#D8B4FE',
    text: '#6B21A8',
    nodeBg: '#FAF5FF',
    accent: '#7C3AED',
  },
  'Data Science': {
    bg: '#E0F2FE',
    border: '#BAE6FD',
    text: '#075985',
    nodeBg: '#F0F9FF',
    accent: '#0284C7',
  },
  Cybersecurity: {
    bg: '#FCE7F3',
    border: '#FBCFE8',
    text: '#9D174D',
    nodeBg: '#FDF2F8',
    accent: '#DB2777',
  },
  'Web Development': {
    bg: '#ECFDF5',
    border: '#A7F3D0',
    text: '#065F46',
    nodeBg: '#F2FCF7',
    accent: '#059669',
  },
  'Cloud Computing': {
    bg: '#EFF6FF',
    border: '#BFDBFE',
    text: '#1E40AF',
    nodeBg: '#F4F8FF',
    accent: '#2563EB',
  },
  'UI/UX Design': {
    bg: '#FFF1F2',
    border: '#FECDD3',
    text: '#9F1239',
    nodeBg: '#FFF5F6',
    accent: '#E11D48',
  },
  Biotechnology: {
    bg: '#F0FDF4',
    border: '#BBF7D0',
    text: '#166534',
    nodeBg: '#F5FEF8',
    accent: '#16A34A',
  },
  Bioinformatics: {
    bg: '#F5F3FF',
    border: '#DDD6FE',
    text: '#5B21B6',
    nodeBg: '#FAF8FF',
    accent: '#6D28D9',
  },
  'Business and Communication': {
    bg: '#FEF3C7',
    border: '#FDE68A',
    text: '#92400E',
    nodeBg: '#FFFBEB',
    accent: '#D97706',
  },
};

export const INITIAL_SKILL_NODES: SkillNode[] = [
  // ======================== 1. PROGRAMMING (7) ========================
  {
    id: 'python',
    name: 'Python Programming',
    domain: 'Programming',
    description:
      'General-purpose programming language with clean syntax, object-oriented design, data structures, scripting, and scientific computing libraries.',
    keywords: ['programming', 'scripting', 'algorithms', 'data structures', 'automation', 'oop', 'analytics'],
    level: 'Foundational',
    prerequisiteSkillIds: [],
    relatedSkillIds: ['dsa', 'data-analysis', 'sequence-analysis'],
    position: { x: 80, y: 220 },
    resources: {
      youtube: {
        title: 'Python Full Course for Beginners',
        url: 'https://www.youtube.com/watch?v=rfscVS0vtbw',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'CS50’s Introduction to Programming with Python',
        url: 'https://cs50.harvard.edu/python/',
        platform: 'Harvard CS50',
      },
      documentation: {
        title: 'Official Python 3 Documentation',
        url: 'https://docs.python.org/3/',
      },
      practiceSite: {
        title: 'Exercism Python Track',
        url: 'https://exercism.org/tracks/python',
      },
      projectIdea: 'Build a CLI academic expense tracker and CSV grade analyzer.',
    },
  },
  {
    id: 'dsa',
    name: 'Data Structures & Algorithms',
    domain: 'Programming',
    description:
      'Core computer science foundations including graphs, trees, queues, hash tables, dynamic programming, sorting, and asymptotic complexity analysis.',
    keywords: ['algorithms', 'graphs', 'trees', 'complexity', 'programming', 'problem solving', 'queues'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['python'],
    relatedSkillIds: ['oop-testing', 'system-design'],
    position: { x: 290, y: 120 },
    resources: {
      youtube: {
        title: 'Algorithms and Data Structures Tutorial',
        url: 'https://www.youtube.com/watch?v=8hly31xKli0',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'MIT 6.006 Introduction to Algorithms',
        url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/',
        platform: 'MIT OCW',
      },
      documentation: {
        title: 'VisuAlgo Algorithm Visualizations',
        url: 'https://visualgo.net/en',
      },
      practiceSite: {
        title: 'LeetCode Problem Set',
        url: 'https://leetcode.com/problemset/',
      },
      projectIdea: 'Implement a campus route finder using BFS and Dijkstra over weighted graphs.',
    },
  },
  {
    id: 'git',
    name: 'Git & Version Control',
    domain: 'Programming',
    description:
      'Distributed version control workflows, branching, pull requests, code reviews, merge conflict resolution, and collaborative software engineering.',
    keywords: ['software engineering', 'collaboration', 'devops', 'deployment', 'programming', 'workflow'],
    level: 'Foundational',
    prerequisiteSkillIds: [],
    relatedSkillIds: ['cicd-pipelines', 'oop-testing'],
    position: { x: 80, y: 420 },
    resources: {
      youtube: {
        title: 'Git and GitHub for Beginners — Crash Course',
        url: 'https://www.youtube.com/watch?v=RGOj5yH7evk',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'Learn Git Branching Interactive Sandbox',
        url: 'https://learngitbranching.js.org/',
        platform: 'LearnGitBranching',
      },
      documentation: {
        title: 'Pro Git Official Reference',
        url: 'https://git-scm.com/doc',
      },
      practiceSite: {
        title: 'GitHub Skills Interactive Courses',
        url: 'https://skills.github.com/',
      },
      projectIdea: 'Set up a multi-branch repository with pull request checks and issue templates.',
    },
  },
  {
    id: 'sql',
    name: 'SQL & Relational Databases',
    domain: 'Programming',
    description:
      'Structured Query Language for relational database modeling, complex joins, indexing, aggregations, schema normalization, and analytical querying.',
    keywords: ['databases', 'data', 'queries', 'analytics', 'backend', 'modeling', 'statistics'],
    level: 'Foundational',
    prerequisiteSkillIds: [],
    relatedSkillIds: ['dba-tuning', 'etl-warehousing', 'data-analysis'],
    position: { x: 290, y: 340 },
    resources: {
      youtube: {
        title: 'SQL Tutorial — Full Database Course',
        url: 'https://www.youtube.com/watch?v=HXV3zeQKqGY',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'Khan Academy Intro to SQL',
        url: 'https://www.khanacademy.org/computing/computer-programming/sql',
        platform: 'Khan Academy',
      },
      documentation: {
        title: 'PostgreSQL Official Documentation',
        url: 'https://www.postgresql.org/docs/',
      },
      practiceSite: {
        title: 'SQLBolt Interactive Lessons',
        url: 'https://sqlbolt.com/',
      },
      projectIdea: 'Design a normalized university course enrollment and gradebook database.',
    },
  },
  {
    id: 'oop-testing',
    name: 'Object-Oriented Design & Unit Testing',
    domain: 'Programming',
    description:
      'Modular software architecture, SOLID design principles, design patterns, test-driven development, automated unit testing, and code refactoring.',
    keywords: ['software engineering', 'oop', 'testing', 'architecture', 'programming', 'clean code'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['python', 'git'],
    relatedSkillIds: ['dsa', 'system-design'],
    position: { x: 290, y: 230 },
    resources: {
      youtube: {
        title: 'Software Design Patterns & Clean Architecture',
        url: 'https://www.youtube.com/watch?v=tv-_1er1mWI',
        channel: 'Fireship',
      },
      freeCourse: {
        title: 'MIT Missing Semester & Software Construction',
        url: 'https://missing.csail.mit.edu/',
        platform: 'MIT CSAIL',
      },
      documentation: {
        title: 'pytest Official Documentation',
        url: 'https://docs.pytest.org/en/stable/',
      },
      practiceSite: {
        title: 'Refactoring Guru Design Patterns',
        url: 'https://refactoring.guru/design-patterns',
      },
      projectIdea: 'Write a unit-tested library management module with 90%+ coverage.',
    },
  },
  {
    id: 'system-design',
    name: 'System Design & Microservices',
    domain: 'Programming',
    description:
      'Scalable distributed architecture, load balancing, caching, message queues, database sharding, fault tolerance, and service-oriented APIs.',
    keywords: ['architecture', 'scalability', 'backend', 'microservices', 'cloud', 'databases', 'apis'],
    level: 'Specialized',
    prerequisiteSkillIds: ['oop-testing', 'nodejs-apis', 'sql'],
    relatedSkillIds: ['cloud-aws', 'kubernetes', 'nosql-db'],
    position: { x: 1180, y: 260 },
    resources: {
      youtube: {
        title: 'System Design for Beginners Course',
        url: 'https://www.youtube.com/watch?v=m8Icp_cid5o',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'System Design Primer Open Guide',
        url: 'https://github.com/donnemartin/system-design-primer',
        platform: 'GitHub Open Curriculum',
      },
      documentation: {
        title: 'AWS Well-Architected Framework',
        url: 'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html',
      },
      practiceSite: {
        title: 'Architecture Kata Scenarios',
        url: 'https://architecturalkatas.com/',
      },
      projectIdea: 'Design a scalable URL shortener with Redis caching and rate limiting.',
    },
  },
  {
    id: 'java-cpp',
    name: 'Java & C++ Systems Programming',
    domain: 'Programming',
    description:
      'Strongly typed compiled programming in Java and C++ covering memory management, concurrency, JVM services, and high-performance systems.',
    keywords: ['java', 'c++', 'programming', 'oop', 'concurrency', 'backend', 'algorithms'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['dsa'],
    relatedSkillIds: ['oop-testing', 'system-design'],
    position: { x: 80, y: 320 },
    resources: {
      youtube: {
        title: 'Java Programming for Beginners',
        url: 'https://www.youtube.com/watch?v=eIrMbAQSU34',
        channel: 'Programming with Mosh',
      },
      freeCourse: {
        title: 'University of Helsinki Java Programming MOOC',
        url: 'https://java-programming.mooc.fi/',
        platform: 'MOOC.fi',
      },
      documentation: {
        title: 'Oracle Java Documentation',
        url: 'https://docs.oracle.com/en/java/',
      },
      practiceSite: {
        title: 'cppreference & Exercism Java',
        url: 'https://exercism.org/tracks/java',
      },
      projectIdea: 'Build a multi-threaded concurrent log parser in Java or C++.',
    },
  },

  // ======================== 2. DATA SCIENCE (7) ========================
  {
    id: 'excel',
    name: 'Excel & Spreadsheet Modeling',
    domain: 'Data Science',
    description:
      'Advanced spreadsheet formulas, pivot tables, XLOOKUP, Power Query, financial and operational modeling, and business reporting automation.',
    keywords: ['excel', 'spreadsheets', 'analytics', 'business', 'reporting', 'data', 'modeling'],
    level: 'Foundational',
    prerequisiteSkillIds: [],
    relatedSkillIds: ['statistics', 'data-viz', 'bi-tools', 'business-analytics'],
    position: { x: 500, y: 400 },
    resources: {
      youtube: {
        title: 'Microsoft Excel Full Course for Data Analysis',
        url: 'https://www.youtube.com/watch?v=opJgMj1GlyQ',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'Microsoft Excel Video Training',
        url: 'https://support.microsoft.com/en-us/excel',
        platform: 'Microsoft Learn',
      },
      documentation: {
        title: 'Excel Functions & Formula Reference',
        url: 'https://support.microsoft.com/en-us/office/excel-functions-by-category-5f91f4e9-7b42-46d2-9bd1-63f26a86c0eb',
      },
      practiceSite: {
        title: 'ExcelJet Formula Examples',
        url: 'https://exceljet.net/',
      },
      projectIdea: 'Build a dynamic student placement & cohort KPI workbook using PivotTables.',
    },
  },
  {
    id: 'statistics',
    name: 'Probability & Statistics',
    domain: 'Data Science',
    description:
      'Statistical inference, probability distributions, hypothesis testing, linear algebra, Bayesian reasoning, and quantitative modeling for data analysis.',
    keywords: ['mathematics', 'statistics', 'probability', 'modeling', 'analytics', 'research', 'inference'],
    level: 'Foundational',
    prerequisiteSkillIds: [],
    relatedSkillIds: ['data-analysis', 'machine-learning', 'r-biostats'],
    position: { x: 500, y: 120 },
    resources: {
      youtube: {
        title: 'StatQuest: Statistics Fundamentals',
        url: 'https://www.youtube.com/c/joshstarmer',
        channel: 'StatQuest with Josh Starmer',
      },
      freeCourse: {
        title: 'Khan Academy Statistics and Probability',
        url: 'https://www.khanacademy.org/math/statistics-probability',
        platform: 'Khan Academy',
      },
      documentation: {
        title: 'Seeing Theory — Visual Probability',
        url: 'https://seeing-theory.brown.edu/',
      },
      practiceSite: {
        title: 'Brilliant Statistics Practice',
        url: 'https://brilliant.org/courses/probability-fundamentals/',
      },
      projectIdea: 'Run A/B hypothesis testing on simulated student study-habit survey data.',
    },
  },
  {
    id: 'data-analysis',
    name: 'Data Analysis with Pandas & NumPy',
    domain: 'Data Science',
    description:
      'Data wrangling, cleaning, vectorization, exploratory data analysis, tabular manipulation, and statistical aggregation in Python.',
    keywords: ['python', 'data', 'pandas', 'numpy', 'analytics', 'statistics', 'wrangling'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['python', 'statistics'],
    relatedSkillIds: ['sql', 'data-viz', 'machine-learning'],
    position: { x: 520, y: 270 },
    resources: {
      youtube: {
        title: 'Data Analysis with Python — Full Course',
        url: 'https://www.youtube.com/watch?v=r-uOLxNrNk8',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'Kaggle Pandas Micro-Course',
        url: 'https://www.kaggle.com/learn/pandas',
        platform: 'Kaggle Learn',
      },
      documentation: {
        title: 'Pandas Official User Guide',
        url: 'https://pandas.pydata.org/docs/user_guide/index.html',
      },
      practiceSite: {
        title: 'Kaggle Datasets & Notebooks',
        url: 'https://www.kaggle.com/datasets',
      },
      projectIdea: 'Clean and analyze a 10-year global university placement dataset.',
    },
  },
  {
    id: 'data-viz',
    name: 'Data Visualization & BI',
    domain: 'Data Science',
    description:
      'Designing clear analytical charts, dashboards, exploratory visual narratives, Matplotlib, Seaborn, and business intelligence storytelling.',
    keywords: ['visualization', 'dashboards', 'analytics', 'storytelling', 'charts', 'business', 'design'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['data-analysis'],
    relatedSkillIds: ['bi-tools', 'excel', 'business-analytics'],
    position: { x: 740, y: 340 },
    resources: {
      youtube: {
        title: 'Data Visualization Best Practices & Storytelling',
        url: 'https://www.youtube.com/watch?v=8EMW7io4rSI',
        channel: 'Google Career Certificates',
      },
      freeCourse: {
        title: 'Kaggle Data Visualization Course',
        url: 'https://www.kaggle.com/learn/data-visualization',
        platform: 'Kaggle Learn',
      },
      documentation: {
        title: 'Matplotlib Official Tutorials',
        url: 'https://matplotlib.org/stable/tutorials/index.html',
      },
      practiceSite: {
        title: 'TidyTuesday Weekly Data Projects',
        url: 'https://github.com/rfordatascience/tidytuesday',
      },
      projectIdea: 'Create an interactive dashboard illustrating campus energy consumption trends.',
    },
  },
  {
    id: 'bi-tools',
    name: 'Power BI & Tableau Dashboards',
    domain: 'Data Science',
    description:
      'Enterprise business intelligence tools, DAX calculations, interactive executive scorecards, drill-down reporting, and KPI data modeling.',
    keywords: ['power bi', 'tableau', 'dashboards', 'bi', 'analytics', 'sql', 'excel', 'reporting'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['sql', 'excel'],
    relatedSkillIds: ['data-viz', 'etl-warehousing', 'business-analytics'],
    position: { x: 740, y: 440 },
    resources: {
      youtube: {
        title: 'Power BI Full Course for Beginners',
        url: 'https://www.youtube.com/watch?v=AGrl-H87pRU',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'Microsoft Learn — Get Started with Power BI',
        url: 'https://learn.microsoft.com/en-us/training/powerplatform/power-bi',
        platform: 'Microsoft Learn',
      },
      documentation: {
        title: 'Tableau Official Learning Resources',
        url: 'https://www.tableau.com/learn/training',
      },
      practiceSite: {
        title: 'Workout Wednesday BI Challenges',
        url: 'https://workout-wednesday.com/',
      },
      projectIdea: 'Build an executive sales and churn retention dashboard in Power BI.',
    },
  },
  {
    id: 'etl-warehousing',
    name: 'Data Warehousing & ETL Pipelines',
    domain: 'Data Science',
    description:
      'Dimensional star-schema modeling, extract-transform-load workflows, dbt transformations, data quality checks, and analytical warehouses.',
    keywords: ['etl', 'data warehouse', 'sql', 'pipelines', 'analytics', 'databases', 'modeling'],
    level: 'Specialized',
    prerequisiteSkillIds: ['sql', 'python'],
    relatedSkillIds: ['big-data', 'bi-tools', 'dba-tuning'],
    position: { x: 520, y: 380 },
    resources: {
      youtube: {
        title: 'Data Engineering & Data Warehousing Fundamentals',
        url: 'https://www.youtube.com/watch?v=qWru-b6m030',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'dbt Fundamentals Free Course',
        url: 'https://courses.getdbt.com/courses/fundamentals',
        platform: 'dbt Labs',
      },
      documentation: {
        title: 'dbt Official Documentation',
        url: 'https://docs.getdbt.com/docs/introduction',
      },
      practiceSite: {
        title: 'Data Engineering Zoomcamp',
        url: 'https://github.com/DataTalksClub/data-engineering-zoomcamp',
      },
      projectIdea: 'Build a star-schema warehouse transforming raw CSV logs into clean fact tables.',
    },
  },
  {
    id: 'big-data',
    name: 'Big Data & Apache Spark',
    domain: 'Data Science',
    description:
      'Distributed data processing with PySpark, partitioned Parquet storage, streaming ingestion, and large-scale cluster transformations.',
    keywords: ['spark', 'big data', 'python', 'distributed', 'etl', 'analytics', 'cloud'],
    level: 'Specialized',
    prerequisiteSkillIds: ['python', 'sql', 'etl-warehousing'],
    relatedSkillIds: ['cloud-aws', 'machine-learning'],
    position: { x: 960, y: 340 },
    resources: {
      youtube: {
        title: 'PySpark Tutorial for Beginners',
        url: 'https://www.youtube.com/watch?v=_C8kWso4ne4',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'Databricks Apache Spark Learning Pathways',
        url: 'https://www.databricks.com/learn/training/home',
        platform: 'Databricks Academy',
      },
      documentation: {
        title: 'Apache Spark Official Documentation',
        url: 'https://spark.apache.org/docs/latest/',
      },
      practiceSite: {
        title: 'Kaggle Large Dataset Notebooks',
        url: 'https://www.kaggle.com/code',
      },
      projectIdea: 'Process 5M+ clickstream events using PySpark DataFrames and aggregations.',
    },
  },

  // ======================== 3. ARTIFICIAL INTELLIGENCE (6) ========================
  {
    id: 'machine-learning',
    name: 'Machine Learning',
    domain: 'Artificial Intelligence',
    description:
      'Supervised and unsupervised learning algorithms, regression, classification, clustering, feature engineering, model evaluation, and Scikit-learn.',
    keywords: ['ai', 'python', 'statistics', 'prediction', 'models', 'scikit-learn', 'algorithms'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['python', 'statistics', 'data-analysis'],
    relatedSkillIds: ['deep-learning', 'nlp', 'computer-vision'],
    position: { x: 740, y: 150 },
    resources: {
      youtube: {
        title: 'Machine Learning for Everybody — Full Course',
        url: 'https://www.youtube.com/watch?v=i_LwzRVP7bg',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'Kaggle Intro to Machine Learning',
        url: 'https://www.kaggle.com/learn/intro-to-machine-learning',
        platform: 'Kaggle Learn',
      },
      documentation: {
        title: 'Scikit-learn Official User Guide',
        url: 'https://scikit-learn.org/stable/user_guide.html',
      },
      practiceSite: {
        title: 'Kaggle Competitions',
        url: 'https://www.kaggle.com/competitions',
      },
      projectIdea: 'Train a predictive student internship readiness classifier using Scikit-learn.',
    },
  },
  {
    id: 'deep-learning',
    name: 'Deep Learning & Neural Networks',
    domain: 'Artificial Intelligence',
    description:
      'Multi-layer neural networks, backpropagation, convolutional architectures, transformers, PyTorch tensors, and GPU-accelerated model training.',
    keywords: ['neural networks', 'pytorch', 'ai', 'transformers', 'python', 'algorithms', 'vision'],
    level: 'Specialized',
    prerequisiteSkillIds: ['machine-learning'],
    relatedSkillIds: ['nlp', 'computer-vision', 'llm-engineering'],
    position: { x: 960, y: 100 },
    resources: {
      youtube: {
        title: 'Neural Networks: Zero to Hero',
        url: 'https://www.youtube.com/playlist?list=PLAqhIrjkxbuWI23v9cThsA9GvCAUhRvKZ',
        channel: 'Andrej Karpathy',
      },
      freeCourse: {
        title: 'Fast.ai Practical Deep Learning for Coders',
        url: 'https://course.fast.ai/',
        platform: 'fast.ai',
      },
      documentation: {
        title: 'PyTorch Official Tutorials',
        url: 'https://pytorch.org/tutorials/',
      },
      practiceSite: {
        title: 'Hugging Face Learn',
        url: 'https://huggingface.co/learn',
      },
      projectIdea: 'Train a PyTorch neural classifier on tabular and image datasets.',
    },
  },
  {
    id: 'nlp',
    name: 'Natural Language Processing',
    domain: 'Artificial Intelligence',
    description:
      'Text vectorization, TF-IDF, cosine similarity, word embeddings, transformer language models, semantic search, and text classification.',
    keywords: ['text', 'vectors', 'similarity', 'transformers', 'ai', 'search', 'embeddings'],
    level: 'Specialized',
    prerequisiteSkillIds: ['machine-learning'],
    relatedSkillIds: ['deep-learning', 'llm-engineering'],
    position: { x: 960, y: 240 },
    resources: {
      youtube: {
        title: 'Stanford CS224N: NLP with Deep Learning',
        url: 'https://www.youtube.com/playlist?list=PLoROMvodv4rMFqRtEuo6SGjY4XbRIVRd4',
        channel: 'Stanford Online',
      },
      freeCourse: {
        title: 'Hugging Face NLP Course',
        url: 'https://huggingface.co/learn/nlp-course',
        platform: 'Hugging Face',
      },
      documentation: {
        title: 'spaCy Official Documentation',
        url: 'https://spacy.io/usage',
      },
      practiceSite: {
        title: 'Kaggle NLP Challenges',
        url: 'https://www.kaggle.com/learn',
      },
      projectIdea: 'Build a resume-to-job-description cosine similarity matcher.',
    },
  },
  {
    id: 'computer-vision',
    name: 'Computer Vision & OpenCV',
    domain: 'Artificial Intelligence',
    description:
      'Image preprocessing, feature extraction, convolutional neural networks, object detection, image segmentation, and OpenCV pipelines.',
    keywords: ['computer vision', 'opencv', 'images', 'cnn', 'deep learning', 'ai', 'detection'],
    level: 'Specialized',
    prerequisiteSkillIds: ['python', 'deep-learning'],
    relatedSkillIds: ['machine-learning', 'mlops'],
    position: { x: 1180, y: 60 },
    resources: {
      youtube: {
        title: 'OpenCV Python Course — Computer Vision',
        url: 'https://www.youtube.com/watch?v=oXlwWbU8l2o',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'Kaggle Computer Vision Micro-Course',
        url: 'https://www.kaggle.com/learn/computer-vision',
        platform: 'Kaggle Learn',
      },
      documentation: {
        title: 'OpenCV Official Documentation',
        url: 'https://docs.opencv.org/4.x/',
      },
      practiceSite: {
        title: 'Roboflow Universe Vision Datasets',
        url: 'https://universe.roboflow.com/',
      },
      projectIdea: 'Build a real-time document scanner and traffic sign classifier using OpenCV + PyTorch.',
    },
  },
  {
    id: 'llm-engineering',
    name: 'Generative AI & RAG Systems',
    domain: 'Artificial Intelligence',
    description:
      'Prompt engineering, retrieval-augmented generation, vector databases, embedding search, LLM evaluation, and agentic tool orchestration.',
    keywords: ['llm', 'genai', 'rag', 'embeddings', 'ai', 'nlp', 'vectors', 'python'],
    level: 'Specialized',
    prerequisiteSkillIds: ['nlp', 'deep-learning'],
    relatedSkillIds: ['mlops', 'nodejs-apis'],
    position: { x: 1380, y: 120 },
    resources: {
      youtube: {
        title: 'Intro to Large Language Models',
        url: 'https://www.youtube.com/watch?v=zjkBMFhNj_g',
        channel: 'Andrej Karpathy',
      },
      freeCourse: {
        title: 'DeepLearning.AI Short Courses',
        url: 'https://www.deeplearning.ai/short-courses/',
        platform: 'DeepLearning.AI',
      },
      documentation: {
        title: 'Hugging Face Transformers Docs',
        url: 'https://huggingface.co/docs/transformers/index',
      },
      practiceSite: {
        title: 'Google AI Studio Prompt Gallery',
        url: 'https://aistudio.google.com/',
      },
      projectIdea: 'Build a textbook Q&A assistant backed by vector search and citations.',
    },
  },
  {
    id: 'mlops',
    name: 'MLOps & Model Deployment',
    domain: 'Artificial Intelligence',
    description:
      'Packaging machine learning models into scalable REST APIs, experiment tracking, model monitoring, and cloud deployment pipelines.',
    keywords: ['deployment', 'cloud', 'docker', 'apis', 'ai', 'automation', 'monitoring'],
    level: 'Specialized',
    prerequisiteSkillIds: ['machine-learning', 'docker-containers'],
    relatedSkillIds: ['cloud-aws', 'cicd-pipelines'],
    position: { x: 1180, y: 170 },
    resources: {
      youtube: {
        title: 'MLOps Course — Build ML Production Pipelines',
        url: 'https://www.youtube.com/watch?v=9BgIDqAzfuA',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'Made With ML — MLOps Curriculum',
        url: 'https://madewithml.com/',
        platform: 'Made With ML',
      },
      documentation: {
        title: 'FastAPI Official Documentation',
        url: 'https://fastapi.tiangolo.com/',
      },
      practiceSite: {
        title: 'MLflow Quickstart Guides',
        url: 'https://mlflow.org/docs/latest/getting-started/index.html',
      },
      projectIdea: 'Deploy a Scikit-learn inference API inside a Docker container.',
    },
  },

  // ======================== 4. WEB & MOBILE DEVELOPMENT (8) ========================
  {
    id: 'html-css',
    name: 'HTML5 & Modern CSS',
    domain: 'Web Development',
    description:
      'Semantic web markup, responsive flexbox and grid layouts, accessible UI structure, typography, and modern CSS design systems.',
    keywords: ['web', 'frontend', 'responsive', 'accessibility', 'layout', 'design', 'ui'],
    level: 'Foundational',
    prerequisiteSkillIds: [],
    relatedSkillIds: ['javascript-ts', 'ui-principles'],
    position: { x: 80, y: 600 },
    resources: {
      youtube: {
        title: 'HTML & CSS Full Course — Beginner to Pro',
        url: 'https://www.youtube.com/watch?v=G3e-cpL7ofc',
        channel: 'SuperSimpleDev',
      },
      freeCourse: {
        title: 'freeCodeCamp Responsive Web Design',
        url: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/',
        platform: 'freeCodeCamp',
      },
      documentation: {
        title: 'MDN Web Docs — HTML & CSS',
        url: 'https://developer.mozilla.org/en-US/docs/Learn',
      },
      practiceSite: {
        title: 'Frontend Mentor Challenges',
        url: 'https://www.frontendmentor.io/challenges',
      },
      projectIdea: 'Create a responsive multi-section academic portfolio website.',
    },
  },
  {
    id: 'javascript-ts',
    name: 'JavaScript & TypeScript',
    domain: 'Web Development',
    description:
      'Modern ES6+ JavaScript, asynchronous programming, DOM manipulation, static TypeScript typing, interfaces, and modular web architecture.',
    keywords: ['web', 'programming', 'frontend', 'backend', 'apis', 'types', 'algorithms'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['html-css'],
    relatedSkillIds: ['react', 'nodejs-apis'],
    position: { x: 300, y: 560 },
    resources: {
      youtube: {
        title: 'TypeScript Course for Beginners',
        url: 'https://www.youtube.com/watch?v=BwuLxPH8IDs',
        channel: 'Academind',
      },
      freeCourse: {
        title: 'The Odin Project — JavaScript Path',
        url: 'https://www.theodinproject.com/paths/full-stack-javascript',
        platform: 'The Odin Project',
      },
      documentation: {
        title: 'TypeScript Official Handbook',
        url: 'https://www.typescriptlang.org/docs/handbook/intro.html',
      },
      practiceSite: {
        title: 'JavaScript30 Exercises',
        url: 'https://javascript30.com/',
      },
      projectIdea: 'Build an interactive graph traversal visualizer in TypeScript.',
    },
  },
  {
    id: 'react',
    name: 'React Frontend Engineering',
    domain: 'Web Development',
    description:
      'Component-driven user interfaces, hooks, state management, interactive dashboards, client-side routing, and performant rendering.',
    keywords: ['frontend', 'web', 'ui', 'components', 'typescript', 'dashboards', 'state'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['javascript-ts', 'git'],
    relatedSkillIds: ['nextjs', 'react-native', 'design-systems'],
    position: { x: 520, y: 520 },
    resources: {
      youtube: {
        title: 'React Course — Beginner’s Tutorial for React',
        url: 'https://www.youtube.com/watch?v=bMknfKXIFA8',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'Full Stack Open — React & Modern Web',
        url: 'https://fullstackopen.com/en/',
        platform: 'University of Helsinki',
      },
      documentation: {
        title: 'React Official Documentation',
        url: 'https://react.dev/learn',
      },
      practiceSite: {
        title: 'Thinking in React Official Guide',
        url: 'https://react.dev/learn/thinking-in-react',
      },
      projectIdea: 'Build a student study planner with reusable task cards and filters.',
    },
  },
  {
    id: 'nextjs',
    name: 'Next.js & Full-Stack Web Frameworks',
    domain: 'Web Development',
    description:
      'Server-side rendering, file-based routing, React Server Components, API route handlers, SEO metadata, and edge-ready web deployment.',
    keywords: ['nextjs', 'react', 'fullstack', 'web', 'ssr', 'frontend', 'backend'],
    level: 'Specialized',
    prerequisiteSkillIds: ['react', 'nodejs-apis'],
    relatedSkillIds: ['graphql', 'cloud-aws'],
    position: { x: 740, y: 630 },
    resources: {
      youtube: {
        title: 'Next.js Full Course',
        url: 'https://www.youtube.com/watch?v=wm5gMKuwSYk',
        channel: 'JavaScript Mastery',
      },
      freeCourse: {
        title: 'Next.js Official Learn Dashboard App',
        url: 'https://nextjs.org/learn',
        platform: 'Vercel / Next.js',
      },
      documentation: {
        title: 'Next.js Official Documentation',
        url: 'https://nextjs.org/docs',
      },
      practiceSite: {
        title: 'Next.js App Router Examples',
        url: 'https://github.com/vercel/next.js/tree/canary/examples',
      },
      projectIdea: 'Create an SSR campus events directory with dynamic route pages.',
    },
  },
  {
    id: 'nodejs-apis',
    name: 'Node.js & REST APIs',
    domain: 'Web Development',
    description:
      'Server-side application architecture, Express REST endpoints, authentication middleware, database integration, and backend security.',
    keywords: ['backend', 'apis', 'server', 'databases', 'security', 'javascript', 'web'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['javascript-ts', 'sql', 'git'],
    relatedSkillIds: ['graphql', 'app-security', 'system-design'],
    position: { x: 740, y: 540 },
    resources: {
      youtube: {
        title: 'Node.js and Express.js Full Course',
        url: 'https://www.youtube.com/watch?v=Oe421EPjeBE',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'Full Stack Open — NodeJS & Express',
        url: 'https://fullstackopen.com/en/part3',
        platform: 'University of Helsinki',
      },
      documentation: {
        title: 'Node.js Official Guides',
        url: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs',
      },
      practiceSite: {
        title: 'freeCodeCamp Back End Development and APIs',
        url: 'https://www.freecodecamp.org/learn/back-end-development-and-apis/',
      },
      projectIdea: 'Develop a RESTful student mentorship booking API with validation.',
    },
  },
  {
    id: 'graphql',
    name: 'GraphQL & API Architecture',
    domain: 'Web Development',
    description:
      'Strongly typed API schemas, queries, mutations, resolvers, pagination patterns, and efficient frontend-backend data fetching.',
    keywords: ['graphql', 'apis', 'backend', 'web', 'schema', 'typescript', 'fullstack'],
    level: 'Specialized',
    prerequisiteSkillIds: ['nodejs-apis'],
    relatedSkillIds: ['react', 'system-design'],
    position: { x: 960, y: 650 },
    resources: {
      youtube: {
        title: 'GraphQL Full Course for Beginners',
        url: 'https://www.youtube.com/watch?v=ed8SzALpx1Q',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'How to GraphQL Free Tutorial',
        url: 'https://www.howtographql.com/',
        platform: 'How to GraphQL',
      },
      documentation: {
        title: 'GraphQL Official Learn Docs',
        url: 'https://graphql.org/learn/',
      },
      practiceSite: {
        title: 'Apollo Odyssey Tutorials',
        url: 'https://www.apollographql.com/tutorials/',
      },
      projectIdea: 'Expose a GraphQL API querying student skills, courses, and projects.',
    },
  },
  {
    id: 'react-native',
    name: 'React Native Mobile Apps',
    domain: 'Web Development',
    description:
      'Cross-platform iOS and Android mobile development using React Native, native navigation, device APIs, and responsive touch interfaces.',
    keywords: ['mobile', 'react native', 'ios', 'android', 'react', 'typescript', 'apps'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['react', 'javascript-ts'],
    relatedSkillIds: ['flutter', 'mobile-native'],
    position: { x: 520, y: 630 },
    resources: {
      youtube: {
        title: 'React Native Course for Beginners',
        url: 'https://www.youtube.com/watch?v=0-S5a0eXPoc',
        channel: 'Programming with Mosh',
      },
      freeCourse: {
        title: 'Full Stack Open — React Native',
        url: 'https://fullstackopen.com/en/part10',
        platform: 'University of Helsinki',
      },
      documentation: {
        title: 'React Native Official Docs',
        url: 'https://reactnative.dev/docs/getting-started',
      },
      practiceSite: {
        title: 'Expo Snack Mobile Sandbox',
        url: 'https://snack.expo.dev/',
      },
      projectIdea: 'Build a mobile campus shuttle tracker and timetable companion.',
    },
  },
  {
    id: 'flutter',
    name: 'Flutter & Dart Mobile Development',
    domain: 'Web Development',
    description:
      'Declarative multi-platform mobile UI in Dart, stateful widgets, animations, local storage, and native mobile app publishing.',
    keywords: ['flutter', 'dart', 'mobile', 'android', 'ios', 'ui', 'apps'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['oop-testing'],
    relatedSkillIds: ['react-native', 'mobile-native'],
    position: { x: 300, y: 650 },
    resources: {
      youtube: {
        title: 'Flutter Course for Beginners — 37 Hours',
        url: 'https://www.youtube.com/watch?v=VPvVD8t02U8',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'Flutter Official Codelabs',
        url: 'https://docs.flutter.dev/codelabs',
        platform: 'Flutter',
      },
      documentation: {
        title: 'Flutter Official Documentation',
        url: 'https://docs.flutter.dev/',
      },
      practiceSite: {
        title: 'DartPad Interactive Editor',
        url: 'https://dartpad.dev/',
      },
      projectIdea: 'Build a cross-platform habit and flashcard study app in Flutter.',
    },
  },

  // ======================== 5. UI/UX DESIGN (5) ========================
  {
    id: 'ui-principles',
    name: 'UI Visual Design & Typography',
    domain: 'UI/UX Design',
    description:
      'Visual hierarchy, color contrast, spacing systems, accessible typography, component grids, and clean digital product aesthetics.',
    keywords: ['design', 'typography', 'color', 'accessibility', 'web', 'frontend', 'layout'],
    level: 'Foundational',
    prerequisiteSkillIds: [],
    relatedSkillIds: ['figma-prototyping', 'design-systems', 'html-css'],
    position: { x: 300, y: 760 },
    resources: {
      youtube: {
        title: 'UI Design Crash Course for Beginners',
        url: 'https://www.youtube.com/watch?v=c9Wg6Cb_YlU',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'Google UX Design Foundations',
        url: 'https://www.coursera.org/learn/foundations-user-experience-design',
        platform: 'Coursera',
      },
      documentation: {
        title: 'Material Design 3 Guidelines',
        url: 'https://m3.material.io/',
      },
      practiceSite: {
        title: 'Laws of UX Reference',
        url: 'https://lawsofux.com/',
      },
      projectIdea: 'Redesign a university library search portal with WCAG AA contrast.',
    },
  },
  {
    id: 'figma-prototyping',
    name: 'Figma & Interactive Prototyping',
    domain: 'UI/UX Design',
    description:
      'Wireframing, reusable component libraries, auto-layout design tokens, clickable prototypes, and developer design handoff.',
    keywords: ['design', 'prototyping', 'wireframing', 'ui', 'ux', 'collaboration', 'product'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['ui-principles'],
    relatedSkillIds: ['ux-research', 'design-systems'],
    position: { x: 520, y: 760 },
    resources: {
      youtube: {
        title: 'Figma UI Design Tutorial',
        url: 'https://www.youtube.com/watch?v=FTFaQWZBqQ8',
        channel: 'DesignCourse',
      },
      freeCourse: {
        title: 'Figma Official Learn Design',
        url: 'https://www.figma.com/resource-library/design-basics/',
        platform: 'Figma',
      },
      documentation: {
        title: 'Figma Help Center',
        url: 'https://help.figma.com/hc/en-us',
      },
      practiceSite: {
        title: 'Daily UI Design Prompts',
        url: 'https://www.dailyui.co/',
      },
      projectIdea: 'Prototype a mobile campus carpool booking flow in Figma.',
    },
  },
  {
    id: 'ux-research',
    name: 'UX Research & Usability Testing',
    domain: 'UI/UX Design',
    description:
      'User interviews, journey mapping, heuristic evaluation, usability test protocols, and translating qualitative insights into product decisions.',
    keywords: ['research', 'usability', 'product', 'communication', 'design', 'strategy', 'testing'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['figma-prototyping'],
    relatedSkillIds: ['product-strategy', 'requirements-agile'],
    position: { x: 740, y: 760 },
    resources: {
      youtube: {
        title: 'UX Research Methods Overview',
        url: 'https://www.youtube.com/watch?v=WpzmOH0hrEM',
        channel: 'NNgroup',
      },
      freeCourse: {
        title: 'Nielsen Norman Group UX Articles',
        url: 'https://www.nngroup.com/articles/',
        platform: 'NN/g',
      },
      documentation: {
        title: 'Usability.gov Method Guides',
        url: 'https://www.usability.gov/how-to-and-tools/methods/index.html',
      },
      practiceSite: {
        title: 'UX Challenge Scenarios',
        url: 'https://www.uxchallenge.co/',
      },
      projectIdea: 'Conduct 5 think-aloud usability tests on your college registration portal.',
    },
  },
  {
    id: 'design-systems',
    name: 'Design Systems & Web Accessibility',
    domain: 'UI/UX Design',
    description:
      'WCAG 2.1 AA accessibility compliance, ARIA semantics, reusable design tokens, component documentation, and inclusive interaction design.',
    keywords: ['accessibility', 'wcag', 'design systems', 'tokens', 'ui', 'frontend', 'components'],
    level: 'Specialized',
    prerequisiteSkillIds: ['ui-principles', 'figma-prototyping'],
    relatedSkillIds: ['react', 'html-css'],
    position: { x: 520, y: 860 },
    resources: {
      youtube: {
        title: 'Web Accessibility & ARIA Tutorial',
        url: 'https://www.youtube.com/watch?v=z8xUCzToff8',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'web.dev Learn Accessibility',
        url: 'https://web.dev/learn/accessibility',
        platform: 'Google web.dev',
      },
      documentation: {
        title: 'W3C WCAG 2.1 Guidelines',
        url: 'https://www.w3.org/WAI/standards-guidelines/wcag/',
      },
      practiceSite: {
        title: 'A11y Project Checklist',
        url: 'https://www.a11yproject.com/checklist/',
      },
      projectIdea: 'Build an accessible component token sheet with keyboard focus navigation.',
    },
  },
  {
    id: 'mobile-native',
    name: 'Mobile UI & Platform Guidelines',
    domain: 'UI/UX Design',
    description:
      'Human Interface Guidelines, Material Mobile patterns, thumb-zone ergonomics, offline caching UX, and mobile performance optimization.',
    keywords: ['mobile', 'ios', 'android', 'ux', 'ui', 'apps', 'guidelines'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['ui-principles'],
    relatedSkillIds: ['react-native', 'flutter'],
    position: { x: 300, y: 860 },
    resources: {
      youtube: {
        title: 'Mobile App UI/UX Design Principles',
        url: 'https://www.youtube.com/watch?v=68w2VwalD5w',
        channel: 'Flux Academy',
      },
      freeCourse: {
        title: 'Android Developers Material Design Training',
        url: 'https://developer.android.com/design',
        platform: 'Android Developers',
      },
      documentation: {
        title: 'Apple Human Interface Guidelines',
        url: 'https://developer.apple.com/design/human-interface-guidelines/',
      },
      practiceSite: {
        title: 'Mobbin Mobile Pattern Reference',
        url: 'https://mobbin.com/',
      },
      projectIdea: 'Design a mobile-first transit ticket wallet following thumb-zone ergonomics.',
    },
  },

  // ======================== 6. CLOUD COMPUTING (7) ========================
  {
    id: 'linux-networking',
    name: 'Linux & Computer Networking',
    domain: 'Cloud Computing',
    description:
      'Unix shell scripting, process management, TCP/IP networking, DNS, HTTP/TLS protocols, firewalls, and server administration.',
    keywords: ['linux', 'networking', 'security', 'cloud', 'servers', 'protocols', 'automation'],
    level: 'Foundational',
    prerequisiteSkillIds: [],
    relatedSkillIds: ['docker-containers', 'network-security', 'routing-switching'],
    position: { x: 960, y: 420 },
    resources: {
      youtube: {
        title: 'Linux for Beginners — Full Course',
        url: 'https://www.youtube.com/watch?v=sWbUDq4S6Y8',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'Linux Foundation Intro to Linux',
        url: 'https://www.edx.org/learn/linux/the-linux-foundation-introduction-to-linux',
        platform: 'edX',
      },
      documentation: {
        title: 'Ubuntu Server Documentation',
        url: 'https://ubuntu.com/server/docs',
      },
      practiceSite: {
        title: 'OverTheWire Bandit Linux Wargame',
        url: 'https://overthewire.org/wargames/bandit/',
      },
      projectIdea: 'Configure a reverse proxy and automated log rotation script on Linux.',
    },
  },
  {
    id: 'docker-containers',
    name: 'Docker & Containerization',
    domain: 'Cloud Computing',
    description:
      'Container images, Dockerfiles, multi-container orchestration with Compose, reproducible environments, and microservice packaging.',
    keywords: ['containers', 'devops', 'deployment', 'cloud', 'linux', 'apis', 'automation'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['linux-networking'],
    relatedSkillIds: ['kubernetes', 'cloud-aws', 'mlops'],
    position: { x: 1180, y: 360 },
    resources: {
      youtube: {
        title: 'Docker Tutorial for Beginners',
        url: 'https://www.youtube.com/watch?v=fqMOX6JJhGo',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'Play with Docker Classroom',
        url: 'https://training.play-with-docker.com/',
        platform: 'Docker',
      },
      documentation: {
        title: 'Docker Official Documentation',
        url: 'https://docs.docker.com/get-started/',
      },
      practiceSite: {
        title: 'Docker Labs Interactive Guides',
        url: 'https://labs.play-with-docker.com/',
      },
      projectIdea: 'Containerize a React + Node.js + PostgreSQL stack using Docker Compose.',
    },
  },
  {
    id: 'kubernetes',
    name: 'Kubernetes Orchestration',
    domain: 'Cloud Computing',
    description:
      'Container cluster scheduling, pods, deployments, ingress controllers, Helm charts, autoscaling, and cloud-native service resilience.',
    keywords: ['kubernetes', 'k8s', 'containers', 'devops', 'cloud', 'orchestration', 'scaling'],
    level: 'Specialized',
    prerequisiteSkillIds: ['docker-containers'],
    relatedSkillIds: ['cloud-aws', 'terraform-iac', 'cicd-pipelines'],
    position: { x: 1380, y: 400 },
    resources: {
      youtube: {
        title: 'Kubernetes Course — Full Beginners Tutorial',
        url: 'https://www.youtube.com/watch?v=X48VuDVv0do',
        channel: 'TechWorld with Nana',
      },
      freeCourse: {
        title: 'Kubernetes Official Interactive Tutorials',
        url: 'https://kubernetes.io/docs/tutorials/',
        platform: 'Kubernetes.io',
      },
      documentation: {
        title: 'Kubernetes Official Documentation',
        url: 'https://kubernetes.io/docs/home/',
      },
      practiceSite: {
        title: 'Killercoda Kubernetes Scenarios',
        url: 'https://killercoda.com/playgrounds/scenario/kubernetes',
      },
      projectIdea: 'Deploy a rolling-update microservice with liveness probes on Minikube.',
    },
  },
  {
    id: 'cloud-aws',
    name: 'Cloud Architecture (AWS / GCP)',
    domain: 'Cloud Computing',
    description:
      'Cloud compute, object storage, serverless functions, IAM permissions, VPC architecture, auto-scaling, and resilient cloud deployment.',
    keywords: ['cloud', 'aws', 'infrastructure', 'deployment', 'security', 'scalability', 'devops'],
    level: 'Specialized',
    prerequisiteSkillIds: ['linux-networking', 'docker-containers'],
    relatedSkillIds: ['terraform-iac', 'kubernetes', 'network-monitoring'],
    position: { x: 1380, y: 300 },
    resources: {
      youtube: {
        title: 'AWS Certified Cloud Practitioner Training',
        url: 'https://www.youtube.com/watch?v=SOTamWNgDKc',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'AWS Skill Builder Cloud Essentials',
        url: 'https://explore.skillbuilder.aws/',
        platform: 'AWS Skill Builder',
      },
      documentation: {
        title: 'AWS Architecture Center',
        url: 'https://aws.amazon.com/architecture/',
      },
      practiceSite: {
        title: 'Google Cloud Skills Boost',
        url: 'https://www.cloudskillsboost.google/',
      },
      projectIdea: 'Host a serverless image-processing pipeline using cloud object storage.',
    },
  },
  {
    id: 'cicd-pipelines',
    name: 'CI/CD & DevOps Automation',
    domain: 'Cloud Computing',
    description:
      'Automated build, test, and deployment pipelines using GitHub Actions, artifact registries, release gates, and zero-downtime rollouts.',
    keywords: ['cicd', 'devops', 'automation', 'github actions', 'testing', 'deployment', 'git'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['git', 'docker-containers'],
    relatedSkillIds: ['terraform-iac', 'kubernetes', 'network-monitoring'],
    position: { x: 1180, y: 450 },
    resources: {
      youtube: {
        title: 'GitHub Actions CI/CD Tutorial',
        url: 'https://www.youtube.com/watch?v=R8_veQiYBjI',
        channel: 'TechWorld with Nana',
      },
      freeCourse: {
        title: 'GitHub Actions Learning Path',
        url: 'https://skills.github.com/',
        platform: 'GitHub Skills',
      },
      documentation: {
        title: 'GitHub Actions Official Docs',
        url: 'https://docs.github.com/en/actions',
      },
      practiceSite: {
        title: 'GitLab CI/CD Examples',
        url: 'https://docs.gitlab.com/ee/ci/examples/',
      },
      projectIdea: 'Automate lint, unit test, and Docker image builds on every pull request.',
    },
  },
  {
    id: 'terraform-iac',
    name: 'Terraform & Infrastructure as Code',
    domain: 'Cloud Computing',
    description:
      'Declarative cloud provisioning, reusable Terraform modules, remote state management, and reproducible multi-environment infrastructure.',
    keywords: ['terraform', 'iac', 'cloud', 'devops', 'automation', 'aws', 'infrastructure'],
    level: 'Specialized',
    prerequisiteSkillIds: ['cloud-aws'],
    relatedSkillIds: ['cicd-pipelines', 'kubernetes'],
    position: { x: 1580, y: 340 },
    resources: {
      youtube: {
        title: 'Terraform Full Course for Beginners',
        url: 'https://www.youtube.com/watch?v=SLB_c_ayRMo',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'HashiCorp Terraform Tutorials',
        url: 'https://developer.hashicorp.com/terraform/tutorials',
        platform: 'HashiCorp Developer',
      },
      documentation: {
        title: 'Terraform Official Documentation',
        url: 'https://developer.hashicorp.com/terraform/docs',
      },
      practiceSite: {
        title: 'HashiCorp Cloud Sandbox Labs',
        url: 'https://developer.hashicorp.com/terraform/tutorials/aws-get-started',
      },
      projectIdea: 'Provision a VPC, subnet, and static web bucket declaratively with Terraform.',
    },
  },
  {
    id: 'routing-switching',
    name: 'TCP/IP Routing, Switching & VPNs',
    domain: 'Cloud Computing',
    description:
      'Subnetting, VLANs, BGP/OSPF routing protocols, NAT, load balancers, VPN tunnels, and enterprise WAN/LAN troubleshooting.',
    keywords: ['networking', 'tcp/ip', 'routing', 'switching', 'vpn', 'protocols', 'infrastructure'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['linux-networking'],
    relatedSkillIds: ['network-security', 'network-monitoring'],
    position: { x: 960, y: 500 },
    resources: {
      youtube: {
        title: 'Computer Networking Full Course',
        url: 'https://www.youtube.com/watch?v=IPvYjXCsTg8',
        channel: 'Kunal Kushwaha',
      },
      freeCourse: {
        title: 'Cisco Networking Academy Networking Basics',
        url: 'https://www.netacad.com/courses/networking-basics',
        platform: 'Cisco NetAcad',
      },
      documentation: {
        title: 'Cloudflare Learning Center — Networking',
        url: 'https://www.cloudflare.com/learning/network-layer/what-is-routing/',
      },
      practiceSite: {
        title: 'Subnetting Practice Exercises',
        url: 'https://subnetipv4.com/',
      },
      projectIdea: 'Design a segmented campus VLAN and IPv4 subnetting architecture plan.',
    },
  },
  {
    id: 'network-monitoring',
    name: 'Observability, Prometheus & Grafana',
    domain: 'Cloud Computing',
    description:
      'Metrics collection, log aggregation, distributed tracing, SLO alerting, Prometheus scraping, and operational Grafana dashboards.',
    keywords: ['monitoring', 'observability', 'devops', 'prometheus', 'grafana', 'cloud', 'logs'],
    level: 'Specialized',
    prerequisiteSkillIds: ['linux-networking', 'docker-containers'],
    relatedSkillIds: ['cicd-pipelines', 'siem-soc', 'routing-switching'],
    position: { x: 1380, y: 470 },
    resources: {
      youtube: {
        title: 'Prometheus and Grafana Monitoring Tutorial',
        url: 'https://www.youtube.com/watch?v=h4Sl21AKiDg',
        channel: 'TechWorld with Nana',
      },
      freeCourse: {
        title: 'Grafana Labs Official Tutorials',
        url: 'https://grafana.com/tutorials/',
        platform: 'Grafana Labs',
      },
      documentation: {
        title: 'Prometheus Official Docs',
        url: 'https://prometheus.io/docs/introduction/overview/',
      },
      practiceSite: {
        title: 'Play with Grafana Sandbox',
        url: 'https://play.grafana.org/',
      },
      projectIdea: 'Monitor API latency and container CPU metrics with Grafana alert thresholds.',
    },
  },

  // ======================== 7. CYBERSECURITY & DATABASES (7) ========================
  {
    id: 'network-security',
    name: 'Network Security & Cryptography',
    domain: 'Cybersecurity',
    description:
      'Symmetric and asymmetric encryption, TLS handshakes, packet analysis, intrusion detection, firewall rules, and zero-trust architecture.',
    keywords: ['security', 'networking', 'encryption', 'protocols', 'linux', 'defense', 'privacy'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['linux-networking'],
    relatedSkillIds: ['app-security', 'ethical-hacking', 'routing-switching'],
    position: { x: 960, y: 580 },
    resources: {
      youtube: {
        title: 'Computer Networking & Security Course',
        url: 'https://www.youtube.com/watch?v=qiQR5rTSshw',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'Cisco Intro to Cybersecurity',
        url: 'https://www.netacad.com/courses/introduction-to-cybersecurity',
        platform: 'Cisco NetAcad',
      },
      documentation: {
        title: 'NIST Cybersecurity Framework',
        url: 'https://www.nist.gov/cyberframework',
      },
      practiceSite: {
        title: 'TryHackMe Pre-Security Path',
        url: 'https://tryhackme.com/path/outline/presecurity',
      },
      projectIdea: 'Capture and analyze HTTP vs TLS handshake packets in Wireshark.',
    },
  },
  {
    id: 'app-security',
    name: 'Web Application Security (OWASP)',
    domain: 'Cybersecurity',
    description:
      'Identifying and mitigating OWASP Top 10 vulnerabilities including SQL injection, XSS, CSRF, broken access control, and secure auth flows.',
    keywords: ['security', 'web', 'apis', 'authentication', 'vulnerabilities', 'testing', 'backend'],
    level: 'Specialized',
    prerequisiteSkillIds: ['network-security', 'nodejs-apis'],
    relatedSkillIds: ['ethical-hacking', 'dba-tuning'],
    position: { x: 1180, y: 540 },
    resources: {
      youtube: {
        title: 'Web Application Security & OWASP Top 10',
        url: 'https://www.youtube.com/watch?v=F5KJVuii0Yw',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'PortSwigger Web Security Academy',
        url: 'https://portswigger.net/web-security',
        platform: 'PortSwigger',
      },
      documentation: {
        title: 'OWASP Top Ten Official Project',
        url: 'https://owasp.org/www-project-top-ten/',
      },
      practiceSite: {
        title: 'OWASP Juice Shop Practice App',
        url: 'https://owasp.org/www-project-juice-shop/',
      },
      projectIdea: 'Audit an Express API for input validation, rate limiting, and JWT security.',
    },
  },
  {
    id: 'ethical-hacking',
    name: 'Penetration Testing & Exploit Analysis',
    domain: 'Cybersecurity',
    description:
      'Reconnaissance, vulnerability scanning, privilege escalation concepts, red-team reporting, and authorized penetration testing methodologies.',
    keywords: ['security', 'pentesting', 'linux', 'ethical hacking', 'vulnerabilities', 'networking'],
    level: 'Specialized',
    prerequisiteSkillIds: ['network-security', 'app-security'],
    relatedSkillIds: ['siem-soc', 'linux-networking'],
    position: { x: 1380, y: 560 },
    resources: {
      youtube: {
        title: 'Ethical Hacking in 12 Hours — Full Course',
        url: 'https://www.youtube.com/watch?v=3Kq1MIfTWCE',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'TryHackMe Jr Penetration Tester',
        url: 'https://tryhackme.com/',
        platform: 'TryHackMe',
      },
      documentation: {
        title: 'MITRE ATT&CK Knowledge Base',
        url: 'https://attack.mitre.org/',
      },
      practiceSite: {
        title: 'Hack The Box Academy',
        url: 'https://academy.hackthebox.com/',
      },
      projectIdea: 'Write a structured vulnerability assessment report for a local lab VM.',
    },
  },
  {
    id: 'siem-soc',
    name: 'SOC Operations & SIEM Threat Hunting',
    domain: 'Cybersecurity',
    description:
      'Security log correlation, alert triage, incident response playbooks, digital forensics basics, and threat intelligence feeds.',
    keywords: ['soc', 'siem', 'incident response', 'security', 'monitoring', 'logs', 'defense'],
    level: 'Specialized',
    prerequisiteSkillIds: ['network-security', 'linux-networking'],
    relatedSkillIds: ['ethical-hacking', 'network-monitoring'],
    position: { x: 1580, y: 560 },
    resources: {
      youtube: {
        title: 'SOC Analyst Training & SIEM Fundamentals',
        url: 'https://www.youtube.com/watch?v=d65lF5q5J8Q',
        channel: 'CyberWox',
      },
      freeCourse: {
        title: 'TryHackMe SOC Level 1 Path',
        url: 'https://tryhackme.com/path/outline/soclevel1',
        platform: 'TryHackMe',
      },
      documentation: {
        title: 'NIST Incident Handling Guide',
        url: 'https://csrc.nist.gov/publications/detail/sp/800-61/rev-2/final',
      },
      practiceSite: {
        title: 'Blue Team Labs Online',
        url: 'https://blueteamlabs.online/',
      },
      projectIdea: 'Create SIEM detection rules identifying brute-force SSH attempts in logs.',
    },
  },
  {
    id: 'dba-tuning',
    name: 'Database Administration & Query Tuning',
    domain: 'Cybersecurity',
    description:
      'Relational database backup/recovery, replication, B-tree indexing, query execution plans, role-based access control, and high availability.',
    keywords: ['database', 'dba', 'sql', 'performance', 'backups', 'security', 'postgresql'],
    level: 'Specialized',
    prerequisiteSkillIds: ['sql', 'linux-networking'],
    relatedSkillIds: ['nosql-db', 'etl-warehousing', 'network-security'],
    position: { x: 520, y: 450 },
    resources: {
      youtube: {
        title: 'Database Indexing & Query Optimization',
        url: 'https://www.youtube.com/watch?v=HubezEEEQrA',
        channel: 'Hussein Nasser',
      },
      freeCourse: {
        title: 'PostgreSQL Exercises & Admin Basics',
        url: 'https://pgexercises.com/',
        platform: 'PGExercises',
      },
      documentation: {
        title: 'PostgreSQL Server Administration Docs',
        url: 'https://www.postgresql.org/docs/current/admin.html',
      },
      practiceSite: {
        title: 'Use The Index, Luke!',
        url: 'https://use-the-index-luke.com/',
      },
      projectIdea: 'Benchmark EXPLAIN ANALYZE query latency before and after composite indexing.',
    },
  },
  {
    id: 'nosql-db',
    name: 'NoSQL & Distributed Data Stores',
    domain: 'Programming',
    description:
      'Document databases (MongoDB), key-value caches (Redis), partitioning keys, eventual consistency, and schema flexibility for web scale.',
    keywords: ['nosql', 'mongodb', 'redis', 'databases', 'backend', 'distributed', 'caching'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['sql', 'nodejs-apis'],
    relatedSkillIds: ['dba-tuning', 'system-design'],
    position: { x: 960, y: 480 },
    resources: {
      youtube: {
        title: 'NoSQL & MongoDB Crash Course',
        url: 'https://www.youtube.com/watch?v=ofme2o29ngU',
        channel: 'Web Dev Simplified',
      },
      freeCourse: {
        title: 'MongoDB University Free Courses',
        url: 'https://learn.mongodb.com/',
        platform: 'MongoDB University',
      },
      documentation: {
        title: 'Redis Official Documentation',
        url: 'https://redis.io/docs/latest/',
      },
      practiceSite: {
        title: 'MongoDB Atlas Free Tier Labs',
        url: 'https://www.mongodb.com/docs/atlas/',
      },
      projectIdea: 'Add Redis session caching and MongoDB activity logging to a Node API.',
    },
  },

  // ======================== 8. BIOTECHNOLOGY (4) ========================
  {
    id: 'molecular-biology',
    name: 'Molecular Biology & Genetics',
    domain: 'Biotechnology',
    description:
      'DNA replication, transcription, translation, gene regulation, CRISPR editing concepts, PCR workflows, and cellular genomics.',
    keywords: ['biology', 'genetics', 'dna', 'sequencing', 'laboratory', 'research', 'science'],
    level: 'Foundational',
    prerequisiteSkillIds: [],
    relatedSkillIds: ['bioprocess-lab', 'sequence-analysis', 'genomics-wetlab'],
    position: { x: 80, y: 80 },
    resources: {
      youtube: {
        title: 'MIT 7.016 Introductory Biology Lectures',
        url: 'https://www.youtube.com/playlist?list=PLUl4u3cNGP63LmSVIVzyGD8od4-4n2t8S',
        channel: 'MIT OpenCourseWare',
      },
      freeCourse: {
        title: 'Khan Academy Molecular Genetics',
        url: 'https://www.khanacademy.org/science/ap-biology/gene-expression-and-regulation',
        platform: 'Khan Academy',
      },
      documentation: {
        title: 'NCBI Bookshelf — Molecular Biology of the Cell',
        url: 'https://www.ncbi.nlm.nih.gov/books/NBK21054/',
      },
      practiceSite: {
        title: 'LabXchange Virtual Biotech Labs',
        url: 'https://www.labxchange.org/',
      },
      projectIdea: 'Simulate CRISPR guide RNA target matching and off-target scoring criteria.',
    },
  },
  {
    id: 'bioprocess-lab',
    name: 'Bioprocess & Assay Analytics',
    domain: 'Biotechnology',
    description:
      'Experimental assay design, spectrophotometer data validation, cell culture quality control, and statistical reproducibility in wet labs.',
    keywords: ['biology', 'laboratory', 'statistics', 'quality', 'research', 'experiments', 'data'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['molecular-biology'],
    relatedSkillIds: ['genomics-wetlab', 'statistics'],
    position: { x: 290, y: 10 },
    resources: {
      youtube: {
        title: 'Bioprocess Engineering Fundamentals',
        url: 'https://www.youtube.com/watch?v=9x-h7qX8pGg',
        channel: 'NPTEL-NOC IITM',
      },
      freeCourse: {
        title: 'Bio-Rad Explorer Biotech Protocols',
        url: 'https://www.bio-rad.com/en-us/applications-technologies/biotechnology-explorer',
        platform: 'Bio-Rad',
      },
      documentation: {
        title: 'Nature Protocols Reference Library',
        url: 'https://www.nature.com/nprot/',
      },
      practiceSite: {
        title: 'Benchling Academic Molecular Workspace',
        url: 'https://www.benchling.com/academic',
      },
      projectIdea: 'Analyze bacterial growth curve optical density readings with regression fits.',
    },
  },
  {
    id: 'genomics-wetlab',
    name: 'PCR, CRISPR & Wet-Lab Protocols',
    domain: 'Biotechnology',
    description:
      'Primer design, quantitative PCR, gel electrophoresis interpretation, CRISPR-Cas9 assay planning, and biosafety lab compliance.',
    keywords: ['pcr', 'crispr', 'biotechnology', 'genetics', 'laboratory', 'assays', 'biology'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['molecular-biology'],
    relatedSkillIds: ['bioprocess-lab', 'sequence-analysis'],
    position: { x: 80, y: 10 },
    resources: {
      youtube: {
        title: 'CRISPR-Cas9 Genome Editing Explained',
        url: 'https://www.youtube.com/watch?v=2pp17E4E-O8',
        channel: 'MIT McGovern Institute',
      },
      freeCourse: {
        title: 'Addgene CRISPR 101 Guide',
        url: 'https://www.addgene.org/guides/crispr/',
        platform: 'Addgene',
      },
      documentation: {
        title: 'NCBI Primer-BLAST Documentation',
        url: 'https://www.ncbi.nlm.nih.gov/tools/primer-blast/',
      },
      practiceSite: {
        title: 'LabXchange PCR Simulation',
        url: 'https://www.labxchange.org/',
      },
      projectIdea: 'Design PCR primers for a target human beta-globin gene region using Primer-BLAST.',
    },
  },
  {
    id: 'clinical-bioethics',
    name: 'GLP/GMP & Regulatory Bioethics',
    domain: 'Biotechnology',
    description:
      'Good Laboratory Practice, clinical trial phases, biosafety standards, reproducibility documentation, and biotech regulatory compliance.',
    keywords: ['biotechnology', 'regulatory', 'clinical', 'quality', 'research', 'documentation'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['bioprocess-lab'],
    relatedSkillIds: ['technical-communication'],
    position: { x: 290, y: -70 },
    resources: {
      youtube: {
        title: 'Good Laboratory Practice (GLP) Overview',
        url: 'https://www.youtube.com/watch?v=7mX1zG1T7F0',
        channel: 'Pharma & Biotech Training',
      },
      freeCourse: {
        title: 'FDA Clinical Trials & Regulatory Science',
        url: 'https://www.fda.gov/patients/learn-about-drug-and-device-approvals',
        platform: 'FDA Learning',
      },
      documentation: {
        title: 'NIH Clinical Research Training',
        url: 'https://ocr.od.nih.gov/',
      },
      practiceSite: {
        title: 'ClinicalTrials.gov Data Explorer',
        url: 'https://clinicaltrials.gov/',
      },
      projectIdea: 'Draft a GLP-compliant Standard Operating Procedure for assay calibration.',
    },
  },

  // ======================== 9. BIOINFORMATICS (4) ========================
  {
    id: 'sequence-analysis',
    name: 'Genomic Sequence Analysis',
    domain: 'Bioinformatics',
    description:
      'FASTA/FASTQ processing, BLAST sequence alignment, dynamic programming alignment algorithms, variant calling, and Biopython scripting.',
    keywords: ['bioinformatics', 'dna', 'python', 'algorithms', 'genetics', 'alignment', 'data'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['molecular-biology', 'python'],
    relatedSkillIds: ['computational-genomics', 'r-biostats'],
    position: { x: 520, y: 10 },
    resources: {
      youtube: {
        title: 'Bioinformatics for Beginners — Sequence Alignment',
        url: 'https://www.youtube.com/watch?v=W-H8t3s-h_Q',
        channel: 'Bioinformatics Coach',
      },
      freeCourse: {
        title: 'Coursera Bioinformatics Specialization (Audit)',
        url: 'https://www.coursera.org/specializations/bioinformatics',
        platform: 'UC San Diego / Coursera',
      },
      documentation: {
        title: 'Biopython Official Tutorial & Cookbook',
        url: 'https://biopython.org/DIST/docs/tutorial/Tutorial.html',
      },
      practiceSite: {
        title: 'Rosalind Bioinformatics Problems',
        url: 'https://rosalind.info/problems/locations/',
      },
      projectIdea: 'Write a Python Needleman-Wunsch pairwise DNA sequence aligner.',
    },
  },
  {
    id: 'computational-genomics',
    name: 'Computational Genomics & ML',
    domain: 'Bioinformatics',
    description:
      'RNA-seq differential expression, dimensionality reduction on single-cell datasets, protein structure prediction, and biomedical ML models.',
    keywords: ['bioinformatics', 'machine learning', 'statistics', 'python', 'genomics', 'biology', 'models'],
    level: 'Specialized',
    prerequisiteSkillIds: ['sequence-analysis', 'machine-learning', 'statistics'],
    relatedSkillIds: ['r-biostats', 'deep-learning'],
    position: { x: 740, y: 10 },
    resources: {
      youtube: {
        title: 'Single-Cell RNA-seq Analysis Workshop',
        url: 'https://www.youtube.com/watch?v=uvyG9yLuAQM',
        channel: 'Broad Institute',
      },
      freeCourse: {
        title: 'Galaxy Training Network — Transcriptomics',
        url: 'https://training.galaxyproject.org/',
        platform: 'Galaxy Project',
      },
      documentation: {
        title: 'Scanpy Official Documentation',
        url: 'https://scanpy.readthedocs.io/en/stable/',
      },
      practiceSite: {
        title: 'NCBI Gene Expression Omnibus (GEO)',
        url: 'https://www.ncbi.nlm.nih.gov/geo/',
      },
      projectIdea: 'Cluster gene expression profiles from public GEO datasets using PCA & ML.',
    },
  },
  {
    id: 'r-biostats',
    name: 'R Programming & Bioconductor',
    domain: 'Bioinformatics',
    description:
      'Statistical computing in R, ggplot2 visualization, Bioconductor genomic packages, DESeq2 differential expression, and survival analysis.',
    keywords: ['r', 'statistics', 'bioinformatics', 'biostatistics', 'visualization', 'genomics'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['statistics'],
    relatedSkillIds: ['sequence-analysis', 'computational-genomics', 'data-viz'],
    position: { x: 520, y: -70 },
    resources: {
      youtube: {
        title: 'R Programming Tutorial — Full Course',
        url: 'https://www.youtube.com/watch?v=_V8eKsto3Ug',
        channel: 'freeCodeCamp.org',
      },
      freeCourse: {
        title: 'R for Data Science (2e) Online Book',
        url: 'https://r4ds.hadley.nz/',
        platform: 'R4DS',
      },
      documentation: {
        title: 'Bioconductor Official Workflows',
        url: 'https://www.bioconductor.org/help/workflows/',
      },
      practiceSite: {
        title: 'Swirl Interactive R Lessons',
        url: 'https://swirlstats.com/',
      },
      projectIdea: 'Plot volcano and heatmap differential expression charts in R ggplot2.',
    },
  },

  // ======================== 10. BUSINESS & COMMUNICATION (5) ========================
  {
    id: 'product-strategy',
    name: 'Product Strategy & Management',
    domain: 'Business and Communication',
    description:
      'Product roadmapping, user problem discovery, KPI definition, agile prioritization, market sizing, and cross-functional team alignment.',
    keywords: ['product', 'strategy', 'business', 'ux', 'analytics', 'roadmap', 'communication'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['ux-research', 'business-analytics', 'technical-communication'],
    relatedSkillIds: ['requirements-agile'],
    position: { x: 960, y: 760 },
    resources: {
      youtube: {
        title: 'Product Management Full Course',
        url: 'https://www.youtube.com/watch?v=yUOC-Y0f5ZQ',
        channel: 'Product School',
      },
      freeCourse: {
        title: 'Stanford Online Product Management',
        url: 'https://online.stanford.edu/',
        platform: 'Stanford Online',
      },
      documentation: {
        title: 'SVPG Product Strategy Articles',
        url: 'https://www.svpg.com/articles/',
      },
      practiceSite: {
        title: 'Product Exercises & Case Studies',
        url: 'https://www.productexercises.com/',
      },
      projectIdea: 'Write a 1-page PRD and RICE prioritization matrix for a campus EdTech app.',
    },
  },
  {
    id: 'technical-communication',
    name: 'Technical & Stakeholder Communication',
    domain: 'Business and Communication',
    description:
      'Executive storytelling, technical documentation, data-backed presentations, persuasive writing, and bridging engineering with business goals.',
    keywords: ['communication', 'storytelling', 'presentation', 'documentation', 'business', 'leadership'],
    level: 'Foundational',
    prerequisiteSkillIds: [],
    relatedSkillIds: ['product-strategy', 'requirements-agile', 'business-analytics'],
    position: { x: 1180, y: 760 },
    resources: {
      youtube: {
        title: 'Think Fast, Talk Smart: Communication',
        url: 'https://www.youtube.com/watch?v=HAnw168huqA',
        channel: 'Stanford GSB',
      },
      freeCourse: {
        title: 'Google Technical Writing Courses',
        url: 'https://developers.google.com/tech-writing',
        platform: 'Google Developers',
      },
      documentation: {
        title: 'Write the Docs Documentation Guide',
        url: 'https://www.writethedocs.org/guide/',
      },
      practiceSite: {
        title: 'Toastmasters Public Speaking Tips',
        url: 'https://www.toastmasters.org/resources/public-speaking-tips',
      },
      projectIdea: 'Prepare a 5-minute executive slide deck explaining a technical ML model.',
    },
  },
  {
    id: 'business-analytics',
    name: 'Business Analytics & Economics',
    domain: 'Business and Communication',
    description:
      'Unit economics, cohort retention analysis, funnel conversion metrics, forecasting, and translating analytical dashboards into revenue strategy.',
    keywords: ['business', 'analytics', 'data', 'sql', 'dashboards', 'strategy', 'metrics', 'excel'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['excel', 'sql'],
    relatedSkillIds: ['bi-tools', 'data-viz', 'product-strategy'],
    position: { x: 1380, y: 720 },
    resources: {
      youtube: {
        title: 'Business Analytics Full Course',
        url: 'https://www.youtube.com/watch?v=diaZdX1s5Rg',
        channel: 'Simplilearn',
      },
      freeCourse: {
        title: 'Wharton Business Analytics (Audit)',
        url: 'https://www.coursera.org/specializations/business-analytics',
        platform: 'Coursera',
      },
      documentation: {
        title: 'Mixpanel Guide to Product Analytics',
        url: 'https://mixpanel.com/blog/product-analytics-guide/',
      },
      practiceSite: {
        title: 'Mode SQL Business Analytics Tutorials',
        url: 'https://mode.com/sql-tutorial/',
      },
      projectIdea: 'Build a SaaS cohort retention and LTV/CAC model from subscription logs.',
    },
  },
  {
    id: 'requirements-agile',
    name: 'Requirements Engineering & Agile BA',
    domain: 'Business and Communication',
    description:
      'Eliciting business requirements, BPMN process modeling, user stories, acceptance criteria, Scrum ceremonies, and stakeholder workshops.',
    keywords: ['business analysis', 'requirements', 'agile', 'scrum', 'bpmn', 'communication', 'process'],
    level: 'Intermediate',
    prerequisiteSkillIds: ['technical-communication'],
    relatedSkillIds: ['business-analytics', 'product-strategy', 'ux-research'],
    position: { x: 1180, y: 850 },
    resources: {
      youtube: {
        title: 'Business Analyst Full Course',
        url: 'https://www.youtube.com/watch?v=UBVz7yA0tLw',
        channel: 'Simplilearn',
      },
      freeCourse: {
        title: 'Atlassian Agile Coach',
        url: 'https://www.atlassian.com/agile',
        platform: 'Atlassian',
      },
      documentation: {
        title: 'The Official Scrum Guide',
        url: 'https://scrumguides.org/scrum-guide.html',
      },
      practiceSite: {
        title: 'BPMN.io Process Diagram Sandbox',
        url: 'https://demo.bpmn.io/',
      },
      projectIdea: 'Document user stories and a BPMN workflow for a student internship portal.',
    },
  },
];

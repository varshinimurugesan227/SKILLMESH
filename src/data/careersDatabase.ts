import { CareerRole } from '../types/skillmesh';

export const CAREER_ROLES: CareerRole[] = [
  {
    id: 'data-analyst',
    title: 'Data Analyst',
    domain: 'Data Science',
    description:
      'Transforms raw operational datasets into actionable executive dashboards, SQL reports, and statistical business insights.',
    requiredSkills: [
      { skillId: 'sql', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'excel', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'statistics', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'data-analysis', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'data-viz', importance: 'High', requiredProficiency: 'Intermediate' },
    ],
    preferredSkills: [
      { skillId: 'bi-tools', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'python', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'business-analytics', importance: 'Low', requiredProficiency: 'Beginner' },
    ],
    prerequisiteSkillIds: ['excel', 'sql', 'statistics'],
    relatedCareerIds: ['bi-analyst', 'data-scientist', 'business-analyst'],
    learningResources: [
      {
        title: 'Kaggle Data Visualization & Pandas Tracks',
        url: 'https://www.kaggle.com/learn',
        type: 'Course',
      },
      {
        title: 'Mode SQL Analytics Tutorial',
        url: 'https://mode.com/sql-tutorial/',
        type: 'Practice',
      },
    ],
    avgSalaryRange: '$75k – $105k',
  },
  {
    id: 'data-scientist',
    title: 'Data Scientist',
    domain: 'Data Science',
    description:
      'Extracts predictive insights from complex datasets using statistical inference, Python data pipelines, machine learning models, and clear visual storytelling.',
    requiredSkills: [
      { skillId: 'python', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'sql', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'statistics', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'data-analysis', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'machine-learning', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'data-viz', importance: 'High', requiredProficiency: 'Beginner' },
    ],
    preferredSkills: [
      { skillId: 'excel', importance: 'Medium', requiredProficiency: 'Intermediate' },
      { skillId: 'big-data', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'nlp', importance: 'Low', requiredProficiency: 'Beginner' },
      { skillId: 'technical-communication', importance: 'Medium', requiredProficiency: 'Intermediate' },
    ],
    prerequisiteSkillIds: ['python', 'statistics', 'sql'],
    relatedCareerIds: ['data-analyst', 'ml-engineer', 'ai-engineer', 'bi-analyst'],
    learningResources: [
      {
        title: 'Scikit-learn Official User Guide',
        url: 'https://scikit-learn.org/stable/user_guide.html',
        type: 'Documentation',
      },
      {
        title: 'Kaggle Learn Machine Learning & Pandas',
        url: 'https://www.kaggle.com/learn',
        type: 'Course',
      },
    ],
    avgSalaryRange: '$105k – $150k',
  },
  {
    id: 'ai-engineer',
    title: 'AI Engineer',
    domain: 'Artificial Intelligence',
    description:
      'Designs, trains, and deploys deep learning, NLP, and generative AI systems into scalable production applications.',
    requiredSkills: [
      { skillId: 'python', importance: 'Critical', requiredProficiency: 'Advanced' },
      { skillId: 'dsa', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'statistics', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'machine-learning', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'deep-learning', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'nlp', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'llm-engineering', importance: 'High', requiredProficiency: 'Beginner' },
    ],
    preferredSkills: [
      { skillId: 'mlops', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'docker-containers', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'git', importance: 'Low', requiredProficiency: 'Intermediate' },
    ],
    prerequisiteSkillIds: ['python', 'dsa', 'statistics'],
    relatedCareerIds: ['ml-engineer', 'cv-engineer', 'data-scientist'],
    learningResources: [
      {
        title: 'PyTorch Official Tutorials',
        url: 'https://pytorch.org/tutorials/',
        type: 'Documentation',
      },
      {
        title: 'Hugging Face NLP & Transformers Course',
        url: 'https://huggingface.co/learn/nlp-course',
        type: 'Course',
      },
    ],
    avgSalaryRange: '$118k – $170k',
  },
  {
    id: 'ml-engineer',
    title: 'Machine Learning Engineer',
    domain: 'Artificial Intelligence',
    description:
      'Productionizes machine learning pipelines with reproducible feature engineering, scalable training workflows, containerization, and MLOps monitoring.',
    requiredSkills: [
      { skillId: 'python', importance: 'Critical', requiredProficiency: 'Advanced' },
      { skillId: 'dsa', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'machine-learning', importance: 'Critical', requiredProficiency: 'Advanced' },
      { skillId: 'deep-learning', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'docker-containers', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'mlops', importance: 'Critical', requiredProficiency: 'Intermediate' },
    ],
    preferredSkills: [
      { skillId: 'big-data', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'cloud-aws', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'cicd-pipelines', importance: 'Low', requiredProficiency: 'Beginner' },
    ],
    prerequisiteSkillIds: ['python', 'machine-learning', 'docker-containers'],
    relatedCareerIds: ['ai-engineer', 'data-scientist', 'devops-engineer'],
    learningResources: [
      {
        title: 'Made With ML — Production MLOps',
        url: 'https://madewithml.com/',
        type: 'Course',
      },
      {
        title: 'FastAPI Documentation',
        url: 'https://fastapi.tiangolo.com/',
        type: 'Documentation',
      },
    ],
    avgSalaryRange: '$120k – $168k',
  },
  {
    id: 'cv-engineer',
    title: 'Computer Vision Engineer',
    domain: 'Artificial Intelligence',
    description:
      'Builds visual perception models for object detection, segmentation, OCR, and real-time video inference using OpenCV and PyTorch.',
    requiredSkills: [
      { skillId: 'python', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'statistics', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'machine-learning', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'deep-learning', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'computer-vision', importance: 'Critical', requiredProficiency: 'Intermediate' },
    ],
    preferredSkills: [
      { skillId: 'java-cpp', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'mlops', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'docker-containers', importance: 'Low', requiredProficiency: 'Beginner' },
    ],
    prerequisiteSkillIds: ['python', 'machine-learning', 'deep-learning'],
    relatedCareerIds: ['ai-engineer', 'ml-engineer', 'software-engineer'],
    learningResources: [
      {
        title: 'OpenCV Official Documentation',
        url: 'https://docs.opencv.org/4.x/',
        type: 'Documentation',
      },
      {
        title: 'Kaggle Computer Vision Course',
        url: 'https://www.kaggle.com/learn/computer-vision',
        type: 'Course',
      },
    ],
    avgSalaryRange: '$115k – $162k',
  },
  {
    id: 'web-developer',
    title: 'Web Developer',
    domain: 'Web Development',
    description:
      'Creates responsive, accessible, interactive frontend web applications using semantic HTML, CSS, TypeScript, and modern React architecture.',
    requiredSkills: [
      { skillId: 'html-css', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'javascript-ts', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'react', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'git', importance: 'High', requiredProficiency: 'Beginner' },
    ],
    preferredSkills: [
      { skillId: 'ui-principles', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'design-systems', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'nextjs', importance: 'Low', requiredProficiency: 'Beginner' },
    ],
    prerequisiteSkillIds: ['html-css', 'javascript-ts'],
    relatedCareerIds: ['full-stack-developer', 'ui-ux-designer', 'mobile-developer'],
    learningResources: [
      {
        title: 'MDN Web Docs — Learn Web Development',
        url: 'https://developer.mozilla.org/en-US/docs/Learn',
        type: 'Documentation',
      },
      {
        title: 'React Official Documentation',
        url: 'https://react.dev/learn',
        type: 'Documentation',
      },
    ],
    avgSalaryRange: '$78k – $118k',
  },
  {
    id: 'full-stack-developer',
    title: 'Full Stack Developer',
    domain: 'Web Development',
    description:
      'Engineers end-to-end web platforms across React/Next.js frontends, Node.js/GraphQL backends, relational/NoSQL databases, and container deployments.',
    requiredSkills: [
      { skillId: 'html-css', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'javascript-ts', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'react', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'nodejs-apis', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'sql', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'git', importance: 'High', requiredProficiency: 'Intermediate' },
    ],
    preferredSkills: [
      { skillId: 'nextjs', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'nosql-db', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'docker-containers', importance: 'Low', requiredProficiency: 'Beginner' },
      { skillId: 'app-security', importance: 'Medium', requiredProficiency: 'Beginner' },
    ],
    prerequisiteSkillIds: ['html-css', 'javascript-ts', 'sql'],
    relatedCareerIds: ['web-developer', 'software-engineer', 'mobile-developer'],
    learningResources: [
      {
        title: 'Full Stack Open — University of Helsinki',
        url: 'https://fullstackopen.com/en/',
        type: 'Course',
      },
      {
        title: 'Next.js Official Learn Path',
        url: 'https://nextjs.org/learn',
        type: 'Course',
      },
    ],
    avgSalaryRange: '$95k – $142k',
  },
  {
    id: 'software-engineer',
    title: 'Software Engineer',
    domain: 'Programming',
    description:
      'Designs reliable, maintainable, and scalable software systems using algorithms, object-oriented architecture, automated testing, and backend services.',
    requiredSkills: [
      { skillId: 'python', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'dsa', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'oop-testing', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'git', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'sql', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'system-design', importance: 'High', requiredProficiency: 'Beginner' },
    ],
    preferredSkills: [
      { skillId: 'java-cpp', importance: 'Medium', requiredProficiency: 'Intermediate' },
      { skillId: 'nodejs-apis', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'docker-containers', importance: 'Low', requiredProficiency: 'Beginner' },
    ],
    prerequisiteSkillIds: ['python', 'dsa', 'git'],
    relatedCareerIds: ['full-stack-developer', 'cloud-engineer', 'ml-engineer'],
    learningResources: [
      {
        title: 'MIT 6.006 Introduction to Algorithms',
        url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/',
        type: 'Course',
      },
      {
        title: 'System Design Primer',
        url: 'https://github.com/donnemartin/system-design-primer',
        type: 'Roadmap',
      },
    ],
    avgSalaryRange: '$105k – $155k',
  },
  {
    id: 'mobile-developer',
    title: 'Mobile App Developer',
    domain: 'Web Development',
    description:
      'Develops native-feel iOS and Android applications using React Native or Flutter, intuitive mobile UX guidelines, and REST/GraphQL backends.',
    requiredSkills: [
      { skillId: 'javascript-ts', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'react-native', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'mobile-native', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'git', importance: 'High', requiredProficiency: 'Beginner' },
    ],
    preferredSkills: [
      { skillId: 'flutter', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'react', importance: 'Medium', requiredProficiency: 'Intermediate' },
      { skillId: 'nodejs-apis', importance: 'Low', requiredProficiency: 'Beginner' },
    ],
    prerequisiteSkillIds: ['javascript-ts', 'react'],
    relatedCareerIds: ['web-developer', 'full-stack-developer', 'ui-ux-designer'],
    learningResources: [
      {
        title: 'React Native Official Docs',
        url: 'https://reactnative.dev/docs/getting-started',
        type: 'Documentation',
      },
      {
        title: 'Flutter Official Documentation',
        url: 'https://docs.flutter.dev/',
        type: 'Documentation',
      },
    ],
    avgSalaryRange: '$92k – $138k',
  },
  {
    id: 'cybersecurity-analyst',
    title: 'Cybersecurity Analyst',
    domain: 'Cybersecurity',
    description:
      'Monitors networks, hardens web applications, triages SIEM alerts, and executes incident response playbooks to safeguard organizational assets.',
    requiredSkills: [
      { skillId: 'linux-networking', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'network-security', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'app-security', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'siem-soc', importance: 'Critical', requiredProficiency: 'Intermediate' },
    ],
    preferredSkills: [
      { skillId: 'ethical-hacking', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'python', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'cloud-aws', importance: 'Low', requiredProficiency: 'Beginner' },
    ],
    prerequisiteSkillIds: ['linux-networking', 'network-security'],
    relatedCareerIds: ['ethical-hacker', 'network-engineer', 'cloud-engineer'],
    learningResources: [
      {
        title: 'NIST Cybersecurity Framework',
        url: 'https://www.nist.gov/cyberframework',
        type: 'Documentation',
      },
      {
        title: 'TryHackMe SOC Level 1',
        url: 'https://tryhackme.com/path/outline/soclevel1',
        type: 'Practice',
      },
    ],
    avgSalaryRange: '$90k – $135k',
  },
  {
    id: 'ethical-hacker',
    title: 'Ethical Hacker',
    domain: 'Cybersecurity',
    description:
      'Performs authorized penetration tests, web vulnerability assessments, network exploitation analysis, and defensive remediation reporting.',
    requiredSkills: [
      { skillId: 'linux-networking', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'network-security', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'app-security', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'ethical-hacking', importance: 'Critical', requiredProficiency: 'Intermediate' },
    ],
    preferredSkills: [
      { skillId: 'python', importance: 'Medium', requiredProficiency: 'Intermediate' },
      { skillId: 'routing-switching', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'siem-soc', importance: 'Low', requiredProficiency: 'Beginner' },
    ],
    prerequisiteSkillIds: ['linux-networking', 'network-security', 'app-security'],
    relatedCareerIds: ['cybersecurity-analyst', 'network-engineer'],
    learningResources: [
      {
        title: 'PortSwigger Web Security Academy',
        url: 'https://portswigger.net/web-security',
        type: 'Course',
      },
      {
        title: 'OWASP Top Ten Project',
        url: 'https://owasp.org/www-project-top-ten/',
        type: 'Documentation',
      },
    ],
    avgSalaryRange: '$98k – $148k',
  },
  {
    id: 'cloud-engineer',
    title: 'Cloud Engineer',
    domain: 'Cloud Computing',
    description:
      'Architects resilient, secure, and cost-effective cloud infrastructure using AWS/GCP services, Linux networking, Docker, and Terraform IaC.',
    requiredSkills: [
      { skillId: 'linux-networking', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'docker-containers', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'cloud-aws', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'terraform-iac', importance: 'High', requiredProficiency: 'Beginner' },
      { skillId: 'network-security', importance: 'High', requiredProficiency: 'Beginner' },
    ],
    preferredSkills: [
      { skillId: 'kubernetes', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'python', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'git', importance: 'Low', requiredProficiency: 'Intermediate' },
    ],
    prerequisiteSkillIds: ['linux-networking', 'docker-containers'],
    relatedCareerIds: ['devops-engineer', 'network-engineer', 'software-engineer'],
    learningResources: [
      {
        title: 'AWS Architecture Center',
        url: 'https://aws.amazon.com/architecture/',
        type: 'Documentation',
      },
      {
        title: 'HashiCorp Terraform Tutorials',
        url: 'https://developer.hashicorp.com/terraform/tutorials',
        type: 'Course',
      },
    ],
    avgSalaryRange: '$105k – $148k',
  },
  {
    id: 'devops-engineer',
    title: 'DevOps Engineer',
    domain: 'Cloud Computing',
    description:
      'Automates build-test-release pipelines, Kubernetes container orchestration, Infrastructure as Code, and Prometheus/Grafana observability.',
    requiredSkills: [
      { skillId: 'linux-networking', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'git', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'docker-containers', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'cicd-pipelines', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'kubernetes', importance: 'High', requiredProficiency: 'Beginner' },
    ],
    preferredSkills: [
      { skillId: 'terraform-iac', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'network-monitoring', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'cloud-aws', importance: 'Medium', requiredProficiency: 'Intermediate' },
    ],
    prerequisiteSkillIds: ['git', 'linux-networking', 'docker-containers'],
    relatedCareerIds: ['cloud-engineer', 'ml-engineer', 'software-engineer'],
    learningResources: [
      {
        title: 'Kubernetes Official Tutorials',
        url: 'https://kubernetes.io/docs/tutorials/',
        type: 'Documentation',
      },
      {
        title: 'GitHub Actions Docs',
        url: 'https://docs.github.com/en/actions',
        type: 'Documentation',
      },
    ],
    avgSalaryRange: '$110k – $155k',
  },
  {
    id: 'network-engineer',
    title: 'Network Engineer',
    domain: 'Cloud Computing',
    description:
      'Designs, configures, and troubleshoots enterprise routing, switching, VPN tunnels, firewall policies, and network observability systems.',
    requiredSkills: [
      { skillId: 'linux-networking', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'routing-switching', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'network-security', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'network-monitoring', importance: 'High', requiredProficiency: 'Beginner' },
    ],
    preferredSkills: [
      { skillId: 'cloud-aws', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'python', importance: 'Low', requiredProficiency: 'Beginner' },
      { skillId: 'siem-soc', importance: 'Low', requiredProficiency: 'Beginner' },
    ],
    prerequisiteSkillIds: ['linux-networking'],
    relatedCareerIds: ['cybersecurity-analyst', 'cloud-engineer', 'devops-engineer'],
    learningResources: [
      {
        title: 'Cisco Networking Basics',
        url: 'https://www.netacad.com/courses/networking-basics',
        type: 'Course',
      },
      {
        title: 'Subnetting Practice',
        url: 'https://subnetipv4.com/',
        type: 'Practice',
      },
    ],
    avgSalaryRange: '$88k – $128k',
  },
  {
    id: 'database-admin',
    title: 'Database Administrator',
    domain: 'Programming',
    description:
      'Manages mission-critical SQL and NoSQL clusters, query index tuning, backup/recovery automation, ETL schemas, and database access security.',
    requiredSkills: [
      { skillId: 'sql', importance: 'Critical', requiredProficiency: 'Advanced' },
      { skillId: 'dba-tuning', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'linux-networking', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'nosql-db', importance: 'High', requiredProficiency: 'Beginner' },
    ],
    preferredSkills: [
      { skillId: 'etl-warehousing', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'network-security', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'cloud-aws', importance: 'Low', requiredProficiency: 'Beginner' },
    ],
    prerequisiteSkillIds: ['sql', 'linux-networking'],
    relatedCareerIds: ['data-analyst', 'software-engineer', 'cloud-engineer'],
    learningResources: [
      {
        title: 'PostgreSQL Server Administration Docs',
        url: 'https://www.postgresql.org/docs/current/admin.html',
        type: 'Documentation',
      },
      {
        title: 'Use The Index, Luke!',
        url: 'https://use-the-index-luke.com/',
        type: 'Practice',
      },
    ],
    avgSalaryRange: '$92k – $134k',
  },
  {
    id: 'ui-ux-designer',
    title: 'UI/UX Designer',
    domain: 'UI/UX Design',
    description:
      'Crafts intuitive digital interfaces grounded in visual typography, Figma prototyping systems, WCAG accessibility, and empirical usability research.',
    requiredSkills: [
      { skillId: 'ui-principles', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'figma-prototyping', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'ux-research', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'design-systems', importance: 'High', requiredProficiency: 'Beginner' },
    ],
    preferredSkills: [
      { skillId: 'html-css', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'mobile-native', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'technical-communication', importance: 'Low', requiredProficiency: 'Intermediate' },
    ],
    prerequisiteSkillIds: ['ui-principles'],
    relatedCareerIds: ['web-developer', 'product-manager', 'mobile-developer'],
    learningResources: [
      {
        title: 'Figma Official Learn Design',
        url: 'https://www.figma.com/resource-library/design-basics/',
        type: 'Course',
      },
      {
        title: 'Nielsen Norman Group UX Articles',
        url: 'https://www.nngroup.com/articles/',
        type: 'Documentation',
      },
    ],
    avgSalaryRange: '$85k – $128k',
  },
  {
    id: 'business-analyst',
    title: 'Business Analyst',
    domain: 'Business and Communication',
    description:
      'Bridges business stakeholders and technical teams using requirements engineering, SQL/Excel analysis, BPMN modeling, and agile metrics.',
    requiredSkills: [
      { skillId: 'excel', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'sql', importance: 'High', requiredProficiency: 'Beginner' },
      { skillId: 'requirements-agile', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'business-analytics', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'technical-communication', importance: 'High', requiredProficiency: 'Intermediate' },
    ],
    preferredSkills: [
      { skillId: 'bi-tools', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'product-strategy', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'ux-research', importance: 'Low', requiredProficiency: 'Beginner' },
    ],
    prerequisiteSkillIds: ['excel', 'technical-communication'],
    relatedCareerIds: ['bi-analyst', 'data-analyst', 'product-manager'],
    learningResources: [
      {
        title: 'The Official Scrum Guide',
        url: 'https://scrumguides.org/scrum-guide.html',
        type: 'Documentation',
      },
      {
        title: 'Google Technical Writing Courses',
        url: 'https://developers.google.com/tech-writing',
        type: 'Course',
      },
    ],
    avgSalaryRange: '$76k – $112k',
  },
  {
    id: 'bi-analyst',
    title: 'Business Intelligence Analyst',
    domain: 'Data Science',
    description:
      'Designs executive Power BI/Tableau dashboards, ETL data warehouse models, SQL metrics layers, and KPI forecasting reports.',
    requiredSkills: [
      { skillId: 'sql', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'excel', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'bi-tools', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'data-viz', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'etl-warehousing', importance: 'High', requiredProficiency: 'Beginner' },
    ],
    preferredSkills: [
      { skillId: 'business-analytics', importance: 'Medium', requiredProficiency: 'Intermediate' },
      { skillId: 'python', importance: 'Low', requiredProficiency: 'Beginner' },
      { skillId: 'statistics', importance: 'Low', requiredProficiency: 'Beginner' },
    ],
    prerequisiteSkillIds: ['sql', 'excel'],
    relatedCareerIds: ['data-analyst', 'business-analyst', 'data-scientist'],
    learningResources: [
      {
        title: 'Microsoft Learn Power BI',
        url: 'https://learn.microsoft.com/en-us/training/powerplatform/power-bi',
        type: 'Course',
      },
      {
        title: 'dbt Fundamentals',
        url: 'https://courses.getdbt.com/courses/fundamentals',
        type: 'Course',
      },
    ],
    avgSalaryRange: '$84k – $122k',
  },
  {
    id: 'bioinformatics-analyst',
    title: 'Bioinformatics Analyst',
    domain: 'Bioinformatics',
    description:
      'Applies Python/R algorithms, statistical modeling, and machine learning to genomic sequences and RNA-seq expression datasets.',
    requiredSkills: [
      { skillId: 'molecular-biology', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'python', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'statistics', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'sequence-analysis', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'computational-genomics', importance: 'High', requiredProficiency: 'Beginner' },
    ],
    preferredSkills: [
      { skillId: 'r-biostats', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'data-analysis', importance: 'Medium', requiredProficiency: 'Intermediate' },
      { skillId: 'machine-learning', importance: 'Low', requiredProficiency: 'Beginner' },
    ],
    prerequisiteSkillIds: ['molecular-biology', 'python', 'statistics'],
    relatedCareerIds: ['biotech-researcher', 'data-scientist'],
    learningResources: [
      {
        title: 'Biopython Tutorial & Cookbook',
        url: 'https://biopython.org/DIST/docs/tutorial/Tutorial.html',
        type: 'Documentation',
      },
      {
        title: 'Rosalind Bioinformatics Problems',
        url: 'https://rosalind.info/problems/locations/',
        type: 'Practice',
      },
    ],
    avgSalaryRange: '$92k – $136k',
  },
  {
    id: 'biotech-researcher',
    title: 'Biotechnology Researcher',
    domain: 'Biotechnology',
    description:
      'Leads wet-lab PCR/CRISPR assay design, molecular biology validation, regulatory GLP compliance, and quantitative experimental analysis.',
    requiredSkills: [
      { skillId: 'molecular-biology', importance: 'Critical', requiredProficiency: 'Advanced' },
      { skillId: 'bioprocess-lab', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'genomics-wetlab', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'statistics', importance: 'High', requiredProficiency: 'Beginner' },
      { skillId: 'clinical-bioethics', importance: 'High', requiredProficiency: 'Beginner' },
    ],
    preferredSkills: [
      { skillId: 'sequence-analysis', importance: 'Medium', requiredProficiency: 'Beginner' },
      { skillId: 'r-biostats', importance: 'Low', requiredProficiency: 'Beginner' },
      { skillId: 'technical-communication', importance: 'Medium', requiredProficiency: 'Intermediate' },
    ],
    prerequisiteSkillIds: ['molecular-biology'],
    relatedCareerIds: ['bioinformatics-analyst', 'data-analyst'],
    learningResources: [
      {
        title: 'NCBI Bookshelf — Molecular Biology',
        url: 'https://www.ncbi.nlm.nih.gov/books/NBK21054/',
        type: 'Documentation',
      },
      {
        title: 'LabXchange Virtual Biotech Labs',
        url: 'https://www.labxchange.org/',
        type: 'Practice',
      },
    ],
    avgSalaryRange: '$72k – $108k',
  },
  {
    id: 'product-manager',
    title: 'Technical Product Manager',
    domain: 'Business and Communication',
    description:
      'Aligns engineering, design, and analytics to ship user-centered products backed by quantitative metrics and clear strategy.',
    requiredSkills: [
      { skillId: 'product-strategy', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'technical-communication', importance: 'Critical', requiredProficiency: 'Intermediate' },
      { skillId: 'business-analytics', importance: 'High', requiredProficiency: 'Intermediate' },
      { skillId: 'ux-research', importance: 'High', requiredProficiency: 'Beginner' },
      { skillId: 'sql', importance: 'Medium', requiredProficiency: 'Beginner' },
    ],
    preferredSkills: [
      { skillId: 'requirements-agile', importance: 'Medium', requiredProficiency: 'Intermediate' },
      { skillId: 'figma-prototyping', importance: 'Low', requiredProficiency: 'Beginner' },
      { skillId: 'data-viz', importance: 'Low', requiredProficiency: 'Beginner' },
    ],
    prerequisiteSkillIds: ['technical-communication', 'business-analytics'],
    relatedCareerIds: ['business-analyst', 'ui-ux-designer', 'bi-analyst'],
    learningResources: [
      {
        title: 'SVPG Product Strategy Articles',
        url: 'https://www.svpg.com/articles/',
        type: 'Documentation',
      },
      {
        title: 'Product Exercises & Case Studies',
        url: 'https://www.productexercises.com/',
        type: 'Practice',
      },
    ],
    avgSalaryRange: '$105k – $155k',
  },
];

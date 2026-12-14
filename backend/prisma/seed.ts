import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

interface SkillSeed {
  name: string;
  category: string;
}

interface CareerSkillSeed {
  skillName: string;
  requiredLevel: number;
  weight: number;
}

interface CareerSeed {
  title: string;
  description: string;
  avgSalary: number;
  skills: CareerSkillSeed[];
}

interface CourseSeed {
  skillName: string;
  title: string;
  provider: string;
  url: string;
  targetLevel: number;
}

const SKILLS: SkillSeed[] = [
  { name: 'React', category: 'Frontend' },
  { name: 'TypeScript', category: 'Programming' },
  { name: 'Node.js', category: 'Backend' },
  { name: 'SQL', category: 'Database' },
  { name: 'Docker', category: 'DevOps' },
  { name: 'Python', category: 'Programming' },
  { name: 'Algorithms', category: 'Core CS' },
  { name: 'Git', category: 'Tools' },
  { name: 'Linux & CI/CD', category: 'DevOps' },
  { name: 'Data Pipelines & ETL', category: 'Data Engineering' },
];

// Career skill weights follow the Chapter 3 importance scale (1.0 - 3.0)
const CAREERS: CareerSeed[] = [
  {
    title: 'Full-Stack Developer',
    description:
      'Designs and builds end-to-end web applications across responsive frontends, scalable REST APIs, and relational databases.',
    avgSalary: 55000,
    skills: [
      { skillName: 'React', requiredLevel: 4, weight: 3.0 },
      { skillName: 'TypeScript', requiredLevel: 4, weight: 2.5 },
      { skillName: 'Node.js', requiredLevel: 4, weight: 2.5 },
      { skillName: 'SQL', requiredLevel: 3, weight: 2.0 },
      { skillName: 'Git', requiredLevel: 3, weight: 1.5 },
      { skillName: 'Docker', requiredLevel: 2, weight: 1.0 },
    ],
  },
  {
    title: 'Data Engineer',
    description:
      'Builds reliable data pipelines, optimizes analytical databases, and designs scalable ETL workflows for data-driven products.',
    avgSalary: 65000,
    skills: [
      { skillName: 'Python', requiredLevel: 5, weight: 3.0 },
      { skillName: 'SQL', requiredLevel: 5, weight: 3.0 },
      { skillName: 'Data Pipelines & ETL', requiredLevel: 4, weight: 2.5 },
      { skillName: 'Algorithms', requiredLevel: 4, weight: 2.0 },
      { skillName: 'Docker', requiredLevel: 3, weight: 1.5 },
      { skillName: 'Git', requiredLevel: 3, weight: 1.0 },
    ],
  },
  {
    title: 'DevOps Engineer',
    description:
      'Automates software delivery pipelines, containerizes cloud workloads, and ensures reliable production infrastructure.',
    avgSalary: 70000,
    skills: [
      { skillName: 'Docker', requiredLevel: 5, weight: 3.0 },
      { skillName: 'Linux & CI/CD', requiredLevel: 5, weight: 3.0 },
      { skillName: 'Git', requiredLevel: 4, weight: 2.0 },
      { skillName: 'Python', requiredLevel: 3, weight: 1.5 },
      { skillName: 'Node.js', requiredLevel: 3, weight: 1.5 },
      { skillName: 'SQL', requiredLevel: 3, weight: 1.5 },
    ],
  },
];

const COURSES: CourseSeed[] = [
  // React
  {
    skillName: 'React',
    title: 'React Fundamentals & Hooks in Practice',
    provider: 'Coursera',
    url: 'https://www.coursera.org/learn/react-basics',
    targetLevel: 3,
  },
  {
    skillName: 'React',
    title: 'Advanced React Patterns & Performance Optimization',
    provider: 'Frontend Masters',
    url: 'https://frontendmasters.com/courses/advanced-react-patterns/',
    targetLevel: 5,
  },
  // TypeScript
  {
    skillName: 'TypeScript',
    title: 'TypeScript Essentials for JavaScript Developers',
    provider: 'Microsoft Learn',
    url: 'https://learn.microsoft.com/en-us/training/paths/build-javascript-applications-typescript/',
    targetLevel: 3,
  },
  {
    skillName: 'TypeScript',
    title: 'Type-Level Programming & Enterprise TypeScript',
    provider: 'Total TypeScript',
    url: 'https://www.totaltypescript.com/tutorials',
    targetLevel: 5,
  },
  // Node.js
  {
    skillName: 'Node.js',
    title: 'RESTful API Development with Node.js and NestJS',
    provider: 'Udemy',
    url: 'https://www.udemy.com/topic/nestjs/',
    targetLevel: 3,
  },
  {
    skillName: 'Node.js',
    title: 'Node.js Architecture, Streams & High-Concurrency Services',
    provider: 'Pluralsight',
    url: 'https://www.pluralsight.com/paths/nodejs',
    targetLevel: 5,
  },
  // SQL
  {
    skillName: 'SQL',
    title: 'Relational Databases & Practical PostgreSQL Queries',
    provider: 'PostgreSQL Tutorial',
    url: 'https://www.postgresqltutorial.com/',
    targetLevel: 3,
  },
  {
    skillName: 'SQL',
    title: 'PostgreSQL Query Tuning, Indexing & Window Functions',
    provider: 'Coursera',
    url: 'https://www.coursera.org/specializations/postgresql-for-everybody',
    targetLevel: 5,
  },
  // Docker
  {
    skillName: 'Docker',
    title: 'Docker Containers & Multi-Service Compose Basics',
    provider: 'Docker Docs',
    url: 'https://docs.docker.com/get-started/',
    targetLevel: 3,
  },
  {
    skillName: 'Docker',
    title: 'Production Container Security, Multi-Stage Builds & Orchestration',
    provider: 'KodeKloud',
    url: 'https://kodekloud.com/courses/docker-for-the-absolute-beginner/',
    targetLevel: 5,
  },
  // Python
  {
    skillName: 'Python',
    title: 'Intermediate Python Data Structures & Scripting',
    provider: 'Real Python',
    url: 'https://realpython.com/learning-paths/python3-introduction/',
    targetLevel: 3,
  },
  {
    skillName: 'Python',
    title: 'High-Performance Python for Data Engineering & Automation',
    provider: 'DataCamp',
    url: 'https://www.datacamp.com/tracks/data-engineer-with-python',
    targetLevel: 5,
  },
  // Algorithms
  {
    skillName: 'Algorithms',
    title: 'Core Data Structures & Graph Algorithms',
    provider: 'Coursera (Princeton)',
    url: 'https://www.coursera.org/learn/algorithms-part1',
    targetLevel: 3,
  },
  {
    skillName: 'Algorithms',
    title: 'Dynamic Programming & Algorithmic Complexity Mastery',
    provider: 'MIT OpenCourseWare',
    url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/',
    targetLevel: 5,
  },
  // Git
  {
    skillName: 'Git',
    title: 'Collaborative Git Branching, Rebasing & Pull Requests',
    provider: 'Atlassian Git Tutorials',
    url: 'https://www.atlassian.com/git/tutorials',
    targetLevel: 3,
  },
  {
    skillName: 'Git',
    title: 'Advanced Git Internals, Bisect & Monorepo Workflows',
    provider: 'Pro Git Book',
    url: 'https://git-scm.com/book/en/v2',
    targetLevel: 4,
  },
  // Linux & CI/CD
  {
    skillName: 'Linux & CI/CD',
    title: 'Linux Shell Scripting & GitHub Actions Fundamentals',
    provider: 'Linux Foundation',
    url: 'https://training.linuxfoundation.org/training/introduction-to-linux/',
    targetLevel: 3,
  },
  {
    skillName: 'Linux & CI/CD',
    title: 'Enterprise CI/CD Pipelines, Systemd & Production Observability',
    provider: 'GitHub Skills',
    url: 'https://skills.github.com/',
    targetLevel: 5,
  },
  // Data Pipelines & ETL
  {
    skillName: 'Data Pipelines & ETL',
    title: 'Introduction to Batch ETL & Data Modeling',
    provider: 'Coursera',
    url: 'https://www.coursera.org/learn/etl-and-data-pipelines-shell-airflow-kafka',
    targetLevel: 3,
  },
  {
    skillName: 'Data Pipelines & ETL',
    title: 'Production Data Orchestration with Apache Airflow & dbt',
    provider: 'Astronomer Academy',
    url: 'https://academy.astronomer.io/',
    targetLevel: 5,
  },
];

async function main(): Promise<void> {
  console.log('Starting idempotent database seeding (UUID schema)...');

  // 1. Upsert all skills and cache their UUIDs by name
  const skillMap = new Map<string, string>();
  for (const skillData of SKILLS) {
    const skill = await prisma.skill.upsert({
      where: { name: skillData.name },
      update: { category: skillData.category },
      create: { name: skillData.name, category: skillData.category },
    });
    skillMap.set(skill.name, skill.id);
  }
  console.log(`Seeded ${skillMap.size} skills.`);

  // 2. Upsert careers and their weighted skill requirements
  for (const careerData of CAREERS) {
    const career = await prisma.career.upsert({
      where: { title: careerData.title },
      update: {
        description: careerData.description,
        avgSalary: careerData.avgSalary,
      },
      create: {
        title: careerData.title,
        description: careerData.description,
        avgSalary: careerData.avgSalary,
      },
    });

    for (const reqSkill of careerData.skills) {
      const skillId = skillMap.get(reqSkill.skillName);
      if (!skillId) {
        throw new Error(`Skill "${reqSkill.skillName}" not found during seeding.`);
      }

      await prisma.careerSkill.upsert({
        where: {
          careerId_skillId: {
            careerId: career.id,
            skillId,
          },
        },
        update: {
          requiredLevel: reqSkill.requiredLevel,
          weight: reqSkill.weight,
        },
        create: {
          careerId: career.id,
          skillId,
          requiredLevel: reqSkill.requiredLevel,
          weight: reqSkill.weight,
        },
      });
    }
  }
  console.log(`Seeded ${CAREERS.length} careers with weighted skill requirements.`);

  // 3. Seed courses idempotently (find existing by title + skillId before creating)
  let coursesCreatedOrUpdated = 0;
  for (const courseData of COURSES) {
    const skillId = skillMap.get(courseData.skillName);
    if (!skillId) {
      throw new Error(`Skill "${courseData.skillName}" not found for course "${courseData.title}".`);
    }

    const existingCourse = await prisma.course.findFirst({
      where: {
        title: courseData.title,
        skillId,
      },
    });

    if (existingCourse) {
      await prisma.course.update({
        where: { id: existingCourse.id },
        data: {
          provider: courseData.provider,
          url: courseData.url,
          targetLevel: courseData.targetLevel,
        },
      });
    } else {
      await prisma.course.create({
        data: {
          title: courseData.title,
          provider: courseData.provider,
          url: courseData.url,
          targetLevel: courseData.targetLevel,
          skillId,
        },
      });
    }
    coursesCreatedOrUpdated++;
  }
  console.log(`Seeded ${coursesCreatedOrUpdated} recommended courses.`);

  // 4. Upsert test ADMIN and STUDENT accounts
  const saltRounds = 10;
  const adminPasswordHash = await bcrypt.hash('Admin@1234', saltRounds);
  const studentPasswordHash = await bcrypt.hash('Student@1234', saltRounds);

  await prisma.user.upsert({
    where: { email: 'admin@cs-career.edu' },
    update: {
      fullName: 'System Administrator',
      role: Role.ADMIN,
      passwordHash: adminPasswordHash,
    },
    create: {
      email: 'admin@cs-career.edu',
      passwordHash: adminPasswordHash,
      fullName: 'System Administrator',
      role: Role.ADMIN,
    },
  });

  const sampleStudent = await prisma.user.upsert({
    where: { email: 'student@cs-career.edu' },
    update: {
      fullName: 'Somchai Jaidee',
      studentId: '65010001',
      year: 3,
      gpa: 3.45,
      role: Role.STUDENT,
      passwordHash: studentPasswordHash,
    },
    create: {
      email: 'student@cs-career.edu',
      passwordHash: studentPasswordHash,
      fullName: 'Somchai Jaidee',
      studentId: '65010001',
      year: 3,
      gpa: 3.45,
      role: Role.STUDENT,
    },
  });

  // 5. Upsert initial skill proficiencies for the sample student
  const initialStudentSkills: Array<{ skillName: string; proficiency: number }> = [
    { skillName: 'React', proficiency: 3 },
    { skillName: 'TypeScript', proficiency: 2 },
    { skillName: 'Node.js', proficiency: 2 },
    { skillName: 'SQL', proficiency: 3 },
    { skillName: 'Git', proficiency: 4 },
    { skillName: 'Python', proficiency: 2 },
  ];

  for (const item of initialStudentSkills) {
    const skillId = skillMap.get(item.skillName);
    if (!skillId) {
      throw new Error(`Skill "${item.skillName}" not found for sample student.`);
    }

    await prisma.userSkill.upsert({
      where: {
        userId_skillId: {
          userId: sampleStudent.id,
          skillId,
        },
      },
      update: { proficiency: item.proficiency },
      create: {
        userId: sampleStudent.id,
        skillId,
        proficiency: item.proficiency,
      },
    });
  }

  console.log('Seeded ADMIN (admin@cs-career.edu) and STUDENT (student@cs-career.edu) accounts.');
  console.log('Database seeding completed successfully.');
}

main()
  .catch((error) => {
    console.error('Database seeding failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

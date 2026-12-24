export const SCHOOL_IMAGES = {
  heroStudents: '/assets/aistudio/bff4822584aa20e4b575e5228fa6b2db_f28705eb.jpg',
  campusBuilding: '/src/assets/images/campus_building_1798027947959.jpg',
  programEarlyYears: '/src/assets/images/program_early_years_1798027949542.jpg',
  programPrimary: '/src/assets/images/program_primary_1798027949531.jpg',
  programMiddle:
    'https://lh3.googleusercontent.com/aida/ALJJyrBupP8bBCp-xyF035iwo-eLWG0sHzUAuoF1FYKuH5lTfQZYx_UYFTTCPPjMUIAiDLFChg_bcvWsmT3R95euJ6DtE5BLQhcz9CE4Q0qyjbx-OTFXTO7r6RMJT7Ik88K3ROdXW_jYd3oQQPZNBJcwI26dotDlSmg540YELqNEEimN_cf1Os3QzwHvpODgsPoZ9lPIx61HCbuI-EuwU0fBSLG-CdNc1MXthyV3bsT6fDloT7x6BpHm84ptfA',
  programHigh: '/src/assets/images/program_high_1798027952145.jpg',
  programCocurricular:
    'https://lh3.googleusercontent.com/aida/ALJJyrB_R_uJa05RCxTAh4PMz_v6Sh0i0dAocPMMr0Po1VdSj3nafU6Andv_8uJ6sFtEkuIWZmY_TH4mNztVTCxBfyd0soHbbG62sfOat0Ay7vx0lquJypyTabH4x7HCFJyYhzgbWG2yYhwMJo359sMTAygoxSvnmyHkCp7u9OxaFwLJjM5KIk1647E4S91QMiQcaxO7e7lAzc2hRo3ovqJq_5FzQXrvsGSoT-iGR5N9XFZ1T8f0RMd7uCYOwO5lLyPfkA',
  admissionsStudents: '/src/assets/images/admissions_students_1798027951342.jpg',
} as const;

export interface ProgramInfo {
  id: string;
  title: string;
  tagline: string;
  ageOrGrade: string;
  image: string;
  alt: string;
  overview: string;
  curriculum: string;
  hours: string;
  ratio: string;
  lead: string;
  highlights: string[];
  subjects: string[];
}

export const PROGRAMS: ProgramInfo[] = [
  {
    id: 'early-years',
    title: 'Early Years',
    tagline: 'A nurturing start for lifelong learning.',
    ageOrGrade: 'Ages 3–5',
    image: SCHOOL_IMAGES.programEarlyYears,
    alt: 'Early Years children learning together in a bright classroom',
    overview:
      'Our Early Years Foundation Stage blends play-based inquiry with gentle structure, helping young learners develop language, numeracy, motor confidence, and warmth toward others.',
    curriculum: 'Play-Based International Early Years Curriculum',
    hours: '8:30 AM – 2:30 PM (Extended care until 5:00 PM)',
    ratio: '8:1 Student-Teacher Ratio',
    lead: 'Ms. Claire Henderson, Head of Early Years',
    highlights: [
      'Purpose-built sunlit Montessori studios and shaded garden play deck',
      'Daily phonics, storytelling circles, and early bilingual songs',
      'Sensory arts, music exploration, and outdoor nature discovery',
      'Dedicated learning journals shared weekly with families',
    ],
    subjects: ['Early Literacy', 'Numeracy Foundations', 'Sensory Art', 'Music & Movement', 'World Languages', 'Outdoor Play'],
  },
  {
    id: 'primary-school',
    title: 'Primary School',
    tagline: 'Building strong foundations for the future.',
    ageOrGrade: 'Grades 1–5',
    image: SCHOOL_IMAGES.programPrimary,
    alt: 'Primary school student writing at her classroom desk',
    overview:
      'Primary School ignites curiosity across core literacy, mathematics, science, and humanities while nurturing collaborative habits, personal responsibility, and creative confidence.',
    curriculum: 'International Primary Inquiry Framework',
    hours: '8:15 AM – 3:00 PM',
    ratio: '12:1 Student-Teacher Ratio',
    lead: 'Mr. David Okafor, Head of Primary School',
    highlights: [
      'Small-group reading workshops and hands-on mathematics labs',
      'Integrated STEAM design projects every semester',
      'Choice of French, Spanish, or Mandarin starting in Grade 1',
      'Weekly library research, visual arts, swimming, and choir',
    ],
    subjects: ['English Language', 'Mathematics', 'Integrated Science', 'Global Studies', 'World Languages', 'Visual Arts & PE'],
  },
  {
    id: 'middle-school',
    title: 'Middle School',
    tagline: 'Encouraging curiosity and critical thinking.',
    ageOrGrade: 'Grades 6–8',
    image: SCHOOL_IMAGES.programMiddle,
    alt: 'Middle school student reading an open book',
    overview:
      'Designed for the transitional adolescent years, Middle School deepens analytical writing, scientific investigation, and independent study skills within a close advisory community.',
    curriculum: 'International Middle Years Programme',
    hours: '8:00 AM – 3:15 PM',
    ratio: '14:1 Student-Teacher Ratio',
    lead: 'Dr. Priya Nair, Head of Middle School',
    highlights: [
      'Daily faculty advisory groups supporting wellbeing and goal setting',
      'Interdisciplinary lab sciences, robotics studio, and digital media',
      'Debate club, Model UN junior delegates, and literary journal',
      'Annual outdoor leadership expedition and service-learning week',
    ],
    subjects: ['Literature & Rhetoric', 'Algebra & Geometry', 'Lab Sciences', 'World History', 'Computer Science', 'Modern Languages'],
  },
  {
    id: 'high-school',
    title: 'High School',
    tagline: 'Preparing leaders for college and beyond.',
    ageOrGrade: 'Grades 9–12',
    image: SCHOOL_IMAGES.programHigh,
    alt: 'High school students conducting a science experiment in the lab',
    overview:
      'Our rigorous High School pathway pairs international diploma coursework with dedicated university counseling, capstone research, and authentic leadership opportunities across campus.',
    curriculum: 'International Diploma & Advanced Honours Pathway',
    hours: '8:00 AM – 3:30 PM',
    ratio: '15:1 Student-Teacher Ratio',
    lead: 'Dr. Thomas Lindholm, Principal of Senior School',
    highlights: [
      'Individual university advising beginning in Grade 9 with a 98% acceptance rate',
      'University-grade chemistry, physics, biology, and innovation laboratories',
      'Senior capstone thesis mentored by faculty and industry guests',
      'Global exchange partnerships with sister schools in Europe and Asia',
    ],
    subjects: ['Advanced Literature', 'Calculus & Statistics', 'Physics, Chem & Bio', 'Economics', 'Computer Engineering', 'Philosophy'],
  },
  {
    id: 'co-curricular',
    title: 'Co-Curricular',
    tagline: 'Explore talents beyond the classroom.',
    ageOrGrade: 'Clubs & Activities',
    image: SCHOOL_IMAGES.programCocurricular,
    alt: 'Students playing football on the campus sports field',
    overview:
      'With over 30 after-school clubs, varsity athletics, performing ensembles, and service initiatives, every student discovers passions, resilience, and lifelong friendships beyond exams.',
    curriculum: 'Enrichment, Athletics & Leadership Program',
    hours: '3:30 PM – 5:15 PM (Weekdays & Saturday Fixtures)',
    ratio: 'Specialist Coaches & Faculty Mentors',
    lead: 'Coach Sarah Morales, Director of Student Life',
    highlights: [
      'Competitive football, basketball, swimming, track, and tennis teams',
      'Symphony orchestra, chamber choir, theatre productions, and film society',
      'FIRST Robotics team, eco-council, and coding hackathon squad',
      'Student-led community outreach and international charity partnerships',
    ],
    subjects: ['Varsity Athletics', 'Performing Arts', 'Robotics & STEM', 'Model UN & Debate', 'Visual Media', 'Community Service'],
  },
];

export interface CampusLifeItem {
  id: string;
  label: string;
  title: string;
  summary: string;
  highlights: string[];
  statValue: string;
  statLabel: string;
  image: string;
  alt: string;
}

export const CAMPUS_LIFE_ITEMS: CampusLifeItem[] = [
  {
    id: 'athletics',
    label: 'Athletics',
    title: 'Teamwork, Fitness & Fair Play',
    summary:
      'From floodlit grass pitches to a 25-meter heated indoor pool and multi-court gymnasium, our athletics programme encourages joyful participation alongside inter-school championship competition.',
    highlights: [
      '14 inter-school sports squads across Junior and Senior divisions',
      '25-meter indoor swimming pool and athletic conditioning suite',
      'Qualified physical education specialists and sports physiotherapist on site',
    ],
    statValue: '14',
    statLabel: 'Competitive Varsity & Junior Teams',
    image: SCHOOL_IMAGES.programCocurricular,
    alt: 'Students participating in outdoor football training on the school pitch',
  },
  {
    id: 'academics-labs',
    label: 'STEM & Innovation',
    title: 'Hands-On Discovery & Research',
    summary:
      'Students move from textbook theory to real experimentation across four modern science laboratories, a robotics fabrication workshop, and collaborative computer engineering studios.',
    highlights: [
      'University-grade chemistry, biology, and physics lab benches',
      'Dedicated robotics arena with 3D printing and laser-cutting tools',
      'Annual Science & Engineering Fair judged by visiting researchers',
    ],
    statValue: '4',
    statLabel: 'Dedicated Science & Robotics Labs',
    image: SCHOOL_IMAGES.programHigh,
    alt: 'Students conducting experiments with microscopes and glassware in the lab',
  },
  {
    id: 'community',
    label: 'Student Life',
    title: 'A Welcoming Global Community',
    summary:
      'Representing more than 20 nationalities, our campus celebrates cultural traditions, peer mentorship, house competitions, and student-led service projects throughout the academic year.',
    highlights: [
      'Four cross-grade campus Houses fostering mentorship and spirit',
      'Annual International Heritage Day, book festival, and art showcase',
      'On-campus student wellness counsellors and quiet study gardens',
    ],
    statValue: '20+',
    statLabel: 'Nationalities Represented on Campus',
    image: SCHOOL_IMAGES.admissionsStudents,
    alt: 'Students relaxing and reading together on the sunlit campus lawn',
  },
];

export interface NewsEventItem {
  id: string;
  type: 'Event' | 'News';
  date: string;
  title: string;
  excerpt: string;
  location: string;
  body: string;
}

export const NEWS_EVENTS: NewsEventItem[] = [
  {
    id: 'open-house-2027',
    type: 'Event',
    date: 'January 23, 2027',
    title: 'Winter Campus Open House & Admissions Morning',
    excerpt:
      'Tour our classrooms, meet division heads and student ambassadors, and learn about scholarships for the 2027–28 academic year.',
    location: 'Main Atrium, Faisalabad Campus',
    body:
      'Prospective families are warmly invited to experience FSD Web School in session. The morning begins at 9:30 AM with a welcome address from our Principal, followed by guided student-led tours of the Early Years wing, library, science laboratories, and sports complex. Admissions advisors will remain available until 12:30 PM for individual application guidance and scholarship inquiries.',
  },
  {
    id: 'robotics-championship',
    type: 'News',
    date: 'December 12, 2026',
    title: 'Senior Robotics Team Advances to Regional Finals',
    excerpt:
      'Our Grade 10 and 11 engineering students earned First Place in autonomous navigation among 28 competing international schools.',
    location: 'Faisalabad Tech Arena',
    body:
      'After four months of prototyping, coding, and afternoon testing in our innovation lab, the FSD Web School Falcons robotics squad captured the top autonomous navigation award at the Inter-School Robotics Invitational. The team will represent our region at the National Finals next spring with a redesigned modular gripper assembly.',
  },
  {
    id: 'winter-concert',
    type: 'Event',
    date: 'February 11, 2027',
    title: 'Annual Winter Orchestra & Choir Gala',
    excerpt:
      'Celebrate the season with performances from our Primary Choir, Chamber Strings, and Senior Concert Band in the main auditorium.',
    location: 'Founders Hall Auditorium',
    body:
      'Over 140 student musicians across Grades 3 through 12 will take the stage for an evening of classical masterworks, world folk arrangements, and contemporary choral pieces. Doors open at 6:00 PM with an art exhibition curated by our Visual Media students in the adjoining gallery lobby.',
  },
  {
    id: 'university-offers',
    type: 'News',
    date: 'November 28, 2026',
    title: 'Class of 2026 Reaches 98% University Acceptance',
    excerpt:
      'Graduates secured offers from leading universities across the UK, North America, Europe, and Asia in medicine, engineering, and the arts.',
    location: 'Senior School Advising Office',
    body:
      'FSD Web School proudly celebrates the Class of 2026. Of our 118 graduating seniors, 98% received offers to their first- or second-choice universities, collectively earning over $1.8 million in merit scholarships across disciplines ranging from biomedical engineering to architecture and international law.',
  },
];

export const TOUR_CHAPTERS = [
  {
    id: 'atrium',
    title: 'Main Atrium & Campus Grounds',
    duration: '01:20',
    description:
      'Step through the sunlit limestone and glass atrium opening onto landscaped lawns and shaded student walkways.',
    image: SCHOOL_IMAGES.campusBuilding,
  },
  {
    id: 'library',
    title: 'Founders Library & Study Commons',
    duration: '01:45',
    description:
      'Over 28,000 print volumes, quiet reading alcoves, and collaborative research tables beneath arched oak-framed windows.',
    image: SCHOOL_IMAGES.heroStudents,
  },
  {
    id: 'early-years',
    title: 'Early Years Discovery Studios',
    duration: '01:15',
    description:
      'Warm, sunlit classrooms designed for purposeful play, storytelling, and early numeracy confidence for ages 3–5.',
    image: SCHOOL_IMAGES.programEarlyYears,
  },
  {
    id: 'science',
    title: 'Science & Innovation Wing',
    duration: '01:50',
    description:
      'Modern chemistry, physics, and biology labs supporting hands-on experimentation and senior capstone research.',
    image: SCHOOL_IMAGES.programHigh,
  },
  {
    id: 'quad',
    title: 'Green Quad & Student Life',
    duration: '01:10',
    description:
      'Where friends gather under shade trees between classes to read, collaborate, and celebrate our global community.',
    image: SCHOOL_IMAGES.admissionsStudents,
  },
];

export const SCHOOL_CALENDAR = [
  { term: 'Spring Term Begins', date: 'January 11, 2027' },
  { term: 'Winter Campus Open House', date: 'January 23, 2027' },
  { term: 'Annual Winter Orchestra Gala', date: 'February 11, 2027' },
  { term: 'Mid-Term Break', date: 'March 1 – March 5, 2027' },
  { term: 'Priority Admissions Deadline', date: 'March 31, 2027' },
  { term: 'Science & Innovation Exhibition', date: 'April 22, 2027' },
  { term: 'Class of 2027 Graduation', date: 'June 18, 2027' },
];

export const LEADERSHIP_TEAM = [
  {
    name: 'Dr. Margaret Al-Mansoor',
    role: 'Head of School',
    bio: '24 years in international school leadership across London, Singapore, and Faisalabad.',
  },
  {
    name: 'Dr. Thomas Lindholm',
    role: 'Principal, Senior School',
    bio: 'Former IB examiner specializing in physics education and global university placement.',
  },
  {
    name: 'Mr. David Okafor',
    role: 'Head of Primary School',
    bio: 'Champion of inquiry-based numeracy, bilingual literacy, and joyful classroom culture.',
  },
  {
    name: 'Ms. Claire Henderson',
    role: 'Head of Early Years',
    bio: 'Montessori-trained specialist focused on foundational confidence and play-based growth.',
  },
];

export const NAV_LINKS = [
  { id: 'home', label: 'Home', path: '/' },
  { id: 'about', label: 'About Us', path: '/about' },
  { id: 'admissions', label: 'Admissions', path: '/admissions' },
  { id: 'academics', label: 'Academics', path: '/academics' },
  { id: 'student-notices', label: 'Updates', path: '/student-notices' },
  { id: 'results', label: 'Results', path: '/results' },
  { id: 'campus-life', label: 'Campus Life', path: '/campus-life' },
  { id: 'news-events', label: 'News & Events', path: '/news-events' },
  { id: 'contact', label: 'Contact', path: '/contact' },
] as const;

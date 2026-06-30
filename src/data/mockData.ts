import type { Subject, Student, Teacher, Notification, SoutenanceSession } from '../types';

export const mockSubjects: Subject[] = [
  {
    id: '1',
    title: 'Développement d\'une plateforme e-learning adaptive avec IA',
    description: 'Conception et implémentation d\'un système d\'apprentissage en ligne utilisant l\'intelligence artificielle pour personnaliser les parcours pédagogiques selon le profil de chaque étudiant.',
    technologies: ['React', 'Node.js', 'TensorFlow', 'PostgreSQL'],
    supervisor: 'Dr. Sonia Trabelsi',
    status: 'available',
    type: 'PFE',
    department: 'Génie Logiciel',
  },
  {
    id: '2',
    title: 'Système de détection d\'intrusions réseau basé sur le Machine Learning',
    description: 'Développement d\'un IDS (Intrusion Detection System) intelligent utilisant des algorithmes de machine learning pour détecter et classifier les attaques réseau en temps réel.',
    technologies: ['Python', 'Scikit-learn', 'Wireshark', 'Kafka'],
    supervisor: 'Dr. Karim Mejri',
    status: 'taken',
    type: 'PFE',
    department: 'Sécurité Informatique',
  },
  {
    id: '3',
    title: 'Application mobile de gestion agricole intelligente',
    description: 'Développement d\'une application mobile IoT pour la gestion intelligente des exploitations agricoles avec capteurs connectés et tableaux de bord analytiques.',
    technologies: ['Flutter', 'Firebase', 'Arduino', 'MQTT'],
    supervisor: 'Dr. Amira Khlifi',
    status: 'available',
    type: 'PFA',
    department: 'Systèmes d\'Information',
  },
  {
    id: '4',
    title: 'Chatbot conversationnel pour le support universitaire',
    description: 'Création d\'un assistant virtuel intelligent capable de répondre aux questions des étudiants et de gérer les demandes administratives de manière automatisée.',
    technologies: ['Python', 'BERT', 'FastAPI', 'Vue.js'],
    supervisor: 'Dr. Nadia Hamrouni',
    status: 'pending',
    type: 'PFE',
    department: 'Intelligence Artificielle',
  },
  {
    id: '5',
    title: 'Infrastructure cloud multi-tenant pour PME tunisiennes',
    description: 'Conception d\'une architecture cloud scalable basée sur Kubernetes pour héberger les applications de petites et moyennes entreprises avec isolation et facturation automatique.',
    technologies: ['Kubernetes', 'Docker', 'Terraform', 'AWS'],
    supervisor: 'Dr. Raouf Bourguiba',
    status: 'available',
    type: 'PFE',
    department: 'Réseaux & Télécoms',
  },
  {
    id: '6',
    title: 'Blockchain pour la certification des diplômes universitaires',
    description: 'Implémentation d\'un système décentralisé de certification et de vérification des diplômes universitaires basé sur la technologie blockchain Ethereum.',
    technologies: ['Solidity', 'Ethereum', 'Web3.js', 'React'],
    supervisor: 'Dr. Sonia Trabelsi',
    status: 'available',
    type: 'PFA',
    department: 'Génie Logiciel',
  },
];

export const mockStudents: Student[] = [
  { id: '1', name: 'Mohamed Ben Ali', email: 'mohamed.benali@isi.rnu.tn', year: '3L', subject: 'Plateforme e-learning adaptive avec IA', supervisor: 'Dr. Sonia Trabelsi', progress: 75, status: 'active' },
  { id: '2', name: 'Fatima Zahra Meddeb', email: 'fatima.meddeb@isi.rnu.tn', year: 'M2', subject: 'Détection d\'intrusions réseau ML', supervisor: 'Dr. Karim Mejri', progress: 90, status: 'active' },
  { id: '3', name: 'Youssef Ghannouchi', email: 'youssef.ghannouchi@isi.rnu.tn', year: '3L', subject: 'Application mobile agricole', supervisor: 'Dr. Amira Khlifi', progress: 45, status: 'active' },
  { id: '4', name: 'Ines Boulila', email: 'ines.boulila@isi.rnu.tn', year: 'M1', subject: 'Chatbot universitaire', supervisor: 'Dr. Nadia Hamrouni', progress: 60, status: 'active' },
  { id: '5', name: 'Rami Cherif', email: 'rami.cherif@isi.rnu.tn', year: '3L', subject: undefined, supervisor: undefined, progress: 0, status: 'active' },
  { id: '6', name: 'Salma Hamdi', email: 'salma.hamdi@isi.rnu.tn', year: 'M2', subject: 'Infrastructure cloud multi-tenant', supervisor: 'Dr. Raouf Bourguiba', progress: 85, status: 'active' },
];

export const mockTeachers: Teacher[] = [
  { id: '1', name: 'Dr. Sonia Trabelsi', email: 'sonia.trabelsi@isi.rnu.tn', department: 'Génie Logiciel', speciality: 'IA & Machine Learning', subjectsCount: 4, studentsCount: 8 },
  { id: '2', name: 'Dr. Karim Mejri', email: 'karim.mejri@isi.rnu.tn', department: 'Sécurité Informatique', speciality: 'Cybersécurité & Réseaux', subjectsCount: 3, studentsCount: 6 },
  { id: '3', name: 'Dr. Amira Khlifi', email: 'amira.khlifi@isi.rnu.tn', department: 'SI', speciality: 'Systèmes embarqués & IoT', subjectsCount: 2, studentsCount: 4 },
  { id: '4', name: 'Dr. Nadia Hamrouni', email: 'nadia.hamrouni@isi.rnu.tn', department: 'Intelligence Artificielle', speciality: 'NLP & Data Science', subjectsCount: 3, studentsCount: 5 },
  { id: '5', name: 'Dr. Raouf Bourguiba', email: 'raouf.bourguiba@isi.rnu.tn', department: 'Réseaux & Télécoms', speciality: 'Cloud Computing & DevOps', subjectsCount: 2, studentsCount: 3 },
];

export const mockNotifications: Notification[] = [
  { id: '1', type: 'success', title: 'Sujet accepté', message: 'Votre candidature pour "Plateforme e-learning" a été acceptée par Dr. Trabelsi.', time: 'Il y a 2h', read: false },
  { id: '2', type: 'info', title: 'Nouvelle soutenance planifiée', message: 'Votre soutenance est programmée pour le 15 juin 2024 à 10h00 en salle B12.', time: 'Il y a 5h', read: false },
  { id: '3', type: 'warning', title: 'Rapport en attente', message: 'N\'oubliez pas de soumettre votre rapport de mi-parcours avant le 30 mai.', time: 'Hier', read: false },
  { id: '4', type: 'info', title: 'Nouveau commentaire', message: 'Dr. Trabelsi a ajouté un commentaire sur votre rapport de progression.', time: 'Hier', read: true },
  { id: '5', type: 'success', title: 'Note publiée', message: 'Votre note de PFE a été publiée : 16.5/20. Félicitations !', time: 'Il y a 3j', read: true },
  { id: '6', type: 'error', title: 'Rapport rejeté', message: 'Votre rapport a été retourné pour corrections. Consultez les remarques.', time: 'Il y a 5j', read: true },
];

export const mockSoutenances: SoutenanceSession[] = [
  { id: '1', student: 'Fatima Zahra Meddeb', subject: 'Détection d\'intrusions réseau ML', date: '2024-06-15', time: '10:00', room: 'Salle B12', supervisor: 'Dr. Karim Mejri', jury: ['Dr. Sonia Trabelsi', 'Dr. Raouf Bourguiba'], status: 'scheduled' },
  { id: '2', student: 'Salma Hamdi', subject: 'Infrastructure cloud multi-tenant', date: '2024-06-16', time: '14:00', room: 'Amphi A', supervisor: 'Dr. Raouf Bourguiba', jury: ['Dr. Karim Mejri', 'Dr. Amira Khlifi'], status: 'scheduled' },
  { id: '3', student: 'Mohamed Ben Ali', subject: 'Plateforme e-learning adaptive avec IA', date: '2024-06-18', time: '09:00', room: 'Salle C5', supervisor: 'Dr. Sonia Trabelsi', jury: ['Dr. Nadia Hamrouni', 'Dr. Karim Mejri'], status: 'scheduled' },
  { id: '4', student: 'Ines Boulila', subject: 'Chatbot universitaire', date: '2024-06-20', time: '11:00', room: 'Salle B8', supervisor: 'Dr. Nadia Hamrouni', jury: ['Dr. Sonia Trabelsi', 'Dr. Amira Khlifi'], status: 'scheduled' },
  { id: '5', student: 'Youssef Ghannouchi', subject: 'Application mobile agricole', date: '2024-06-22', time: '15:00', room: 'Salle D3', supervisor: 'Dr. Amira Khlifi', jury: ['Dr. Raouf Bourguiba', 'Dr. Nadia Hamrouni'], status: 'scheduled' },
];

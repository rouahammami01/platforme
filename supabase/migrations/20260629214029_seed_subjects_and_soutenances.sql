/*
# Données initiales — Sujets et Soutenances

## Description
Insertion des données initiales de la plateforme ISI Kef :
- 6 sujets PFE/PFA représentatifs des filières de l'ISI Kef
- 5 sessions de soutenance planifiées pour juin 2024

## Données insérées

### Sujets (subjects)
6 sujets couvrant les 6 départements de l'ISI Kef avec différents statuts
et technologies modernes.

### Soutenances (soutenance_sessions)
5 sessions planifiées pour la période de soutenance de juin 2024,
avec salles, horaires et composition des jurys.

## Notes
- Les sujets sont insérés sans supervisor_id (NULL) car les comptes
  enseignants n'existent pas encore — supervisor_name est dénormalisé.
- Les soutenances utilisent également des noms dénormalisés.
- Les données sont insérées uniquement si la table est vide (ON CONFLICT DO NOTHING).
*/

-- Subjects seed (only if table is empty)
INSERT INTO subjects (title, description, technologies, supervisor_name, status, type, department)
SELECT * FROM (VALUES
  (
    'Développement d''une plateforme e-learning adaptive avec IA',
    'Conception et implémentation d''un système d''apprentissage en ligne utilisant l''intelligence artificielle pour personnaliser les parcours pédagogiques selon le profil de chaque étudiant.',
    ARRAY['React', 'Node.js', 'TensorFlow', 'PostgreSQL'],
    'Dr. Sonia Trabelsi',
    'available',
    'PFE',
    'Génie Logiciel'
  ),
  (
    'Système de détection d''intrusions réseau basé sur le Machine Learning',
    'Développement d''un IDS (Intrusion Detection System) intelligent utilisant des algorithmes de machine learning pour détecter et classifier les attaques réseau en temps réel.',
    ARRAY['Python', 'Scikit-learn', 'Wireshark', 'Kafka'],
    'Dr. Karim Mejri',
    'taken',
    'PFE',
    'Sécurité Informatique'
  ),
  (
    'Application mobile de gestion agricole intelligente',
    'Développement d''une application mobile IoT pour la gestion intelligente des exploitations agricoles avec capteurs connectés et tableaux de bord analytiques.',
    ARRAY['Flutter', 'Firebase', 'Arduino', 'MQTT'],
    'Dr. Amira Khlifi',
    'available',
    'PFA',
    'Systèmes d''Information'
  ),
  (
    'Chatbot conversationnel pour le support universitaire',
    'Création d''un assistant virtuel intelligent capable de répondre aux questions des étudiants et de gérer les demandes administratives de manière automatisée.',
    ARRAY['Python', 'BERT', 'FastAPI', 'Vue.js'],
    'Dr. Nadia Hamrouni',
    'pending',
    'PFE',
    'Intelligence Artificielle'
  ),
  (
    'Infrastructure cloud multi-tenant pour PME tunisiennes',
    'Conception d''une architecture cloud scalable basée sur Kubernetes pour héberger les applications de petites et moyennes entreprises avec isolation et facturation automatique.',
    ARRAY['Kubernetes', 'Docker', 'Terraform', 'AWS'],
    'Dr. Raouf Bourguiba',
    'available',
    'PFE',
    'Réseaux & Télécoms'
  ),
  (
    'Blockchain pour la certification des diplômes universitaires',
    'Implémentation d''un système décentralisé de certification et de vérification des diplômes universitaires basé sur la technologie blockchain Ethereum.',
    ARRAY['Solidity', 'Ethereum', 'Web3.js', 'React'],
    'Dr. Sonia Trabelsi',
    'available',
    'PFA',
    'Génie Logiciel'
  )
) AS v(title, description, technologies, supervisor_name, status, type, department)
WHERE NOT EXISTS (SELECT 1 FROM subjects LIMIT 1);

-- Soutenance sessions seed (only if table is empty)
INSERT INTO soutenance_sessions (student_name, subject_title, supervisor_name, date, time, room, jury_names, status)
SELECT * FROM (VALUES
  (
    'Fatima Zahra Meddeb',
    'Détection d''intrusions réseau ML',
    'Dr. Karim Mejri',
    '2024-06-15'::date,
    '10:00'::time,
    'Salle B12',
    ARRAY['Dr. Sonia Trabelsi', 'Dr. Raouf Bourguiba'],
    'scheduled'
  ),
  (
    'Salma Hamdi',
    'Infrastructure cloud multi-tenant',
    'Dr. Raouf Bourguiba',
    '2024-06-16'::date,
    '14:00'::time,
    'Amphi A',
    ARRAY['Dr. Karim Mejri', 'Dr. Amira Khlifi'],
    'scheduled'
  ),
  (
    'Mohamed Ben Ali',
    'Plateforme e-learning adaptive avec IA',
    'Dr. Sonia Trabelsi',
    '2024-06-18'::date,
    '09:00'::time,
    'Salle C5',
    ARRAY['Dr. Nadia Hamrouni', 'Dr. Karim Mejri'],
    'scheduled'
  ),
  (
    'Ines Boulila',
    'Chatbot universitaire',
    'Dr. Nadia Hamrouni',
    '2024-06-20'::date,
    '11:00'::time,
    'Salle B8',
    ARRAY['Dr. Sonia Trabelsi', 'Dr. Amira Khlifi'],
    'scheduled'
  ),
  (
    'Youssef Ghannouchi',
    'Application mobile agricole',
    'Dr. Amira Khlifi',
    '2024-06-22'::date,
    '15:00'::time,
    'Salle D3',
    ARRAY['Dr. Raouf Bourguiba', 'Dr. Nadia Hamrouni'],
    'scheduled'
  )
) AS v(student_name, subject_title, supervisor_name, date, time, room, jury_names, status)
WHERE NOT EXISTS (SELECT 1 FROM soutenance_sessions LIMIT 1);

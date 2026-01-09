import { DocumentType, EducationType, Language } from "./types";

export const MODEL_CONFIGS = {
  FAST_TEXT: 'gemini-3-flash-preview',
  COMPLEX_REASONING: 'gemini-3-pro-preview',
  IMAGE_GEN: 'gemini-2.5-flash-image',
  LIVE_AUDIO: 'gemini-2.5-flash-native-audio-preview-09-2025',
  TTS: 'gemini-2.5-flash-preview-tts'
};

export const LANGUAGES = [
  { code: Language.PORTUGUESE, label: 'Português', flag: '🇧🇷' },
  { code: Language.ENGLISH, label: 'English', flag: '🇺🇸' },
  { code: Language.SPANISH, label: 'Español', flag: '🇪🇸' },
  { code: Language.FRENCH, label: 'Français', flag: '🇫🇷' },
  { code: Language.GERMAN, label: 'Deutsch', flag: '🇩🇪' },
  { code: Language.CHINESE, label: '中文', flag: '🇨🇳' },
  { code: Language.JAPANESE, label: '日本語', flag: '🇯🇵' },
  { code: Language.HINDI, label: 'हिन्दी', flag: '🇮🇳' },
  { code: Language.ARABIC, label: 'العربية', flag: '🇸🇦' },
];

export const DOCUMENT_TEMPLATES: Record<DocumentType, { label: string, type: EducationType, hint: string }> = {
  // Academic
  [DocumentType.ESSAY]: { label: 'Ensaio Acadêmico', type: EducationType.ACADEMIC, hint: 'Tópico, nível escolar e foco específico.' },
  [DocumentType.LESSON_PLAN]: { label: 'Plano de Aula', type: EducationType.ACADEMIC, hint: 'Matéria, duração e objetivos de aprendizado.' },
  [DocumentType.MATH_WORKSHEET]: { label: 'Lista de Exercícios de Matemática', type: EducationType.ACADEMIC, hint: 'Conceito, dificuldade, número de problemas.' },
  [DocumentType.STUDY_GUIDE]: { label: 'Guia de Estudo', type: EducationType.ACADEMIC, hint: 'Material ou assunto para resumir.' },
  [DocumentType.SCIENCE_LAB_REPORT]: { label: 'Relatório de Laboratório', type: EducationType.ACADEMIC, hint: 'Nome do experimento, hipótese e dados observados.' },
  [DocumentType.RESEARCH_PROPOSAL]: { label: 'Proposta de Pesquisa', type: EducationType.ACADEMIC, hint: 'Pergunta de pesquisa, metodologia e importância.' },
  [DocumentType.QUIZ_GENERATION]: { label: 'Criador de Quiz/Prova', type: EducationType.ACADEMIC, hint: 'Assunto, número de questões, tipo de questão (múltipla escolha, dissertativa).' },
  [DocumentType.FLASHCARDS]: { label: 'Conteúdo para Flashcards', type: EducationType.ACADEMIC, hint: 'Tópico e termos chave para cobrir.' },

  // Professional
  [DocumentType.MEDICAL_PROTOCOL]: { label: 'Protocolo Médico/Profissional', type: EducationType.PROFESSIONAL, hint: 'Nome do procedimento, público-alvo (médicos/enfermeiros) e passos.' },
  [DocumentType.TECHNICAL_TUTORIAL]: { label: 'Tutorial Técnico', type: EducationType.PROFESSIONAL, hint: 'Habilidade ou software para ensinar, nível iniciante ao avançado.' },
  [DocumentType.RESUME_CV]: { label: 'Criador de Currículo (CV)', type: EducationType.PROFESSIONAL, hint: 'Experiência, habilidades e cargo desejado.' },
  [DocumentType.COVER_LETTER]: { label: 'Carta de Apresentação', type: EducationType.PROFESSIONAL, hint: 'Descrição da vaga, nome da empresa e seus pontos fortes.' },
  [DocumentType.PROJECT_PROPOSAL]: { label: 'Proposta de Projeto Comercial', type: EducationType.PROFESSIONAL, hint: 'Objetivo do projeto, orçamento, cronograma e entregáveis.' },
  [DocumentType.MEETING_AGENDA]: { label: 'Pauta de Reunião', type: EducationType.PROFESSIONAL, hint: 'Tópico da reunião, participantes e duração.' },
  [DocumentType.PRESENTATION_OUTLINE]: { label: 'Esboço de Apresentação', type: EducationType.PROFESSIONAL, hint: 'Tópico, número de slides e público.' },

  // Home Life
  [DocumentType.CHORE_AGREEMENT]: { label: 'Acordo de Tarefas Familiares', type: EducationType.HOME_LIFE, hint: 'Membros da família envolvidos e tarefas.' },
  [DocumentType.CONFLICT_RESOLUTION]: { label: 'Roteiro de Resolução de Conflitos', type: EducationType.HOME_LIFE, hint: 'Descreva a disputa ou problema.' },
  [DocumentType.MEAL_PLAN_BUDGET]: { label: 'Plano de Refeições e Orçamento', type: EducationType.HOME_LIFE, hint: 'Restrições alimentares, orçamento disponível.' },
  [DocumentType.BEDTIME_STORY]: { label: 'História Personalizada', type: EducationType.HOME_LIFE, hint: 'Nome da criança, interesses, lição moral.' },
  [DocumentType.TRAVEL_ITINERARY]: { label: 'Roteiro de Viagem', type: EducationType.HOME_LIFE, hint: 'Destino, datas, orçamento e interesses.' },
  [DocumentType.WORKOUT_PLAN]: { label: 'Plano de Treino e Fitness', type: EducationType.HOME_LIFE, hint: 'Objetivo fitness, equipamento disponível e tempo por sessão.' },
  [DocumentType.RECIPE_GENERATOR]: { label: 'Receita por Ingredientes', type: EducationType.HOME_LIFE, hint: 'Liste os ingredientes disponíveis e preferência alimentar.' },
  [DocumentType.EVENT_PLANNER]: { label: 'Checklist de Planejamento de Eventos', type: EducationType.HOME_LIFE, hint: 'Tipo de evento (aniversário, jantar), número de convidados, tema.' },
};
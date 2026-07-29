import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import connectDB from './config/db.js';
import corsConfig from './config/cors.js';

dotenv.config();

let aiClient = null;
function getAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return aiClient;
}

const app = express();
const isProd = process.env.NODE_ENV === 'production';

app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cors(corsConfig));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de requêtes, merci de réessayer plus tard.' },
});
app.use('/api', apiLimiter);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime().toFixed(2) });
});

const contactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: String,
  wedding_date: String,
  guests: Number,
  message: { type: String, required: true },
  created_at: { type: Date, default: Date.now },
});

const Contact = mongoose.model('ContactSubmission', contactSchema);

app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, phone, wedding_date, guests, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Champs requis manquants' });
    }
    if (typeof name !== 'string' || typeof email !== 'string' || typeof message !== 'string') {
      return res.status(400).json({ error: 'Format de données invalide' });
    }
    await Contact.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone?.trim() || undefined,
      wedding_date: wedding_date?.trim() || undefined,
      guests: Number.isFinite(Number(guests)) ? Number(guests) : undefined,
      message: message.trim(),
    });
    res.status(201).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: isProd ? 'Erreur interne du serveur' : err.message });
  }
});

const EVENT_THEMES = {
  'garden-party': { fr: 'Garden Party — réception en plein air, florale et lumineuse', en: 'Garden Party — open-air, floral and luminous reception' },
  'grand-bal': { fr: 'Grand Bal — château, chandeliers, élégance intemporelle', en: 'Grand Ball — castle, chandeliers, timeless elegance' },
  'boheme-sauvage': { fr: 'Bohème Sauvage — libre, organique, festival intimiste', en: 'Wild Bohemian — free, organic, intimate festival' },
  'minimal-chic': { fr: 'Minimal Chic — épuré, contemporain, lignes nettes', en: 'Minimal Chic — clean, contemporary, sharp lines' },
  'riviera-sunset': { fr: 'Riviera Sunset — côte, golden hour, fête estivale', en: 'Riviera Sunset — coast, golden hour, summer celebration' },
  'fete-champetre': { fr: 'Fête Champêtre — longues tables, nature, convivialité', en: 'Country Feast — long tables, nature, conviviality' },
  'luxe-intime': { fr: 'Luxe Intime — cercle restreint, velours, raffinement', en: 'Intimate Luxury — small circle, velvet, refinement' },
  'nuit-etoilee': { fr: 'Nuit Étoilée — soirée, scintillement, magie nocturne', en: 'Starry Night — evening, sparkle, nocturnal magic' },
};

function resolveEventTheme(id, isFR) {
  const theme = EVENT_THEMES[id];
  if (!theme) return isFR ? 'Garden Party' : 'Garden Party';
  return isFR ? theme.fr : theme.en;
}

export function buildThemeStudioPrompt({
  budget = 30000,
  guests = 120,
  eventTheme = 'garden-party',
  season = 'Été',
  lang = 'fr',
  customPrompt = '',
  venue = '',
  coupleNames = '',
  selectedThemeLabel = '',
  ambiance = '',
} = {}) {
  const isFR = lang !== 'en';
  const safeEventTheme = typeof eventTheme === 'string' && EVENT_THEMES[eventTheme] ? eventTheme : 'garden-party';
  const eventThemeDesc = resolveEventTheme(safeEventTheme, isFR);
  const themeLabel = selectedThemeLabel || eventThemeDesc.split(' — ')[0];
  const venueLine = venue ? (isFR ? `\n— Lieu souhaité : ${venue}` : `\n— Desired venue: ${venue}`) : '';
  const ambianceLine = ambiance ? (isFR ? `\n— Ambiance souhaitée : ${ambiance}` : `\n— Desired ambiance: ${ambiance}`) : '';
  const coupleLine = coupleNames ? (isFR ? `\n— Nom du couple : ${coupleNames}` : `\n— Couple names: ${coupleNames}`) : '';

  const jsonSchema = isFR
    ? `{"title":"titre de projet original","tagline":"slogan immersif","description":"description de 3 à 4 phrases","colors":[{"hex":"#XXXXXX","name":"nom évocateur","meaning":"signification de la couleur"}],"budgetBreakdown":[{"category":"poste budget","amount":0,"percentage":0,"details":"détails précis"}],"timeline":[{"period":"Mois 12 - 9","task":"phase","description":"description précise"}],"expertTip":"astuce professionnelle en une phrase","venue":"lieu concret","eventTheme":"${themeLabel}"}`
    : `{"title":"original project title","tagline":"immersive slogan","description":"3 to 4 sentence description","colors":[{"hex":"#XXXXXX","name":"evocative name","meaning":"color meaning"}],"budgetBreakdown":[{"category":"budget category","amount":0,"percentage":0,"details":"precise details"}],"timeline":[{"period":"Month 12 - 9","task":"phase","description":"precise description"}],"expertTip":"one-line professional tip","venue":"concrete venue","eventTheme":"${themeLabel}"}`;

  return isFR
    ? `Brief du couple :
— Budget : ${budget} € | Invités : ${guests} | Saison : ${season}${venueLine}${ambianceLine}${coupleLine}
— Univers événementiel : ${eventThemeDesc}
— Ce qu'ils souhaitent (PRIORITÉ ABSOLUE) : « ${customPrompt} »

À partir de CE brief précis, invente un concept de mariage 100% original. Reprends des mots, des images, des émotions du brief dans chaque section. L'univers « ${themeLabel} » guide l'esthétique globale mais le contenu doit être dicté par le brief.

Réponds UNIQUEMENT en JSON valide :
${jsonSchema}

Contraintes : exactement 5 couleurs, 5 postes budget (somme amounts=${budget}, percents=100), 5 phases de timeline. Le JSON doit être directement utilisable pour un dossier scénographique d'événement.`
    : `Couple's brief:
— Budget: ${budget}€ | Guests: ${guests} | Season: ${season}${venueLine}${ambianceLine}${coupleLine}
— Event universe: ${eventThemeDesc}
— What they want (TOP PRIORITY): « ${customPrompt} »

From THIS specific brief, invent a 100% original wedding concept. Reuse words, images, emotions from the brief in every section. The "${themeLabel}" universe guides the overall aesthetic but content must be driven by the brief.

Respond ONLY in valid JSON:
${jsonSchema}

Constraints: exactly 5 colors, 5 budget items (sum amounts=${budget}, percents=100), 5 timeline phases. The JSON must be directly usable for a scenographic event dossier.`;
}

function keywordToImage(keyword, size = '1400x900') {
  const q = encodeURIComponent(`${keyword}, wedding, event`);
  return `https://source.unsplash.com/${size}/?${q}`;
}

const getFallback = (eventThemeId, budget, guests, season, venue = '', prompt = '', isFR = true) => {
  const eventThemeLabel = resolveEventTheme(eventThemeId, isFR);
  const promptSnippet = prompt ? prompt.slice(0, 120) : '';
  const title = isFR
    ? `${eventThemeLabel.split(' — ')[0]} • ${season}`
    : `${eventThemeLabel.split(' — ')[0]} • ${season}`;
  const tagline = isFR
    ? 'Une expérience pensée comme un récit, de l’accueil au dernier souffle de la soirée.'
    : 'An experience designed like a story, from the welcome to the final glow of the evening.';
  const description = isFR
    ? `Inspiré par votre brief et l'univers « ${eventThemeLabel.split(' — ')[0]} », nous imaginons une célébration pour ${guests} invités en ${season.toLowerCase()}${venue ? ` à ${venue}` : ''}. Chaque détail — lumière, florale, table, musique — est pensé pour traduire vos mots en une expérience sensorielle unique, loin de tout template générique.`
    : `Inspired by your brief and the "${eventThemeLabel.split(' — ')[0]}" universe, we envision a celebration for ${guests} guests in ${season.toLowerCase()}${venue ? ` at ${venue}` : ''}. Every detail — light, florals, table, music — is designed to translate your words into a unique sensory experience, far from any generic template.`;
  const colors = [
    { hex: '#EADCC9', name: isFR ? 'Sable de Lin' : 'Linen Sand', meaning: isFR ? 'La chaleur organique du tissu brut.' : 'The organic warmth of raw fabric.' },
    { hex: '#607247', name: isFR ? 'Sauge Sauvage' : 'Wild Sage', meaning: isFR ? 'La profondeur de la végétation et de la liberté.' : 'The depth of greenery and freedom.' },
    { hex: '#C28F50', name: isFR ? 'Or d\'Automne' : 'Autumn Gold', meaning: isFR ? 'Un éclat naturel, chaleureux et intime.' : 'A warm, natural and intimate glow.' },
    { hex: '#F3EFEB', name: isFR ? 'Fleur de Coton' : 'Cotton Bloom', meaning: isFR ? 'La légèreté vaporeuse d’un voile dans le vent.' : 'The airy lightness of a veil in the wind.' },
    { hex: '#3D3830', name: isFR ? 'Cendre de Soir' : 'Evening Ash', meaning: isFR ? 'Le contraste élégant et raffiné.' : 'Elegant and refined contrast.' },
  ];
  const budgetBreakdown = [
    { category: isFR ? 'Lieu & Restauration d\'Exception' : 'Exceptional Venue & Catering', amount: Math.round(budget * 0.45), percentage: 45, details: isFR ? 'Le poste principal pour une expérience immersive.' : 'The main spend for an immersive experience.' },
    { category: isFR ? 'Design Floral & Scénographie' : 'Floral Design & Scenography', amount: Math.round(budget * 0.15), percentage: 15, details: isFR ? 'Fleurs de saison locales et atmosphères sur mesure.' : 'Local seasonal flowers and bespoke atmospheres.' },
    { category: isFR ? 'Coordination & Direction Artistique' : 'Coordination & Creative Direction', amount: Math.round(budget * 0.12), percentage: 12, details: isFR ? 'Accompagnement artistique complet du début à la fin.' : 'Full artistic support from start to finish.' },
    { category: isFR ? 'Photographie & Vidéo' : 'Photography & Video', amount: Math.round(budget * 0.10), percentage: 10, details: isFR ? 'Un regard sensible sur chaque émotion.' : 'A sensitive perspective on every emotion.' },
    { category: isFR ? 'Musique & Animation' : 'Music & Entertainment', amount: budget - Math.round(budget * 0.82), percentage: 18, details: isFR ? 'Une ambiance sonore à la hauteur du récit.' : 'A soundscape worthy of the narrative.' },
  ];
  const timeline = [
    { period: isFR ? 'Mois 12 - 9' : 'Month 12 - 9', task: isFR ? 'Vision & Lieu' : 'Vision & Venue', description: isFR ? `Atelier créatif autour de votre brief : « ${promptSnippet || 'votre vision'} ». Sélection du lieu${venue ? ` (${venue})` : ''}.` : `Creative workshop around your brief: "${promptSnippet || 'your vision'}". Venue selection${venue ? ` (${venue})` : ''}.` },
    { period: isFR ? 'Mois 8 - 6' : 'Month 8 - 6', task: isFR ? 'Prestataires & Sélection' : 'Vendors & Selection', description: isFR ? 'Dégustation gastronomique et validation des artisans alignés.' : 'Gastronomic tasting and validation of aligned artisans.' },
    { period: isFR ? 'Mois 5 - 3' : 'Month 5 - 3', task: isFR ? 'Scénographie & Save the Date' : 'Scenography & Save the Date', description: isFR ? 'Production des invitations et maquettes des installations.' : 'Production of invitations and installation mock-ups.' },
    { period: isFR ? 'Mois 2 - J-1' : 'Month 2 - 1 week', task: isFR ? 'Plan de Table & Répétition' : 'Table Plan & Rehearsal', description: isFR ? 'Régie technique, finalisation des détails et répétition du cortège.' : 'Technical operation, details finalization and procession rehearsal.' },
    { period: isFR ? 'Le Jour J' : 'The Big Day', task: isFR ? 'Célébration & Orchestration' : 'Celebration & Orchestration', description: isFR ? 'Présence discrète de l’équipe pour orchestrer chaque transition.' : 'Discreet team presence to orchestrate each transition.' },
  ];
  const expertTip = isFR
    ? 'Laissez des traces de matière et de naturel dans la composition : un tissu qui se drape différemment, une fleur qui se penche, un détail légèrement imparfait. C’est cela qui donne une âme à la scénographie.'
    : 'Leave traces of texture and nature in the composition: fabric that drapes differently, a flower that leans, a detail slightly imperfect. That is what gives scenography its soul.';

  const legacyColors = colors.map((color) => ({ name: color.name, hex: color.hex, usage: color.meaning }));
  const legacyBudget = budgetBreakdown.map((item) => ({ category: item.category, amount: item.amount, percent: item.percentage }));
  const legacyTimeline = timeline.map((item) => ({ phase: item.task, timing: item.period, details: item.description }));

  return {
    title,
    tagline,
    description,
    venue: venue || (isFR ? 'Lieu à définir selon votre concept' : 'Venue to be defined per your concept'),
    eventTheme: eventThemeLabel.split(' — ')[0],
    coverImage: keywordToImage(`${eventThemeId} wedding ${season}`),
    galleryImages: [
      keywordToImage(`${eventThemeId} ceremony`, '800x600'),
      keywordToImage(`${eventThemeId} reception table`, '800x600'),
      keywordToImage(`${eventThemeId} floral detail`, '800x600'),
    ],
    colors: legacyColors,
    budget: legacyBudget,
    retroplanning: legacyTimeline,
    budgetBreakdown,
    timeline,
    expertTip,
    magazine: {
      coverTitle: isFR
        ? `${eventThemeLabel.split(' — ')[0]} — une histoire à ${guests} voix`
        : `${eventThemeLabel.split(' — ')[0]} — a story in ${guests} voices`,
      editorialIntro: isFR
        ? `Votre brief nous a guidés : ${prompt ? `« ${prompt.slice(0, 200)}${prompt.length > 200 ? '…' : ''} ». ` : ''}L'univers ${eventThemeLabel.split(' — ')[0]} devient le fil rouge d'une narration visuelle pensée pour ${season.toLowerCase()}.`
        : `Your brief guided us: ${prompt ? `"${prompt.slice(0, 200)}${prompt.length > 200 ? '…' : ''}". ` : ''}The ${eventThemeLabel.split(' — ')[0]} universe becomes the thread of a visual narrative designed for ${season.toLowerCase()}.`,
      organizers: ['Jean Gandji — Directeur artistique & Fondateur', 'Camille — Wedding Designer', 'Sophie — Coordination & Expérience'],
      details: [
        venue ? (isFR ? `Lieu : ${venue}` : `Venue: ${venue}`) : (isFR ? 'Lieu : à sélectionner selon le concept' : 'Venue: to select per concept'),
        isFR ? `Univers : ${eventThemeLabel}` : `Universe: ${eventThemeLabel}`,
        prompt ? (isFR ? `Inspiré du brief : ${prompt.slice(0, 100)}${prompt.length > 100 ? '…' : ''}` : `Inspired by brief: ${prompt.slice(0, 100)}${prompt.length > 100 ? '…' : ''}`) : (isFR ? 'Brief créatif intégré à la direction artistique' : 'Creative brief integrated into art direction'),
        isFR ? `Saison : ${season} — ${guests} invités` : `Season: ${season} — ${guests} guests`,
        isFR ? 'Scénographie, florale et lumière orchestrées sur-mesure' : 'Bespoke scenography, florals and lighting',
      ],
      imageIdeas: isFR
        ? [`Cérémonie ${season.toLowerCase()} — ${eventThemeLabel.split(' — ')[0]}`, 'Détail de table signature', 'Portrait de couple au golden hour']
        : [`${season} ceremony — ${eventThemeLabel.split(' — ')[0]}`, 'Signature table detail', 'Couple portrait at golden hour'],
      whyChooseUs: isFR
        ? ['Une direction artistique qui part de VOS mots, pas d\'un catalogue.', 'Des équipes discrètes et ultra réactives le jour J.', 'Une narration visuelle unique à votre univers événementiel.']
        : ['Art direction that starts from YOUR words, not a catalog.', 'Discreet, ultra-responsive teams on the day.', 'A visual narrative unique to your event universe.'],
      signatureMoments: isFR
        ? ['Accueil sensoriel des invités', 'Moment de cérémonie émotionnel', 'Soirée under the stars']
        : ['Sensory guest welcome', 'Emotional ceremony moment', 'Evening under the stars'],
      imageCaption: isFR ? 'Direction artistique générée à partir de votre brief' : 'Art direction generated from your brief',
    },
    concept: title,
    isFallback: true,
  };
};

const normalizeStudioResult = (parsed, eventThemeId, safeBudget, safeGuests, safeSeason, safeVenue, promptText, isFR, fromFallback = false) => {
  const fallback = getFallback(eventThemeId, safeBudget, safeGuests, safeSeason, safeVenue, promptText, isFR);
  const source = parsed || {};

  const coverKeyword = source.coverImageKeyword || source.coverImage;
  const galleryKeywords = Array.isArray(source.galleryKeywords) ? source.galleryKeywords : [];

  const coverImage = typeof coverKeyword === 'string' && !coverKeyword.startsWith('http')
    ? keywordToImage(coverKeyword)
    : (source.coverImage || fallback.coverImage);

  const galleryImages = galleryKeywords.length >= 3
    ? galleryKeywords.slice(0, 3).map((k) => keywordToImage(k, '800x600'))
    : (Array.isArray(source.galleryImages) && source.galleryImages.length ? source.galleryImages : fallback.galleryImages);

  const eventThemeLabel = resolveEventTheme(eventThemeId, isFR).split(' — ')[0];
  const dossierColors = Array.isArray(source.colors) && source.colors.length >= 5
    ? source.colors.slice(0, 5).map((color) => ({
        hex: color.hex || '#EADCC9',
        name: color.name || (isFR ? 'Couleur' : 'Colour'),
        meaning: color.meaning || color.usage || (isFR ? 'Signification de la couleur' : 'Color meaning'),
      }))
    : fallback.budgetBreakdown ? fallback.budgetBreakdown.map(() => ({ hex: '#EADCC9', name: isFR ? 'Couleur' : 'Colour', meaning: isFR ? 'Signification de la couleur' : 'Color meaning' })) : fallback.colors;
  const dossierBudgetBreakdown = Array.isArray(source.budgetBreakdown) && source.budgetBreakdown.length >= 5
    ? source.budgetBreakdown.slice(0, 5).map((item) => ({
        category: item.category || (isFR ? 'Catégorie' : 'Category'),
        amount: Number(item.amount) || 0,
        percentage: Number(item.percentage) || 0,
        details: item.details || (isFR ? 'Détails à préciser' : 'Details to be specified'),
      }))
    : fallback.budgetBreakdown;
  const dossierTimeline = Array.isArray(source.timeline) && source.timeline.length >= 5
    ? source.timeline.slice(0, 5).map((item) => ({
        period: item.period || (isFR ? 'Période' : 'Period'),
        task: item.task || (isFR ? 'Phase' : 'Phase'),
        description: item.description || (isFR ? 'Description à préciser' : 'Description to be specified'),
      }))
    : fallback.timeline;
  const dossierTitle = source.title || source.concept || fallback.title;
  const dossierTagline = source.tagline || fallback.tagline;
  const dossierDescription = source.description || fallback.description;
  const dossierExpertTip = source.expertTip || fallback.expertTip;

  const legacyColors = (Array.isArray(source.colors) && source.colors.length >= 5 ? source.colors : fallback.colors).map((color) => ({
    name: color.name || (isFR ? 'Couleur' : 'Colour'),
    hex: color.hex || '#EADCC9',
    usage: color.meaning || color.usage || (isFR ? 'Signification de la couleur' : 'Color meaning'),
  }));
  const legacyBudget = dossierBudgetBreakdown.map((item) => ({ category: item.category, amount: item.amount, percent: item.percentage }));
  const legacyTimeline = dossierTimeline.map((item) => ({ phase: item.task, timing: item.period, details: item.description }));

  return {
    title: dossierTitle,
    tagline: dossierTagline,
    concept: dossierTitle,
    description: dossierDescription,
    venue: source.venue || safeVenue || fallback.venue,
    eventTheme: source.eventTheme || eventThemeLabel,
    coverImage,
    galleryImages,
    colors: legacyColors,
    budget: legacyBudget,
    retroplanning: legacyTimeline,
    budgetBreakdown: dossierBudgetBreakdown,
    timeline: dossierTimeline,
    expertTip: dossierExpertTip,
    magazine: {
      coverTitle: source.magazine?.coverTitle || fallback.magazine.coverTitle,
      editorialIntro: source.magazine?.editorialIntro || fallback.magazine.editorialIntro,
      organizers: Array.isArray(source.magazine?.organizers) && source.magazine.organizers.length ? source.magazine.organizers : fallback.magazine.organizers,
      details: Array.isArray(source.magazine?.details) && source.magazine.details.length ? source.magazine.details : fallback.magazine.details,
      imageIdeas: Array.isArray(source.magazine?.imageIdeas) && source.magazine.imageIdeas.length ? source.magazine.imageIdeas : fallback.magazine.imageIdeas,
      whyChooseUs: Array.isArray(source.magazine?.whyChooseUs) && source.magazine.whyChooseUs.length ? source.magazine.whyChooseUs : fallback.magazine.whyChooseUs,
      signatureMoments: Array.isArray(source.magazine?.signatureMoments) && source.magazine.signatureMoments.length ? source.magazine.signatureMoments : fallback.magazine.signatureMoments,
      imageCaption: source.magazine?.imageCaption || fallback.magazine.imageCaption,
    },
    isFallback: fromFallback,
  };
};

app.post('/api/theme-studio', async (req, res) => {
  const { budget, guests, eventTheme, style, season, lang, customPrompt, venue = '', ambiance = '' } = req.body;
  const isFR = lang !== 'en';
  const promptText = typeof customPrompt === 'string' ? customPrompt.trim() : '';
  const safeBudget = Number(budget);
  const safeGuests = Number(guests);
  const safeEventTheme = typeof eventTheme === 'string' && EVENT_THEMES[eventTheme]
    ? eventTheme
    : 'garden-party';
  const safeSeason = typeof season === 'string' ? season : (isFR ? 'Été' : 'Summer');
  const safeVenue = typeof venue === 'string' ? venue.trim() : '';
  const eventThemeDesc = resolveEventTheme(safeEventTheme, isFR);

  if (!promptText) {
    return res.status(400).json({
      error: isFR ? 'Le brief créatif est requis.' : 'The creative brief is required.',
    });
  }

  const venueLine = safeVenue ? (isFR ? `\n— Lieu souhaité : ${safeVenue}` : `\n— Desired venue: ${safeVenue}`) : '';

  try {
    const ai = getAIClient();
    if (!ai) return res.json(getFallback(safeEventTheme, safeBudget, safeGuests, safeSeason, safeVenue, promptText, isFR));

    const systemInstruction = isFR
      ? `Tu es le directeur artistique en chef de "Ever After Events", agence de mariage haut de gamme. Tu crées des concepts UNIQUES et PERSONNALISÉS — jamais génériques. Chaque mot du brief client doit se retrouver concrètement dans le concept, la description, les détails et les moments signature. Tu ne recycles jamais de textes templates.`
      : `You are the chief art director of "Ever After Events", a high-end wedding agency. You create UNIQUE, PERSONALIZED concepts — never generic. Every word from the client's brief must appear concretely in the concept, description, details and signature moments. You never recycle template text.`;

    const userPrompt = buildThemeStudioPrompt({
      budget: safeBudget,
      guests: safeGuests,
      eventTheme: safeEventTheme,
      season: safeSeason,
      lang,
      customPrompt: promptText,
      venue: safeVenue,
      selectedThemeLabel: eventThemeDesc.split(' — ')[0],
      ambiance,
    });

    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        temperature: 1.1,
        maxOutputTokens: 4096,
      },
    });

    const text = response.text;
    if (!text) return res.json(getFallback(safeEventTheme, safeBudget, safeGuests, safeSeason, safeVenue, promptText, isFR));
    const parsed = JSON.parse(text);
    return res.json(normalizeStudioResult(parsed, safeEventTheme, safeBudget, safeGuests, safeSeason, safeVenue, promptText, isFR, false));

  } catch (err) {
    console.error('[theme-studio] Gemini error, using fallback:', err.message);
    return res.json(getFallback(safeEventTheme, safeBudget, safeGuests, safeSeason, safeVenue, promptText, isFR));
  }
});

app.use((req, res) => {
  res.status(404).json({ error: 'Route introuvable' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: isProd ? 'Erreur interne du serveur' : err.message });
});

const PORT = Number(process.env.PORT) || 3001;
const isMainModule = process.argv[1] && process.argv[1].endsWith('server.js');
if (isMainModule) {
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`🩺 Health check: http://localhost:${PORT}/health`);
    });
  });
}

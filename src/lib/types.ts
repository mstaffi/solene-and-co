export type Collection = "royal" | "coquette" | "editorial" | "celebration" | "holiday" | "classics";

/** Art direction within the Holiday Collection. */
export type HolidayStyle = "noel" | "coquette" | "evergreen" | "winter" | "midnight";

export type MomentId =
  | "grand-entrance"
  | "romantic-reveal"
  | "floral-romance"
  | "playful-celebration"
  | "modern-elegance"
  | "cultural-celebration"
  | "black-tie"
  | "fairytale";

export type OpeningStyle =
  | "doors"
  | "envelope"
  | "rose"
  | "curtain"
  | "bloom"
  | "starlight"
  | "clouds"
  | "seal"
  | "chateau"
  | "ribbon"
  | "editorial"
  | "medallion"
  | "giftbox"
  | "bauble"
  | "frost"
  | "midnight";

/** Art-directed page layouts. Templates without a scene use the classic layout. */
export type SceneStyle = "chateau" | "coquette" | "editorial" | "celebration" | "holiday";

export type NameFont = "display" | "italiana" | "script";

export type ScheduleItem = {
  time: string;
  title: string;
  location?: string;
  detail?: string;
};

export type EventType =
  | "wedding"
  | "engagement"
  | "anniversary"
  | "birthday"
  | "shower"
  | "holiday"
  | "dinner"
  | "newyear"
  | "celebration";

export type InvitationFeatures = {
  countdown: boolean;
  calendar: boolean;
  schedule: boolean;
  map: boolean;
  gallery: boolean;
  /** Guests scratch a foil to reveal the date. */
  scratch: boolean;
};

/** One gathering in a multi-day celebration, with its own date and place. */
export type CelebrationEvent = {
  id: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  address: string;
  description: string;
};

export type RsvpSettings = {
  deadline: string;
  maxPartySize: number;
  askMeal: boolean;
  askDietary: boolean;
};

export type InvitationContent = {
  eventType: EventType;
  couple: { first: string; second: string };
  greeting: string;
  announcement: string;
  description: string;
  eventDate: string;
  eventTime: string;
  venue: {
    name: string;
    address: string;
    city: string;
    mapQuery: string;
  };
  schedule: ScheduleItem[];
  photos: string[];
  heroImage: string;
  nameFont: NameFont | null;
  accent: string | null;
  musicTrack: string | null;
  features: InvitationFeatures;
  scratchShape: "heart" | "circle";
  events: CelebrationEvent[];
  /** Canonical YouTube or Vimeo URL, or empty. */
  video: string;
  background: string | null;
  rsvp: RsvpSettings;
  rsvpEnabled: boolean;
  musicEnabled: boolean;
};

export type TemplateTheme = {
  paper: string;
  ink: string;
  muted: string;
  line: string;
  accent: string;
  panel: string;
  stage: string;
  stageInk: string;
};

export type MusicConfig = {
  title: string;
  bpm: number;
  wave: OscillatorType;
  chords: number[][];
  /** Adds a bright music-box line an octave above the arpeggio. */
  bell?: boolean;
};

export type TemplateConfig = {
  id: string;
  collection: Collection;
  name: string;
  description: string;
  badge?: "New" | "Premium";
  cover: string;
  opening: OpeningStyle;
  scene?: SceneStyle;
  holiday?: HolidayStyle;
  moments: MomentId[];
  /** Whether customers may swap the paper colour for one of the permitted backgrounds. */
  customBackground?: boolean;
  /** Original illustrations that belong to the design and stay fixed when content changes. */
  artwork?: { backdrop: string; story?: string };
  nameFont: NameFont;
  theme: TemplateTheme;
  music: MusicConfig;
  sample: InvitationContent;
};

export type Plan = "essential" | "signature" | "bespoke";

export type Invitation = {
  id: string;
  slug: string;
  ownerId: string;
  templateId: string;
  status: "draft" | "published";
  plan?: Plan;
  content: InvitationContent;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
};

export type MealPreference =
  | "standard"
  | "vegetarian"
  | "vegan"
  | "pescatarian"
  | "other";

export type Rsvp = {
  id: string;
  invitationId: string;
  guestName: string;
  attending: "yes" | "no" | "maybe";
  guestsCount: number;
  meal: MealPreference | null;
  dietary: string;
  message: string;
  createdAt: string;
};

export type Guest = {
  id: string;
  invitationId: string;
  name: string;
  email: string;
  partySize: number;
  inviteCode: string;
  createdAt: string;
};

/** The guest a private invitation link belongs to. */
export type GuestInvite = {
  code: string;
  name: string;
  partySize: number;
};

export type User = {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
};

export type PublicUser = Pick<User, "id" | "email" | "name">;

export type Order = {
  id: string;
  userId: string;
  invitationId: string;
  plan: Plan;
  amountCents: number;
  currency: string;
  status: "pending" | "paid" | "failed" | "expired";
  provider: "stripe" | "etsy" | "test";
  stripeSessionId?: string;
  etsyReceiptId?: string;
  createdAt: string;
  paidAt?: string;
};

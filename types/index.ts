export type UserRole = 'superuser' | 'admin' | 'engineer' | 'contractor' | 'viewer';

export type User = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  companyId: string;
  companyName: string;
  status: 'pending' | 'active' | 'rejected';
  createdAt: string;
};

export type Company = {
  id: string;
  name: string;
  type: 'client' | 'contractor';
  ceo: string;
  logoUrl?: string;
  address?: string;
  telephone?: string;
  email?: string;
  projectManagerName?: string;
  projectManagerPosition?: string;
  projectManagerMobile?: string;
  projectManagerZalo?: string;
  status: 'pending' | 'active';
  createdAt: string;
  createdBy?: string;
  createdByName?: string;
  modifiedAt?: string;
  modifiedBy?: string;
  modifiedByName?: string;
};

export type Project = {
  id: string;
  name: string;
  code: string;
  clientId: string;
  clientName: string;
  clientLogoUrl?: string;
  status: 'active' | 'archived';
  version: string;
  createdAt: string;
};

export type Building = {
  id: string;
  name: string;
  floors: Floor[];
};

export type Floor = {
  id: string;
  name: string;
  rooms: Room[];
};

export type Room = {
  id: string;
  name: string;
  type: string;
  area?: number;
  progress: number;
  trades: TradeProgress[];
};

export type MasterFormatDivision = {
  id: string;
  code: string;
  title: string;
  categories: MasterFormatCategory[];
};

export type MasterFormatCategory = {
  id: string;
  code: string;
  title: string;
  divisionId: string;
  divisionCode: string;
  trades: Trade[];
};

export type Trade = {
  id: string;
  code: string;
  title: string;
  categoryId: string;
  categoryCode: string;
  divisionId: string;
  divisionCode: string;
};

export type TradeCategory = MasterFormatDivision;

export type TradeProgress = {
  tradeId: string;
  tradeCode: string;
  tradeName: string;
  categoryId: string;
  categoryCode: string;
  categoryName: string;
  divisionId: string;
  divisionCode: string;
  divisionName: string;
  progress: number;
  isNA: boolean;
};

export type WeatherData = {
  temperature: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  cloudCoverage: number;
  visibility: number;
  description: string;
  mainCondition: string;
  icon: string;
  timestamp: string;
  sunrise?: string;
  sunset?: string;
};

export type WeatherDelay = {
  id: string;
  date: string;
  projectId: string;
  buildingId?: string;
  reason: 'rain' | 'storm' | 'wind' | 'temperature' | 'other';
  description: string;
  delayHours: number;
  weatherData: WeatherData;
  affectedActivities: string[];
  createdBy: string;
  createdByName: string;
  createdAt: string;
};

export type ConcreteTemperatureLog = {
  id: string;
  date: string;
  projectId: string;
  buildingId: string;
  buildingName: string;
  floorId?: string;
  floorName?: string;
  roomId?: string;
  roomName?: string;
  pourType: string;
  startTime: string;
  endTime?: string;
  temperatures: {
    time: string;
    ambientTemp: number;
    concreteTemp: number;
    weatherData: WeatherData;
  }[];
  notes?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
};

export type DailyReport = {
  id: string;
  projectId: string;
  date: string;
  buildingId: string;
  buildingName: string;
  floorId?: string;
  roomId?: string;
  weather: string;
  weatherData?: WeatherData;
  weatherDelays?: WeatherDelay[];
  concreteTemperatureLogs?: ConcreteTemperatureLog[];
  reportedBy: string;
  reportedByName: string;
  reportedByCompany: string;
  manpower: ManpowerEntry[];
  photos: string[];
  items: ReportItem[];
  amendments: Amendment[];
  createdAt: string;
  createdBy: string;
  modifiedAt?: string;
  modifiedBy?: string;
  syncStatus: 'synced' | 'pending' | 'failed';
};

export type ManpowerEntry = {
  companyId: string;
  companyName: string;
  count: number;
};

export type ReportItem = {
  id: string;
  description: string;
  progress: string;
  notes: string;
  photos: string[];
};

export type Amendment = {
  userId: string;
  userName: string;
  timestamp: string;
  changes: string;
};

export type DefectStatus = 'open' | 'in_progress' | 'closed';
export type DefectSeverity = 'low' | 'medium' | 'high';

export type DefectType = 'defect' | 'punchlist';

export type TradeAssignment = {
  companyId: string;
  companyName: string;
  tradeId: string;
  tradeName: string;
  isPrimary: boolean;
};

export type InspectionChecklistItem = {
  id: string;
  description: string;
  criteria: string;
  status: 'pass' | 'fail' | 'pending' | 'na';
  notes?: string;
  photos?: string[];
  inspectedBy?: string;
  inspectedByName?: string;
  inspectedAt?: string;
};

export type CompletionNotice = {
  id: string;
  noticeType: 'request_inspection' | 'substantial_completion' | 'final_completion';
  submittedBy: string;
  submittedByName: string;
  submittedByCompany: string;
  submittedAt: string;
  notes?: string;
  attachments?: string[];
};

export type SignOff = {
  id: string;
  role: 'pm' | 'client' | 'contractor';
  userId: string;
  userName: string;
  userCompany: string;
  status: 'approved' | 'rejected' | 'pending_changes';
  comments?: string;
  signedAt: string;
  attachments?: string[];
};

export type SubstantialCompletion = {
  status: 'not_started' | 'in_progress' | 'pending_approval' | 'completed';
  requestedAt?: string;
  requestedBy?: string;
  requestedByName?: string;
  completedAt?: string;
  certificateNumber?: string;
  notes?: string;
};

export type Defect = {
  id: string;
  projectId: string;
  type: DefectType;
  title: string;
  description: string;
  severity: DefectSeverity;
  status: DefectStatus;
  tradeId: string;
  tradeName: string;
  tradeAssignments: TradeAssignment[];
  buildingId: string;
  buildingName: string;
  floorId: string;
  floorName: string;
  roomId: string;
  roomName: string;
  assignedTo?: string;
  assignedToName?: string;
  assignedToCompany?: string;
  dueDate: string;
  photos: string[];
  responses: DefectResponse[];
  inspectionChecklist?: InspectionChecklistItem[];
  completionNotices: CompletionNotice[];
  signOffs: SignOff[];
  substantialCompletion?: SubstantialCompletion;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  modifiedAt?: string;
  modifiedBy?: string;
  modifiedByName?: string;
  syncStatus: 'synced' | 'pending' | 'failed';
};

export type DefectResponse = {
  id: string;
  userId: string;
  userName: string;
  userCompany: string;
  message: string;
  photos: string[];
  timestamp: string;
};

export type DesignIssue = Omit<Defect, 'tradeName'> & {
  discipline: string;
};

export type SafetyReport = {
  id: string;
  projectId: string;
  title: string;
  severity: 'minor' | 'major' | 'critical';
  status: 'open' | 'action_taken' | 'closed';
  buildingId: string;
  buildingName: string;
  floorId?: string;
  floorName?: string;
  roomId?: string;
  roomName?: string;
  assignedTo?: string;
  assignedToName?: string;
  dueDate: string;
  items: SafetyItem[];
  responses: DefectResponse[];
  createdBy: string;
  createdByName: string;
  createdAt: string;
  modifiedAt?: string;
  modifiedBy?: string;
  modifiedByName?: string;
  syncStatus: 'synced' | 'pending' | 'failed';
};

export type SafetyItem = {
  id: string;
  subject: string;
  description: string;
  actionTaken: string;
  photos: string[];
};

export type SyncQueueItem = {
  id: string;
  type: 'daily_report' | 'defect' | 'design_issue' | 'safety_report' | 'progress_update';
  action: 'create' | 'update' | 'delete';
  data: any;
  timestamp: string;
  retryCount: number;
};

export type QRCodeData = {
  id: string;
  projectId: string;
  projectName: string;
  buildingId: string;
  buildingName: string;
  floorId: string;
  floorName: string;
  roomId: string;
  roomName: string;
  roomType: string;
  createdAt: string;
};

export type TodoStatus = 'open' | 'completed';

export type TodoPriority = 'low' | 'medium' | 'high';

export type TodoAttachment = {
  id: string;
  uri: string;
  type: 'image' | 'file';
  name: string;
  uploadedAt: string;
  uploadedBy: string;
  uploadedByName: string;
};

export type TodoResponse = {
  id: string;
  userId: string;
  userName: string;
  userCompany: string;
  message: string;
  attachments: TodoAttachment[];
  status?: TodoStatus;
  timestamp: string;
};

export type Todo = {
  id: string;
  reference: string;
  projectId: string;
  title: string;
  notes: string;
  priority: TodoPriority;
  status: TodoStatus;
  assignedToId?: string;
  assignedToName?: string;
  assignedToCompany?: string;
  requiredCompletionDate?: string;
  attachments: TodoAttachment[];
  responses: TodoResponse[];
  completedAt?: string;
  completedById?: string;
  completedByName?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  modifiedAt?: string;
  modifiedBy?: string;
  modifiedByName?: string;
  syncStatus: 'synced' | 'pending' | 'failed';
};

export type AnnouncementPriority = 'normal' | 'important' | 'urgent';

export type AnnouncementRecipient = {
  type: 'all' | 'project' | 'user' | 'role' | 'company' | 'group';
  id?: string;
  name: string;
};

export type AnnouncementPollOption = {
  id: string;
  text: string;
  votes: string[];
};

export type AnnouncementFormField = {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'checkbox' | 'radio' | 'select';
  required: boolean;
  options?: string[];
};

export type AnnouncementFormResponse = {
  userId: string;
  userName: string;
  responses: Record<string, any>;
  submittedAt: string;
};

export type AnnouncementAttachment = {
  id: string;
  uri: string;
  type: 'image' | 'file';
  name: string;
  size?: number;
};

export type AnnouncementReadReceipt = {
  userId: string;
  userName: string;
  readAt: string;
};

export type Announcement = {
  id: string;
  projectIds: string[];
  subject: string;
  message: string;
  priority: AnnouncementPriority;
  recipients: AnnouncementRecipient[];
  attachments: AnnouncementAttachment[];
  poll?: {
    question: string;
    options: AnnouncementPollOption[];
    multipleChoice: boolean;
  };
  form?: {
    fields: AnnouncementFormField[];
    responses: AnnouncementFormResponse[];
  };
  responseSettings: {
    allowResponses: boolean;
    mandatoryResponse: boolean;
    responseDeadline?: string;
  };
  readReceipts: AnnouncementReadReceipt[];
  createdBy: string;
  createdByName: string;
  createdByCompany: string;
  createdAt: string;
  modifiedAt?: string;
  modifiedBy?: string;
  modifiedByName?: string;
  syncStatus: 'synced' | 'pending' | 'failed';
};

export type AnnouncementPermissions = {
  userId: string;
  canSendToAllProjects: boolean;
  allowedProjectIds: string[];
  canCreateAnnouncements: boolean;
};

export type AnnouncementSettings = {
  enabled: boolean;
  permissions: AnnouncementPermissions[];
};

export type GroupMember = {
  type: 'user' | 'project' | 'company';
  id: string;
  name: string;
};

export type CustomGroup = {
  id: string;
  name: string;
  description?: string;
  members: GroupMember[];
  createdBy: string;
  createdByName: string;
  createdAt: string;
  modifiedAt?: string;
  modifiedBy?: string;
  modifiedByName?: string;
};

export type PlanLayer = 'architectural' | 'structural' | 'mechanical' | 'electrical' | 'plumbing' | 'landscape' | 'fire_protection' | 'other';

export type PlanMarkupType = 'pin' | 'arrow' | 'rectangle' | 'circle' | 'freehand' | 'text' | 'measurement';

export type PlanMarkup = {
  id: string;
  type: PlanMarkupType;
  color: string;
  strokeWidth: number;
  points: { x: number; y: number }[];
  text?: string;
  fontSize?: number;
  linkedDefectId?: string;
  linkedIssueId?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  modifiedAt?: string;
};

export type Plan = {
  id: string;
  projectId: string;
  buildingId: string;
  buildingName: string;
  floorId?: string;
  floorName?: string;
  name: string;
  description?: string;
  layer: PlanLayer;
  version: string;
  fileUrl: string;
  fileType: 'pdf' | 'image';
  fileSize: number;
  thumbnailUrl?: string;
  isAsBuilt: boolean;
  supersedes?: string;
  markups: PlanMarkup[];
  uploadedBy: string;
  uploadedByName: string;
  uploadedAt: string;
  modifiedAt?: string;
  modifiedBy?: string;
  modifiedByName?: string;
  syncStatus: 'synced' | 'pending' | 'failed';
};

export type PlanComparison = {
  id: string;
  name: string;
  leftPlanId: string;
  rightPlanId: string;
  notes?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
};

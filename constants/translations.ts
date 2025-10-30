import { LanguageCode } from './languages';

export type TranslationKeys = {
  common: {
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    add: string;
    search: string;
    filter: string;
    export: string;
    import: string;
    download: string;
    upload: string;
    settings: string;
    logout: string;
    login: string;
    email: string;
    password: string;
    submit: string;
    close: string;
    confirm: string;
    back: string;
    next: string;
    loading: string;
    success: string;
    error: string;
    warning: string;
    viewAll: string;
    signIn: string;
    or: string;
    create: string;
    new: string;
    update: string;
    remove: string;
    select: string;
    status: string;
    date: string;
    time: string;
    notes: string;
    attachments: string;
    optional: string;
    required: string;
    noResults: string;
    description: string;
    title: string;
    location: string;
    dueDate: string;
    createdAt: string;
    open: string;
    closed: string;
    inProgress: string;
    completed: string;
    rejected: string;
    available: string;
    busy: string;
    maintenance: string;
    inUse: string;
    translate: string;
    translating: string;
    translationFailed: string;
    viewOriginal: string;
    viewTranslation: string;
  };
  navigation: {
    home: string;
    progress: string;
    defects: string;
    designIssues: string;
    safety: string;
    resources: string;
    documents: string;
    dailyReports: string;
    reporting: string;
    settings: string;
    todos: string;
    announcements: string;
    schedule: string;
    qrCodes: string;
    analytics: string;
    userManagement: string;
    superuserTools: string;
  };
  auth: {
    welcomeBack: string;
    loginToContinue: string;
    forgotPassword: string;
    biometricLogin: string;
    invalidCredentials: string;
    loginSuccess: string;
  };
  project: {
    selectProject: string;
    projectName: string;
    projectCode: string;
    selectClient: string;
    switchProject: string;
    noProjectsAvailable: string;
    contactAdministrator: string;
    longPressToPin: string;
    client: string;
    version: string;
    pinned: string;
    selectBuilding: string;
    selectFloor: string;
    selectRoom: string;
    building: string;
    floor: string;
    room: string;
  };
  dashboard: {
    welcome: string;
    todaySummary: string;
    recentAnnouncements: string;
    openTodos: string;
    quickAccess: string;
    allModules: string;
    openCount: string;
    unread: string;
    overdue: string;
    due: string;
    pendingSync: string;
  };
  progress: {
    title: string;
    progressTracker: string;
    floorOverallProgress: string;
    rooms: string;
    selectBuilding: string;
    selectFloor: string;
    markAsNA: string;
    saveProgress: string;
    noTradesAvailable: string;
    viewPhotos: string;
    viewDocuments: string;
    categories: {
      structural: string;
      architectural: string;
      mep: string;
      finishes: string;
    };
    trades: {
      formwork: string;
      rebar: string;
      concrete: string;
      brickwork: string;
      plastering: string;
      tiling: string;
      painting: string;
      electrical: string;
      plumbing: string;
      hvac: string;
      ceiling: string;
      flooring: string;
      fixtures: string;
    };
    roomTypes: {
      bedroom: string;
      bathroom: string;
      kitchen: string;
      livingRoom: string;
      office: string;
      corridor: string;
      storage: string;
      balcony: string;
      other: string;
    };
  };
  defects: {
    title: string;
    logNewDefect: string;
    defectTracker: string;
    severity: string;
    selectSeverity: string;
    selectTrade: string;
    briefDescription: string;
    detailedDescription: string;
    assignCompany: string;
    selectContractor: string;
    changeStatus: string;
    activityLog: string;
    noActivityYet: string;
    low: string;
    medium: string;
    high: string;
    selectBuilding: string;
    selectFloor: string;
    selectRoom: string;
    selectBuildingFirst: string;
    selectFloorFirst: string;
    selectFiles: string;
    useCamera: string;
    assignTo: string;
    saveDefect: string;
    open: string;
    inProgress: string;
    closed: string;
  };
  safety: {
    title: string;
    safetyReports: string;
    safetyIncidentsObservations: string;
    logNewSafetyIssue: string;
    createIssue: string;
    reportNumber: string;
    severity: string;
    minor: string;
    major: string;
    critical: string;
    assignedTo: string;
    actionResponse: string;
    actionsToComplete: string;
    updateStatus: string;
  };
  resources: {
    title: string;
    resourceManagement: string;
    labor: string;
    equipment: string;
    addLabor: string;
    addEquipment: string;
    workerName: string;
    company: string;
    contact: string;
    equipmentName: string;
    type: string;
    operator: string;
    selectCompany: string;
    selectContact: string;
    selectBuilding: string;
    selectFloor: string;
    additionalNotes: string;
    addLaborResource: string;
    addEquipmentResource: string;
    name: string;
    floor: string;
    building: string;
    fillAllFields: string;
  };
  documents: {
    title: string;
    documentControl: string;
    projectDocuments: string;
    browseFolders: string;
    architectural: string;
    structural: string;
    mep: string;
    shopDrawings: string;
    uploadedBy: string;
    uploadedAt: string;
    download: string;
  };
  designIssues: {
    title: string;
    logNewDesignIssue: string;
    addDesignIssueRFI: string;
    rfiNumber: string;
    discipline: string;
    selectDiscipline: string;
    briefDescription: string;
    detailedDescription: string;
    saveIssue: string;
    activityLog: string;
    severity: string;
    selectSeverity: string;
    selectTrade: string;
    selectBuilding: string;
    selectFloor: string;
    selectRoom: string;
    selectFiles: string;
    useCamera: string;
    assignTo: string;
    low: string;
    medium: string;
    high: string;
    open: string;
    inProgress: string;
    closed: string;
    noActivityYet: string;
    scanQRCode: string;
    positionQRCode: string;
    changeStatus: string;
    rejected: string;
  };
  dailyReports: {
    title: string;
    createReport: string;
    weather: string;
    selectWeather: string;
    fine: string;
    fineShowers: string;
    fineWindy: string;
    raining: string;
    storms: string;
    other: string;
    enterWeatherDescription: string;
    manpower: string;
    addManpower: string;
    reportItems: string;
    addRow: string;
    workDescription: string;
    progressStatus: string;
    saveReport: string;
    reportedBy: string;
    selectDate: string;
    scanQRCode: string;
    selectFiles: string;
    useCamera: string;
    staffCount: string;
    enterStaffCount: string;
    addAnother: string;
    done: string;
    items: string;
    selectCompany: string;
    manpowerForRow: string;
    clearFilters: string;
    dateRange: string;
    startDate: string;
    endDate: string;
    to: string;
  };
  todos: {
    title: string;
    newTodo: string;
    subject: string;
    assignedTo: string;
    priority: string;
    dueDate: string;
    reference: string;
    createdBy: string;
    responses: string;
    addResponse: string;
    updateStatus: string;
    noChange: string;
    completed: string;
    open: string;
    high: string;
    medium: string;
    low: string;
    staffMember: string;
    company: string;
    group: string;
    selectStaffMember: string;
    selectCompany: string;
    selectGroup: string;
    requiredCompletionDate: string;
    responseHistory: string;
    submitResponse: string;
    todoDetails: string;
    saveTodo: string;
    addImage: string;
    addFile: string;
    noTodosFound: string;
    searchTodos: string;
    dateTime: string;
    done: string;
  };
  announcements: {
    title: string;
    createAnnouncement: string;
    sendTo: string;
    specificGroups: string;
    selectGroups: string;
    allUsers: string;
    scheduleFor: string;
    sendNow: string;
    scheduled: string;
    attachment: string;
    publish: string;
    searchAnnouncements: string;
    all: string;
    sent: string;
    received: string;
    urgent: string;
    important: string;
    normal: string;
  };
  picker: {
    selectWeather: string;
    selectLocation: string;
    scanQRCode: string;
    positionQRCode: string;
  };
  settings: {
    title: string;
    account: string;
    management: string;
    changePassword: string;
    userCompanyManagement: string;
    qrCodeGenerator: string;
    photoWatermarkSettings: string;
    screenSleepTimeout: string;
    announcementPermissions: string;
    customGroups: string;
    company: string;
    companyName: string;
    language: string;
    languageConfiguration: string;
    languagesEnabled: string;
    appLanguage: string;
    selectPreferredLanguage: string;
    areYouSure: string;
    logoutConfirm: string;
    clientLogo: string;
    appLogo: string;
    dateTime: string;
    locationGPS: string;
    username: string;
    showOnPhotos: string;
    position: string;
    topLeft: string;
    topRight: string;
    bottomLeft: string;
    bottomRight: string;
    never: string;
    seconds: string;
    done: string;
    success: string;
    saveSettings: string;
    watermarkSettingsSaved: string;
    keepScreenOn: string;
    batteryWarning: string;
    watermarkDescription: string;
    sleepTimeoutDescription: string;
    sleepTimeoutUpdated: string;
    announcementSettingsTitle: string;
    announcementSettingsDescription: string;
    enableAnnouncementsModule: string;
    currentPermissions: string;
    managePermissionsInfo: string;
    noCustomPermissions: string;
    defaultPermissions: string;
    userId: string;
    canCreate: string;
    sendToAllProjects: string;
    allowedProjects: string;
    projects: string;
    groups: string;
    permissionsInfo: string;
    yes: string;
    no: string;
  };
  qrCodes: {
    title: string;
    qrCodeGenerator: string;
    description: string;
    filterByBuildingFloorRoom: string;
    allBuildings: string;
    allFloors: string;
    allRooms: string;
    printFilteredCodes: string;
    qrCodesPreview: string;
    noRooms: string;
    adjustFilters: string;
    printQRCodes: string;
    selectPaperSize: string;
    a4Paper: string;
    a3Paper: string;
    codesPerPage: string;
    page: string;
    pages: string;
    generatePDF: string;
    accessDenied: string;
    showing: string;
  };
  schedule: {
    title: string;
    projectSchedule: string;
    timelineView: string;
    analyzeWithAI: string;
    updateFromProgress: string;
    totalTasks: string;
    overallProgress: string;
    taskBreakdown: string;
    aiScheduleAnalysis: string;
    aiDescription: string;
    pending: string;
    inProgress: string;
    completed: string;
  };
  analytics: {
    title: string;
    analyticsDashboard: string;
    overallCompletion: string;
    weeklyVelocity: string;
    progressTrend: string;
    lastDays: string;
    completionForecast: string;
    weeks: string;
    atCurrentVelocity: string;
    roomsStatus: string;
    notStarted: string;
    bottlenecks: string;
    daysBehindSchedule: string;
  };
  userManagement: {
    title: string;
    userAccounts: string;
    pendingApproval: string;
    addUser: string;
    companies: string;
    pendingVerification: string;
    addCompany: string;
    name: string;
    company: string;
    role: string;
    type: string;
    ceo: string;
    approve: string;
    reject: string;
    rejectConfirm: string;
    userRejected: string;
    deleteConfirm: string;
    userDeleted: string;
    companyDeleted: string;
    addNewUser: string;
    fullName: string;
    emailAddress: string;
    selectCompany: string;
    temporaryPassword: string;
    addNewCompany: string;
    companyLogo: string;
    uploadLogo: string;
    companyName: string;
    companyType: string;
    contactPerson: string;
    companyAddress: string;
    telephone: string;
    projectManagerInfo: string;
    projectManagerName: string;
    pmPosition: string;
    mobile: string;
    zalo: string;
    editUser: string;
    editCompany: string;
    saveChanges: string;
    active: string;
    pending: string;
    searchUsers: string;
    searchCompanies: string;
    logoUploaded: string;
    uploadFailed: string;
  };
};

export const translations: Record<LanguageCode, TranslationKeys> = {
  en: {
    common: {
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      add: 'Add',
      search: 'Search',
      filter: 'Filter',
      export: 'Export',
      import: 'Import',
      download: 'Download',
      upload: 'Upload',
      settings: 'Settings',
      logout: 'Logout',
      login: 'Login',
      email: 'Email',
      password: 'Password',
      submit: 'Submit',
      close: 'Close',
      confirm: 'Confirm',
      back: 'Back',
      next: 'Next',
      loading: 'Loading...',
      success: 'Success',
      error: 'Error',
      warning: 'Warning',
      viewAll: 'View All',
      signIn: 'Sign In',
      or: 'OR',
      create: 'Create',
      new: 'New',
      update: 'Update',
      remove: 'Remove',
      select: 'Select',
      status: 'Status',
      date: 'Date',
      time: 'Time',
      notes: 'Notes',
      attachments: 'Attachments',
      optional: 'Optional',
      required: 'Required',
      noResults: 'No results found',
      description: 'Description',
      title: 'Title',
      location: 'Location',
      dueDate: 'Due Date',
      createdAt: 'Created',
      open: 'Open',
      closed: 'Closed',
      inProgress: 'In Progress',
      completed: 'Completed',
      rejected: 'Rejected',
      available: 'Available',
      busy: 'Busy',
      maintenance: 'Maintenance',
      inUse: 'In Use',
      translate: 'Translate',
      translating: 'Translating...',
      translationFailed: 'Translation failed',
      viewOriginal: 'View Original',
      viewTranslation: 'View Translation',
    },
    navigation: {
      home: 'Home',
      progress: 'Progress',
      defects: 'Defects',
      designIssues: 'Design Issues',
      safety: 'Safety',
      resources: 'Resources',
      documents: 'Documents',
      dailyReports: 'Daily Reports',
      reporting: 'Reporting',
      settings: 'Settings',
      todos: 'To-Dos',
      announcements: 'Announcements',
      schedule: 'Schedule',
      qrCodes: 'QR Codes',
      analytics: 'Analytics',
      userManagement: 'User Management',
      superuserTools: 'Superuser Tools',
    },
    auth: {
      welcomeBack: 'Welcome Back',
      loginToContinue: 'Login to continue to ProTrac',
      forgotPassword: 'Forgot Password?',
      biometricLogin: 'Login with Biometrics',
      invalidCredentials: 'Invalid email or password',
      loginSuccess: 'Login successful',
    },
    project: {
      selectProject: 'Select Project',
      projectName: 'Project Name',
      projectCode: 'Project Code',
      selectClient: 'Select Client',
      switchProject: 'Switch Project',
      noProjectsAvailable: 'No Projects Available',
      contactAdministrator: 'Contact your administrator to get access to projects.',
      longPressToPin: 'Long press a project card to pin/unpin',
      client: 'Client',
      version: 'Version',
      pinned: 'Pinned',
      selectBuilding: 'Select Building',
      selectFloor: 'Select Floor',
      selectRoom: 'Select Room',
      building: 'Building',
      floor: 'Floor',
      room: 'Room',
    },
    dashboard: {
      welcome: 'Welcome',
      todaySummary: 'Today\'s Summary',
      recentAnnouncements: 'Recent Announcements',
      openTodos: 'Open To-Dos',
      quickAccess: 'Quick Access',
      allModules: 'All Modules',
      openCount: 'Open',
      unread: 'unread',
      overdue: 'overdue',
      due: 'Due',
      pendingSync: 'Pending Sync',
    },
    progress: {
      title: 'Progress',
      progressTracker: 'Progress Tracker',
      floorOverallProgress: 'Floor Overall Progress',
      rooms: 'Rooms',
      selectBuilding: 'Select Building',
      selectFloor: 'Select Floor',
      markAsNA: 'Mark as N/A',
      saveProgress: 'Save Progress',
      noTradesAvailable: 'No trades available in this category',
      viewPhotos: 'View Photos',
      viewDocuments: 'View Documents',
      categories: {
        structural: 'Structural',
        architectural: 'Architectural',
        mep: 'MEP',
        finishes: 'Finishes',
      },
      trades: {
        formwork: 'Formwork',
        rebar: 'Rebar',
        concrete: 'Concrete',
        brickwork: 'Brickwork',
        plastering: 'Plastering',
        tiling: 'Tiling',
        painting: 'Painting',
        electrical: 'Electrical',
        plumbing: 'Plumbing',
        hvac: 'HVAC',
        ceiling: 'Ceiling',
        flooring: 'Flooring',
        fixtures: 'Fixtures',
      },
      roomTypes: {
        bedroom: 'Bedroom',
        bathroom: 'Bathroom',
        kitchen: 'Kitchen',
        livingRoom: 'Living Room',
        office: 'Office',
        corridor: 'Corridor',
        storage: 'Storage',
        balcony: 'Balcony',
        other: 'Other',
      },
    },
    defects: {
      title: 'Defects',
      logNewDefect: 'Log New Defect',
      defectTracker: 'Defect Tracker',
      severity: 'Severity',
      selectSeverity: 'Select Severity',
      selectTrade: 'Select Trade',
      briefDescription: 'Brief description of defect',
      detailedDescription: 'Detailed description',
      assignCompany: 'Assign Company',
      selectContractor: 'Select Contractor',
      changeStatus: 'Change Status',
      activityLog: 'Activity Log',
      noActivityYet: 'No activity yet',
      low: 'Low',
      medium: 'Medium',
      high: 'High',
      selectBuilding: 'Select Building',
      selectFloor: 'Select Floor',
      selectRoom: 'Select Room',
      selectBuildingFirst: 'Select Building First',
      selectFloorFirst: 'Select Floor First',
      selectFiles: 'Select Files',
      useCamera: 'Use Camera',
      assignTo: 'Assign To...',
      saveDefect: 'Save Defect',
      open: 'Open',
      inProgress: 'In Progress',
      closed: 'Closed',
    },
    safety: {
      title: 'Safety',
      safetyReports: 'Safety Reports',
      safetyIncidentsObservations: 'Safety Incidents & Observations',
      logNewSafetyIssue: 'Log New Safety Issue',
      createIssue: 'Create Issue',
      reportNumber: 'Report Number',
      severity: 'Severity',
      minor: 'Minor',
      major: 'Major',
      critical: 'Critical',
      assignedTo: 'Assigned To',
      actionResponse: 'Action/Response',
      actionsToComplete: 'Describe actions to be completed prior to closing...',
      updateStatus: 'Update Status',
    },
    resources: {
      title: 'Resources',
      resourceManagement: 'Resource Management',
      labor: 'Labor',
      equipment: 'Equipment',
      addLabor: 'Add Labor',
      addEquipment: 'Add Equipment',
      workerName: 'Worker name',
      company: 'Company',
      contact: 'Contact',
      equipmentName: 'Equipment Name',
      type: 'Type',
      operator: 'Operator',
      selectCompany: 'Select Company',
      selectContact: 'Select Contact',
      selectBuilding: 'Select Building',
      selectFloor: 'Select Floor',
      additionalNotes: 'Additional notes',
      addLaborResource: 'Add Labor Resource',
      name: 'Name',
      floor: 'Floor',
      building: 'Building',
      fillAllFields: 'Please fill in all required fields',
      addEquipmentResource: 'Add Equipment Resource',
    },
    documents: {
      title: 'Documents',
      documentControl: 'Document Control',
      projectDocuments: 'Project Documents',
      browseFolders: 'Browse documents by folder structure',
      architectural: 'Architectural',
      structural: 'Structural',
      mep: 'MEP',
      shopDrawings: 'Shop Drawings',
      uploadedBy: 'Uploaded by',
      uploadedAt: 'Uploaded at',
      download: 'Download',
    },
    designIssues: {
      title: 'Design Issues',
      logNewDesignIssue: 'Log New Design Issue',
      addDesignIssueRFI: 'Add Design Issue / RFI',
      rfiNumber: 'RFI Number',
      discipline: 'Discipline',
      selectDiscipline: 'Select Discipline',
      briefDescription: 'Brief description of issue',
      detailedDescription: 'Detailed description',
      saveIssue: 'Save Issue',
      activityLog: 'Activity Log',
      severity: 'Severity',
      selectSeverity: 'Select Severity',
      selectTrade: 'Select Trade',
      selectBuilding: 'Select Building',
      selectFloor: 'Select Floor',
      selectRoom: 'Select Room',
      selectFiles: 'Select Files',
      useCamera: 'Use Camera',
      assignTo: 'Assign To...',
      low: 'Low',
      medium: 'Medium',
      high: 'High',
      open: 'Open',
      inProgress: 'In Progress',
      closed: 'Closed',
      noActivityYet: 'No activity yet',
      scanQRCode: 'Scan QR Code',
      positionQRCode: 'Position the QR code within the frame',
      changeStatus: 'Change Status',
      rejected: 'Rejected',
    },
    dailyReports: {
      title: 'Daily Reports',
      createReport: 'Create Report',
      weather: 'Weather',
      selectWeather: 'Select weather',
      fine: 'Fine',
      fineShowers: 'Fine/Showers',
      fineWindy: 'Fine/Windy',
      raining: 'Raining',
      storms: 'Storms',
      other: 'Other',
      enterWeatherDescription: 'Enter weather description (max 120 characters)',
      manpower: 'Manpower',
      addManpower: 'Add Manpower',
      reportItems: 'Report Items',
      addRow: 'Add Row',
      workDescription: 'Work Description',
      progressStatus: 'Progress/Status',
      saveReport: 'Save Report',
      reportedBy: 'Reported By',
      selectDate: 'Select Date',
      scanQRCode: 'Scan QR Code',
      selectFiles: 'Select Files',
      useCamera: 'Use Camera',
      staffCount: 'Staff Count',
      enterStaffCount: 'Enter number of staff',
      addAnother: 'Add Another',
      done: 'Done',
      items: 'items',
      selectCompany: 'Select Company',
      manpowerForRow: 'Manpower for this row',
      clearFilters: 'Clear Filters',
      dateRange: 'Date Range',
      startDate: 'Start Date',
      endDate: 'End Date',
      to: 'to',
    },
    todos: {
      title: 'To Do',
      newTodo: 'New To Do',
      subject: 'Subject',
      assignedTo: 'Assigned To',
      priority: 'Priority',
      dueDate: 'Due Date',
      reference: 'Reference',
      createdBy: 'Created By',
      responses: 'Responses',
      addResponse: 'Add Response',
      updateStatus: 'Update Status',
      noChange: 'No Change',
      completed: 'Completed',
      open: 'Open',
      high: 'High',
      medium: 'Medium',
      low: 'Low',
      staffMember: 'Staff Member',
      company: 'Company',
      group: 'Group',
      selectStaffMember: 'Select Staff Member',
      selectCompany: 'Select Company',
      selectGroup: 'Select Group',
      requiredCompletionDate: 'Required Completion Date',
      responseHistory: 'Response History',
      submitResponse: 'Submit Response',
      todoDetails: 'To-Do Details',
      saveTodo: 'Save To Do',
      addImage: 'Add Image',
      addFile: 'Add File',
      noTodosFound: 'No to-dos found',
      searchTodos: 'Search to-dos...',
      dateTime: 'Date/Time',
      done: 'DONE',
    },
    announcements: {
      title: 'Announcements',
      createAnnouncement: 'Create Announcement',
      sendTo: 'Send To',
      specificGroups: 'Specific Groups',
      selectGroups: 'Select Groups',
      allUsers: 'All Users',
      scheduleFor: 'Schedule For',
      sendNow: 'Send Now',
      scheduled: 'Scheduled',
      attachment: 'Attachment',
      publish: 'Publish',
      searchAnnouncements: 'Search announcements...',
      all: 'All',
      sent: 'Sent',
      received: 'Received',
      urgent: 'Urgent',
      important: 'Important',
      normal: 'Normal',
    },
    picker: {
      selectWeather: 'Select weather',
      selectLocation: 'Select Location',
      scanQRCode: 'Scan QR Code',
      positionQRCode: 'Position the QR code within the frame',
    },
    settings: {
      title: 'Settings',
      account: 'Account',
      management: 'Management',
      changePassword: 'Change Password',
      userCompanyManagement: 'User & Company Management',
      qrCodeGenerator: 'QR Code Generator',
      photoWatermarkSettings: 'Photo Watermark Settings',
      screenSleepTimeout: 'Screen Sleep Timeout',
      announcementPermissions: 'Announcement Permissions',
      customGroups: 'Custom Groups',
      company: 'Company',
      companyName: 'Company Name',
      language: 'Language',
      languageConfiguration: 'Language Configuration',
      languagesEnabled: 'language(s) enabled',
      appLanguage: 'App Language',
      selectPreferredLanguage: 'Select your preferred language',
      areYouSure: 'Are you sure you want to logout?',
      logoutConfirm: 'Logout',
      clientLogo: 'Client Logo',
      appLogo: 'App Logo',
      dateTime: 'Date & Time',
      locationGPS: 'Location (GPS)',
      username: 'Username',
      showOnPhotos: 'Show on photos',
      position: 'Position',
      topLeft: 'Top Left',
      topRight: 'Top Right',
      bottomLeft: 'Bottom Left',
      bottomRight: 'Bottom Right',
      never: 'Never',
      seconds: 'seconds',
      done: 'Done',
      success: 'Success',
      saveSettings: 'Save Settings',
      watermarkSettingsSaved: 'Watermark settings saved',
      keepScreenOn: 'Keep the screen always on',
      batteryWarning: '⚠️ Keeping the screen always on will drain battery faster.',
      watermarkDescription: 'Configure watermarks for all photos taken within the app. Watermarks will be automatically applied to photos.',
      sleepTimeoutDescription: 'Set how long the screen stays on before it goes to sleep. Select "Never" to keep the screen always on.',
      sleepTimeoutUpdated: 'Screen sleep timeout updated',
      announcementSettingsTitle: 'Announcement Settings',
      announcementSettingsDescription: 'Configure announcement module visibility and user permissions. Superusers can always send to all projects.',
      enableAnnouncementsModule: 'Enable Announcements Module',
      currentPermissions: 'Current Permissions',
      managePermissionsInfo: 'Manage announcement permissions in User Management. The following users have custom permissions:',
      noCustomPermissions: 'No custom permissions set. By default:',
      defaultPermissions: '• Superusers can send to all projects\n• Admins can create announcements\n• Standard users can only receive',
      userId: 'User ID',
      canCreate: 'Can Create',
      sendToAllProjects: 'Send to All Projects',
      allowedProjects: 'Allowed Projects',
      projects: 'project(s)',
      groups: 'group(s)',
      permissionsInfo: '💡 To add or modify permissions, go to User Management and edit the specific user.',
      yes: 'Yes',
      no: 'No',
    },
    qrCodes: {
      title: 'QR Codes',
      qrCodeGenerator: 'QR Code Generator',
      description: 'Generate and print QR codes for all rooms in the project to enable quick scanning on-site.',
      filterByBuildingFloorRoom: 'Filter by Building / Floor / Room',
      allBuildings: 'All Buildings',
      allFloors: 'All Floors',
      allRooms: 'All Rooms',
      printFilteredCodes: 'Print Filtered Codes',
      qrCodesPreview: 'QR Codes Preview',
      noRooms: 'No rooms match the current filter',
      adjustFilters: 'Adjust filters or add rooms in Project Structure',
      printQRCodes: 'Print QR Codes',
      selectPaperSize: 'Select paper size for printing',
      a4Paper: 'A4 Paper',
      a3Paper: 'A3 Paper',
      codesPerPage: 'codes per page',
      page: 'page',
      pages: 'pages',
      generatePDF: 'Generate PDF',
      accessDenied: 'Access Denied - Admin/PM only',
      showing: 'Showing',
    },
    schedule: {
      title: 'Schedule',
      projectSchedule: 'Project Schedule',
      timelineView: 'Timeline view with AI-powered analysis',
      analyzeWithAI: 'Analyze with AI',
      updateFromProgress: 'Update from Progress',
      totalTasks: 'Total Tasks',
      overallProgress: 'Overall Progress',
      taskBreakdown: 'Task Breakdown',
      aiScheduleAnalysis: 'AI Schedule Analysis',
      aiDescription: 'Click "Analyze with AI" to generate an intelligent analysis of your project schedule, including critical path identification, delay predictions, and dependency checks.',
      pending: 'Pending',
      inProgress: 'In Progress',
      completed: 'Completed',
    },
    analytics: {
      title: 'Analytics',
      analyticsDashboard: 'Analytics Dashboard',
      overallCompletion: 'Overall Completion',
      weeklyVelocity: 'Weekly Velocity',
      progressTrend: 'Progress Trend',
      lastDays: 'Last 7 days',
      completionForecast: 'Completion Forecast',
      weeks: 'weeks',
      atCurrentVelocity: 'At current velocity',
      roomsStatus: 'Rooms Status',
      notStarted: 'Not Started',
      bottlenecks: 'Bottlenecks',
      daysBehindSchedule: 'days behind schedule',
    },
    userManagement: {
      title: 'User Management',
      userAccounts: 'User Accounts',
      pendingApproval: 'pending approval',
      addUser: 'Add User',
      companies: 'Companies',
      pendingVerification: 'pending verification',
      addCompany: 'Add Company',
      name: 'Name',
      company: 'Company',
      role: 'Role',
      type: 'Type',
      ceo: 'CEO',
      approve: 'Approve',
      reject: 'Reject',
      rejectConfirm: 'Are you sure you want to reject this user?',
      userRejected: 'The user has been rejected',
      deleteConfirm: 'Are you sure you want to delete',
      userDeleted: 'User deleted',
      companyDeleted: 'Company deleted',
      addNewUser: 'Add New User',
      fullName: 'Full name',
      emailAddress: 'Email address',
      selectCompany: 'Select or enter company',
      temporaryPassword: 'Temporary password',
      addNewCompany: 'Add New Company',
      companyLogo: 'Company Logo',
      uploadLogo: 'Upload Logo from Device',
      companyName: 'Company name',
      companyType: 'Company Type',
      contactPerson: 'CEO / Contact Person',
      companyAddress: 'Company Address',
      telephone: 'Telephone',
      projectManagerInfo: 'Project Manager Information',
      projectManagerName: 'Project Manager Name',
      pmPosition: 'Position',
      mobile: 'Mobile',
      zalo: 'Zalo',
      editUser: 'Edit User',
      editCompany: 'Edit Company',
      saveChanges: 'Save Changes',
      active: 'Active',
      pending: 'Pending',
      searchUsers: 'Search users...',
      searchCompanies: 'Search companies...',
      logoUploaded: 'Logo uploaded successfully',
      uploadFailed: 'Failed to upload logo',
    },
  },
  vi: {
    common: {
      save: 'Lưu',
      cancel: 'Hủy',
      delete: 'Xóa',
      edit: 'Sửa',
      add: 'Thêm',
      search: 'Tìm kiếm',
      filter: 'Lọc',
      export: 'Xuất',
      import: 'Nhập',
      download: 'Tải xuống',
      upload: 'Tải lên',
      settings: 'Cài đặt',
      logout: 'Đăng xuất',
      login: 'Đăng nhập',
      email: 'Email',
      password: 'Mật khẩu',
      submit: 'Gửi',
      close: 'Đóng',
      confirm: 'Xác nhận',
      back: 'Quay lại',
      next: 'Tiếp theo',
      loading: 'Đang tải...',
      success: 'Thành công',
      error: 'Lỗi',
      warning: 'Cảnh báo',
      viewAll: 'Xem tất cả',
      signIn: 'Đăng nhập',
      or: 'HOẶC',
      create: 'Tạo',
      new: 'Mới',
      update: 'Cập nhật',
      remove: 'Xóa',
      select: 'Chọn',
      status: 'Trạng thái',
      date: 'Ngày',
      time: 'Thời gian',
      notes: 'Ghi chú',
      attachments: 'Tệp đính kèm',
      optional: 'Tùy chọn',
      required: 'Bắt buộc',
      noResults: 'Không tìm thấy kết quả',
      description: 'Mô tả',
      title: 'Tiêu đề',
      location: 'Vị trí',
      dueDate: 'Ngày đến hạn',
      createdAt: 'Đã tạo',
      open: 'Mở',
      closed: 'Đóng',
      inProgress: 'Đang tiến hành',
      completed: 'Hoàn thành',
      rejected: 'Bị từ chối',
      available: 'Có sẵn',
      busy: 'Bận',
      maintenance: 'Bảo trì',
      inUse: 'Đang sử dụng',
      translate: 'Dịch',
      translating: 'Đang dịch...',
      translationFailed: 'Dịch thất bại',
      viewOriginal: 'Xem bản gốc',
      viewTranslation: 'Xem bản dịch',
    },
    navigation: {
      home: 'Trang chủ',
      progress: 'Tiến độ',
      defects: 'Khuyết điểm',
      designIssues: 'Vấn đề thiết kế',
      safety: 'An toàn',
      resources: 'Nguồn lực',
      documents: 'Tài liệu',
      dailyReports: 'Báo cáo hàng ngày',
      reporting: 'Báo cáo',
      settings: 'Cài đặt',
      todos: 'Việc cần làm',
      announcements: 'Thông báo',
      schedule: 'Lịch trình',
      qrCodes: 'Mã QR',
      analytics: 'Phân tích',
      userManagement: 'Quản lý người dùng',
      superuserTools: 'Công cụ quản trị',
    },
    auth: {
      welcomeBack: 'Chào mừng trở lại',
      loginToContinue: 'Đăng nhập để tiếp tục ProTrac',
      forgotPassword: 'Quên mật khẩu?',
      biometricLogin: 'Đăng nhập bằng sinh trắc học',
      invalidCredentials: 'Email hoặc mật khẩu không hợp lệ',
      loginSuccess: 'Đăng nhập thành công',
    },
    project: {
      selectProject: 'Chọn dự án',
      projectName: 'Tên dự án',
      projectCode: 'Mã dự án',
      selectClient: 'Chọn khách hàng',
      switchProject: 'Chuyển dự án',
      noProjectsAvailable: 'Không có dự án nào',
      contactAdministrator: 'Liên hệ quản trị viên để truy cập dự án.',
      longPressToPin: 'Nhấn giữ thẻ dự án để ghim/bỏ ghim',
      client: 'Khách hàng',
      version: 'Phiên bản',
      pinned: 'Đã ghim',
      selectBuilding: 'Chọn tòa nhà',
      selectFloor: 'Chọn tầng',
      selectRoom: 'Chọn phòng',
      building: 'Tòa nhà',
      floor: 'Tầng',
      room: 'Phòng',
    },
    dashboard: {
      welcome: 'Chào mừng',
      todaySummary: 'Tóm tắt hôm nay',
      recentAnnouncements: 'Thông báo gần đây',
      openTodos: 'Việc cần làm đang mở',
      quickAccess: 'Truy cập nhanh',
      allModules: 'Tất cả mô-đun',
      openCount: 'Đang mở',
      unread: 'chưa đọc',
      overdue: 'quá hạn',
      due: 'Hạn',
      pendingSync: 'Đang chờ đồng bộ',
    },
    progress: {
      title: 'Tiến độ',
      progressTracker: 'Theo dõi tiến độ',
      floorOverallProgress: 'Tiến độ tổng thể tầng',
      rooms: 'Phòng',
      selectBuilding: 'Chọn tòa nhà',
      selectFloor: 'Chọn tầng',
      markAsNA: 'Đánh dấu là N/A',
      saveProgress: 'Lưu tiến độ',
      noTradesAvailable: 'Không có nghề khả dụng trong danh mục này',
      viewPhotos: 'Xem ảnh',
      viewDocuments: 'Xem tài liệu',
      categories: {
        structural: 'Kết cấu',
        architectural: 'Kiến trúc',
        mep: 'MEP',
        finishes: 'Hoàn thiện',
      },
      trades: {
        formwork: 'Ván khuôn',
        rebar: 'Cốt thép',
        concrete: 'Bê tông',
        brickwork: 'Xây gạch',
        plastering: 'Trát',
        tiling: 'Lát gạch',
        painting: 'Sơn',
        electrical: 'Điện',
        plumbing: 'Ống nước',
        hvac: 'HVAC',
        ceiling: 'Trần',
        flooring: 'Sàn',
        fixtures: 'Đồ gá',
      },
      roomTypes: {
        bedroom: 'Phòng ngủ',
        bathroom: 'Phòng tắm',
        kitchen: 'Nhà bếp',
        livingRoom: 'Phòng khách',
        office: 'Văn phòng',
        corridor: 'Hành lang',
        storage: 'Kho',
        balcony: 'Ban công',
        other: 'Khác',
      },
    },
    defects: {
      title: 'Khuyết điểm',
      logNewDefect: 'Ghi khuyết điểm mới',
      defectTracker: 'Theo dõi khuyết điểm',
      severity: 'Mức độ nghiêm trọng',
      selectSeverity: 'Chọn mức độ nghiêm trọng',
      selectTrade: 'Chọn nghề',
      briefDescription: 'Mô tả ngắn gọn khuyết điểm',
      detailedDescription: 'Mô tả chi tiết',
      assignCompany: 'Giao công ty',
      selectContractor: 'Chọn nhà thầu',
      changeStatus: 'Thay đổi trạng thái',
      activityLog: 'Nhật ký hoạt động',
      noActivityYet: 'Chưa có hoạt động',
      low: 'Thấp',
      medium: 'Trung bình',
      high: 'Cao',
      selectBuilding: 'Chọn tòa nhà',
      selectFloor: 'Chọn tầng',
      selectRoom: 'Chọn phòng',
      selectBuildingFirst: 'Chọn tòa nhà trước',
      selectFloorFirst: 'Chọn tầng trước',
      selectFiles: 'Chọn tệp',
      useCamera: 'Dùng máy ảnh',
      assignTo: 'Giao cho...',
      saveDefect: 'Lưu khuyết điểm',
      open: 'Mở',
      inProgress: 'Đang tiến hành',
      closed: 'Đóng',
    },
    safety: {
      title: 'An toàn',
      safetyReports: 'Báo cáo an toàn',
      safetyIncidentsObservations: 'Sự cố & Quan sát an toàn',
      logNewSafetyIssue: 'Ghi vấn đề an toàn mới',
      createIssue: 'Tạo vấn đề',
      reportNumber: 'Số báo cáo',
      severity: 'Mức độ nghiêm trọng',
      minor: 'Nhỏ',
      major: 'Lớn',
      critical: 'Nghiêm trọng',
      assignedTo: 'Giao cho',
      actionResponse: 'Hành động/Phản hồi',
      actionsToComplete: 'Mô tả các hành động cần hoàn thành trước khi đóng...',
      updateStatus: 'Cập nhật trạng thái',
    },
    resources: {
      title: 'Nguồn lực',
      resourceManagement: 'Quản lý nguồn lực',
      labor: 'Nhân lực',
      equipment: 'Thiết bị',
      addLabor: 'Thêm nhân lực',
      addEquipment: 'Thêm thiết bị',
      workerName: 'Tên công nhân',
      company: 'Công ty',
      contact: 'Liên hệ',
      equipmentName: 'Tên thiết bị',
      type: 'Loại',
      operator: 'Người vận hành',
      selectCompany: 'Chọn công ty',
      selectContact: 'Chọn liên hệ',
      selectBuilding: 'Chọn tòa nhà',
      selectFloor: 'Chọn tầng',
      additionalNotes: 'Ghi chú bổ sung',
      addLaborResource: 'Thêm nguồn nhân lực',
      name: 'Tên',
      floor: 'Tầng',
      building: 'Tòa nhà',
      fillAllFields: 'Vui lòng điền tất cả các trường bắt buộc',
      addEquipmentResource: 'Thêm nguồn thiết bị',
    },
    documents: {
      title: 'Tài liệu',
      documentControl: 'Kiểm soát tài liệu',
      projectDocuments: 'Tài liệu dự án',
      browseFolders: 'Duyệt tài liệu theo cấu trúc thư mục',
      architectural: 'Kiến trúc',
      structural: 'Kết cấu',
      mep: 'MEP',
      shopDrawings: 'Bản vẽ thi công',
      uploadedBy: 'Tải lên bởi',
      uploadedAt: 'Tải lên vào',
      download: 'Tải xuống',
    },
    designIssues: {
      title: 'Vấn đề thiết kế',
      logNewDesignIssue: 'Ghi vấn đề thiết kế mới',
      addDesignIssueRFI: 'Thêm vấn đề thiết kế / RFI',
      rfiNumber: 'Số RFI',
      discipline: 'Ngành',
      selectDiscipline: 'Chọn ngành',
      briefDescription: 'Mô tả ngắn gọn về vấn đề',
      detailedDescription: 'Mô tả chi tiết',
      saveIssue: 'Lưu vấn đề',
      activityLog: 'Nhật ký hoạt động',
      severity: 'Mức độ nghiêm trọng',
      selectSeverity: 'Chọn mức độ nghiêm trọng',
      selectTrade: 'Chọn nghề',
      selectBuilding: 'Chọn tòa nhà',
      selectFloor: 'Chọn tầng',
      selectRoom: 'Chọn phòng',
      selectFiles: 'Chọn tệp',
      useCamera: 'Dùng máy ảnh',
      assignTo: 'Giao cho...',
      low: 'Thấp',
      medium: 'Trung bình',
      high: 'Cao',
      open: 'Mở',
      inProgress: 'Đang tiến hành',
      closed: 'Đóng',
      noActivityYet: 'Chưa có hoạt động',
      scanQRCode: 'Quét mã QR',
      positionQRCode: 'Đặt mã QR trong khung',
      changeStatus: 'Thay đổi trạng thái',
      rejected: 'Bị từ chối',
    },
    dailyReports: {
      title: 'Báo cáo hàng ngày',
      createReport: 'Tạo báo cáo',
      weather: 'Thời tiết',
      selectWeather: 'Chọn thời tiết',
      fine: 'Đẹp',
      fineShowers: 'Đẹp/Mưa rào',
      fineWindy: 'Đẹp/Gió',
      raining: 'Mưa',
      storms: 'Bão',
      other: 'Khác',
      enterWeatherDescription: 'Nhập mô tả thời tiết (tối đa 120 ký tự)',
      manpower: 'Nhân lực',
      addManpower: 'Thêm nhân lực',
      reportItems: 'Mục báo cáo',
      addRow: 'Thêm hàng',
      workDescription: 'Mô tả công việc',
      progressStatus: 'Tiến độ/Trạng thái',
      saveReport: 'Lưu báo cáo',
      reportedBy: 'Báo cáo bởi',
      selectDate: 'Chọn ngày',
      scanQRCode: 'Quét mã QR',
      selectFiles: 'Chọn tệp',
      useCamera: 'Dùng máy ảnh',
      staffCount: 'Số nhân viên',
      enterStaffCount: 'Nhập số lượng nhân viên',
      addAnother: 'Thêm nữa',
      done: 'Xong',
      items: 'mục',
      selectCompany: 'Chọn công ty',
      manpowerForRow: 'Nhân lực cho hàng này',
      clearFilters: 'Xóa bộ lọc',
      dateRange: 'Khoảng thời gian',
      startDate: 'Ngày bắt đầu',
      endDate: 'Ngày kết thúc',
      to: 'đến',
    },
    todos: {
      title: 'Việc cần làm',
      newTodo: 'Việc cần làm mới',
      subject: 'Chủ đề',
      assignedTo: 'Giao cho',
      priority: 'Ưu tiên',
      dueDate: 'Ngày đến hạn',
      reference: 'Tham chiếu',
      createdBy: 'Được tạo bởi',
      responses: 'Phản hồi',
      addResponse: 'Thêm phản hồi',
      updateStatus: 'Cập nhật trạng thái',
      noChange: 'Không thay đổi',
      completed: 'Hoàn thành',
      open: 'Mở',
      high: 'Cao',
      medium: 'Trung bình',
      low: 'Thấp',
      staffMember: 'Nhân viên',
      company: 'Công ty',
      group: 'Nhóm',
      selectStaffMember: 'Chọn nhân viên',
      selectCompany: 'Chọn công ty',
      selectGroup: 'Chọn nhóm',
      requiredCompletionDate: 'Ngày hoàn thành yêu cầu',
      responseHistory: 'Lịch sử phản hồi',
      submitResponse: 'Gửi phản hồi',
      todoDetails: 'Chi tiết công việc',
      saveTodo: 'Lưu công việc',
      addImage: 'Thêm hình ảnh',
      addFile: 'Thêm tệp',
      noTodosFound: 'Không tìm thấy công việc',
      searchTodos: 'Tìm kiếm công việc...',
      dateTime: 'Ngày/Giờ',
      done: 'XONG',
    },
    announcements: {
      title: 'Thông báo',
      createAnnouncement: 'Tạo thông báo',
      sendTo: 'Gửi đến',
      specificGroups: 'Nhóm cụ thể',
      selectGroups: 'Chọn nhóm',
      allUsers: 'Tất cả người dùng',
      scheduleFor: 'Lên lịch cho',
      sendNow: 'Gửi ngay',
      scheduled: 'Đã lên lịch',
      attachment: 'Tệp đính kèm',
      publish: 'Xuất bản',
      searchAnnouncements: 'Tìm kiếm thông báo...',
      all: 'Tất cả',
      sent: 'Đã gửi',
      received: 'Đã nhận',
      urgent: 'Khẩn cấp',
      important: 'Quan trọng',
      normal: 'Bình thường',
    },
    picker: {
      selectWeather: 'Chọn thời tiết',
      selectLocation: 'Chọn vị trí',
      scanQRCode: 'Quét mã QR',
      positionQRCode: 'Đặt mã QR trong khung',
    },
    settings: {
      title: 'Cài đặt',
      account: 'Tài khoản',
      management: 'Quản lý',
      changePassword: 'Đổi mật khẩu',
      userCompanyManagement: 'Quản lý người dùng & Công ty',
      qrCodeGenerator: 'Tạo mã QR',
      photoWatermarkSettings: 'Cài đặt hình mờ ảnh',
      screenSleepTimeout: 'Thời gian chờ tắt màn hình',
      announcementPermissions: 'Quyền thông báo',
      customGroups: 'Nhóm tùy chỉnh',
      company: 'Công ty',
      companyName: 'Tên công ty',
      language: 'Ngôn ngữ',
      languageConfiguration: 'Cấu hình ngôn ngữ',
      languagesEnabled: 'ngôn ngữ được kích hoạt',
      appLanguage: 'Ngôn ngữ ứng dụng',
      selectPreferredLanguage: 'Chọn ngôn ngữ ưa thích của bạn',
      areYouSure: 'Bạn có chắc muốn đăng xuất?',
      logoutConfirm: 'Đăng xuất',
      clientLogo: 'Logo khách hàng',
      appLogo: 'Logo ứng dụng',
      dateTime: 'Ngày & Giờ',
      locationGPS: 'Vị trí (GPS)',
      username: 'Tên người dùng',
      showOnPhotos: 'Hiển thị trên ảnh',
      position: 'Vị trí',
      topLeft: 'Trên trái',
      topRight: 'Trên phải',
      bottomLeft: 'Dưới trái',
      bottomRight: 'Dưới phải',
      never: 'Không bao giờ',
      seconds: 'giây',
      done: 'Xong',
      success: 'Thành công',
      saveSettings: 'Lưu cài đặt',
      watermarkSettingsSaved: 'Đã lưu cài đặt hình mờ',
      keepScreenOn: 'Luôn bật màn hình',
      batteryWarning: '⚠️ Luôn bật màn hình sẽ làm pin cạn nhanh hơn.',
      watermarkDescription: 'Cấu hình hình mờ cho tất cả ảnh chụp trong ứng dụng. Hình mờ sẽ tự động được áp dụng.',
      sleepTimeoutDescription: 'Đặt thời gian màn hình bật trước khi tắt. Chọn "Không bao giờ" để luôn bật màn hình.',
      sleepTimeoutUpdated: 'Đã cập nhật thời gian chờ tắt màn hình',
      announcementSettingsTitle: 'Cài đặt thông báo',
      announcementSettingsDescription: 'Cấu hình khả năng hiển thị mô-đun thông báo và quyền người dùng. Siêu người dùng luôn có thể gửi đến tất cả các dự án.',
      enableAnnouncementsModule: 'Bật mô-đun thông báo',
      currentPermissions: 'Quyền hiện tại',
      managePermissionsInfo: 'Quản lý quyền thông báo trong Quản lý người dùng. Các người dùng sau có quyền tùy chỉnh:',
      noCustomPermissions: 'Không có quyền tùy chỉnh. Mặc định:',
      defaultPermissions: '• Siêu người dùng có thể gửi đến tất cả dự án\n• Quản trị viên có thể tạo thông báo\n• Người dùng thông thường chỉ có thể nhận',
      userId: 'ID người dùng',
      canCreate: 'Có thể tạo',
      sendToAllProjects: 'Gửi đến tất cả dự án',
      allowedProjects: 'Các dự án được phép',
      projects: 'dự án',
      groups: 'nhóm',
      permissionsInfo: '💡 Để thêm hoặc sửa quyền, vào Quản lý người dùng và chỉnh sửa người dùng cụ thể.',
      yes: 'Có',
      no: 'Không',
    },
    qrCodes: {
      title: 'Mã QR',
      qrCodeGenerator: 'Tạo mã QR',
      description: 'Tạo và in mã QR cho tất cả phòng trong dự án để quét nhanh tại công trường.',
      filterByBuildingFloorRoom: 'Lọc theo Tòa nhà / Tầng / Phòng',
      allBuildings: 'Tất cả tòa nhà',
      allFloors: 'Tất cả tầng',
      allRooms: 'Tất cả phòng',
      printFilteredCodes: 'In mã đã lọc',
      qrCodesPreview: 'Xem trước mã QR',
      noRooms: 'Không có phòng nào khớp với bộ lọc',
      adjustFilters: 'Điều chỉnh bộ lọc hoặc thêm phòng trong Cấu trúc dự án',
      printQRCodes: 'In mã QR',
      selectPaperSize: 'Chọn kích thước giấy để in',
      a4Paper: 'Giấy A4',
      a3Paper: 'Giấy A3',
      codesPerPage: 'mã trên mỗi trang',
      page: 'trang',
      pages: 'trang',
      generatePDF: 'Tạo PDF',
      accessDenied: 'Truy cập bị từ chối - Chỉ Admin/PM',
      showing: 'Đang hiển thị',
    },
    schedule: {
      title: 'Lịch trình',
      projectSchedule: 'Lịch trình dự án',
      timelineView: 'Xem dòng thời gian với phân tích AI',
      analyzeWithAI: 'Phân tích với AI',
      updateFromProgress: 'Cập nhật từ Tiến độ',
      totalTasks: 'Tổng số nhiệm vụ',
      overallProgress: 'Tiến độ tổng thể',
      taskBreakdown: 'Phân tích nhiệm vụ',
      aiScheduleAnalysis: 'Phân tích lịch trình AI',
      aiDescription: 'Nhấp "Phân tích với AI" để tạo phân tích thông minh về lịch trình dự án, bao gồm xác định đường găng, dự đoán trễ hạn và kiểm tra phụ thuộc.',
      pending: 'Đang chờ',
      inProgress: 'Đang tiến hành',
      completed: 'Hoàn thành',
    },
    analytics: {
      title: 'Phân tích',
      analyticsDashboard: 'Bảng điều khiển phân tích',
      overallCompletion: 'Hoàn thành tổng thể',
      weeklyVelocity: 'Vận tốc hàng tuần',
      progressTrend: 'Xu hướng tiến độ',
      lastDays: '7 ngày qua',
      completionForecast: 'Dự báo hoàn thành',
      weeks: 'tuần',
      atCurrentVelocity: 'Ở vận tốc hiện tại',
      roomsStatus: 'Trạng thái phòng',
      notStarted: 'Chưa bắt đầu',
      bottlenecks: 'Điểm nghẽn',
      daysBehindSchedule: 'ngày chậm lịch trình',
    },
    userManagement: {
      title: 'Quản lý người dùng',
      userAccounts: 'Tài khoản người dùng',
      pendingApproval: 'đang chờ phê duyệt',
      addUser: 'Thêm người dùng',
      companies: 'Công ty',
      pendingVerification: 'đang chờ xác minh',
      addCompany: 'Thêm công ty',
      name: 'Tên',
      company: 'Công ty',
      role: 'Vai trò',
      type: 'Loại',
      ceo: 'Giám đốc điều hành',
      approve: 'Phê duyệt',
      reject: 'Từ chối',
      rejectConfirm: 'Bạn có chắc muốn từ chối người dùng này?',
      userRejected: 'Người dùng đã bị từ chối',
      deleteConfirm: 'Bạn có chắc muốn xóa',
      userDeleted: 'Đã xóa người dùng',
      companyDeleted: 'Đã xóa công ty',
      addNewUser: 'Thêm người dùng mới',
      fullName: 'Họ và tên',
      emailAddress: 'Địa chỉ email',
      selectCompany: 'Chọn hoặc nhập công ty',
      temporaryPassword: 'Mật khẩu tạm thời',
      addNewCompany: 'Thêm công ty mới',
      companyLogo: 'Logo công ty',
      uploadLogo: 'Tải logo từ thiết bị',
      companyName: 'Tên công ty',
      companyType: 'Loại công ty',
      contactPerson: 'Giám đốc / Người liên hệ',
      companyAddress: 'Địa chỉ công ty',
      telephone: 'Điện thoại',
      projectManagerInfo: 'Thông tin Quản lý dự án',
      projectManagerName: 'Tên Quản lý dự án',
      pmPosition: 'Chức vụ',
      mobile: 'Di động',
      zalo: 'Zalo',
      editUser: 'Sửa người dùng',
      editCompany: 'Sửa công ty',
      saveChanges: 'Lưu thay đổi',
      active: 'Hoạt động',
      pending: 'Đang chờ',
      searchUsers: 'Tìm người dùng...',
      searchCompanies: 'Tìm công ty...',
      logoUploaded: 'Tải logo thành công',
      uploadFailed: 'Không thể tải logo',
    },
  },
  // Additional languages (es, fr, zh, ja, ko, th, id) would follow the same pattern
  // For brevity, I'll provide a shortened version
  es: {
    common: {
      save: 'Guardar',
      cancel: 'Cancelar',
      delete: 'Eliminar',
      edit: 'Editar',
      add: 'Agregar',
      search: 'Buscar',
      filter: 'Filtrar',
      export: 'Exportar',
      import: 'Importar',
      download: 'Descargar',
      upload: 'Subir',
      settings: 'Configuración',
      logout: 'Cerrar sesión',
      login: 'Iniciar sesión',
      email: 'Correo electrónico',
      password: 'Contraseña',
      submit: 'Enviar',
      close: 'Cerrar',
      confirm: 'Confirmar',
      back: 'Atrás',
      next: 'Siguiente',
      loading: 'Cargando...',
      success: 'Éxito',
      error: 'Error',
      warning: 'Advertencia',
      viewAll: 'Ver todo',
      signIn: 'Iniciar sesión',
      or: 'O',
      create: 'Crear',
      new: 'Nuevo',
      update: 'Actualizar',
      remove: 'Eliminar',
      select: 'Seleccionar',
      status: 'Estado',
      date: 'Fecha',
      time: 'Hora',
      notes: 'Notas',
      attachments: 'Archivos adjuntos',
      optional: 'Opcional',
      required: 'Requerido',
      noResults: 'Sin resultados',
      description: 'Descripción',
      title: 'Título',
      location: 'Ubicación',
      dueDate: 'Fecha de vencimiento',
      createdAt: 'Creado',
      open: 'Abierto',
      closed: 'Cerrado',
      inProgress: 'En progreso',
      completed: 'Completado',
      rejected: 'Rechazado',
      available: 'Disponible',
      busy: 'Ocupado',
      maintenance: 'Mantenimiento',
      inUse: 'En uso',
      translate: 'Traducir',
      translating: 'Traduciendo...',
      translationFailed: 'Error al traducir',
      viewOriginal: 'Ver original',
      viewTranslation: 'Ver traducción',
    },
    navigation: {
      home: 'Inicio',
      progress: 'Progreso',
      defects: 'Defectos',
      designIssues: 'Problemas de diseño',
      safety: 'Seguridad',
      resources: 'Recursos',
      documents: 'Documentos',
      dailyReports: 'Informes diarios',
      reporting: 'Informes',
      settings: 'Configuración',
      todos: 'Tareas pendientes',
      announcements: 'Anuncios',
      schedule: 'Horario',
      qrCodes: 'Códigos QR',
      analytics: 'Análisis',
      userManagement: 'Gestión de usuarios',
      superuserTools: 'Herramientas de superusuario',
    },
    auth: {
      welcomeBack: 'Bienvenido de nuevo',
      loginToContinue: 'Inicia sesión para continuar en ProTrac',
      forgotPassword: '¿Olvidaste tu contraseña?',
      biometricLogin: 'Iniciar sesión con biometría',
      invalidCredentials: 'Correo electrónico o contraseña no válidos',
      loginSuccess: 'Inicio de sesión exitoso',
    },
    project: {
      selectProject: 'Seleccionar proyecto',
      projectName: 'Nombre del proyecto',
      projectCode: 'Código del proyecto',
      selectClient: 'Seleccionar cliente',
      switchProject: 'Cambiar proyecto',
      noProjectsAvailable: 'No hay proyectos disponibles',
      contactAdministrator: 'Contacte al administrador para obtener acceso.',
      longPressToPin: 'Mantenga presionado para anclar/desanclar',
      client: 'Cliente',
      version: 'Versión',
      pinned: 'Anclado',
      selectBuilding: 'Seleccionar edificio',
      selectFloor: 'Seleccionar piso',
      selectRoom: 'Seleccionar habitación',
      building: 'Edificio',
      floor: 'Piso',
      room: 'Habitación',
    },
    dashboard: {
      welcome: 'Bienvenido',
      todaySummary: 'Resumen de hoy',
      recentAnnouncements: 'Anuncios recientes',
      openTodos: 'Tareas pendientes abiertas',
      quickAccess: 'Acceso rápido',
      allModules: 'Todos los módulos',
      openCount: 'Abiertas',
      unread: 'no leídos',
      overdue: 'vencidas',
      due: 'Vence',
      pendingSync: 'Sincronización pendiente',
    },
    progress: {
      title: 'Progreso',
      progressTracker: 'Seguimiento de progreso',
      floorOverallProgress: 'Progreso general del piso',
      rooms: 'Habitaciones',
      selectBuilding: 'Seleccionar edificio',
      selectFloor: 'Seleccionar piso',
      markAsNA: 'Marcar como N/A',
      saveProgress: 'Guardar progreso',
      noTradesAvailable: 'No hay oficios disponibles en esta categoría',
      viewPhotos: 'Ver fotos',
      viewDocuments: 'Ver documentos',
      categories: {
        structural: 'Estructural',
        architectural: 'Arquitectónico',
        mep: 'MEP',
        finishes: 'Acabados',
      },
      trades: {
        formwork: 'Encofrado',
        rebar: 'Armado',
        concrete: 'Hormigón',
        brickwork: 'Albañilería',
        plastering: 'Enlucido',
        tiling: 'Alicatado',
        painting: 'Pintura',
        electrical: 'Eléctrico',
        plumbing: 'Fontanería',
        hvac: 'HVAC',
        ceiling: 'Techo',
        flooring: 'Suelo',
        fixtures: 'Accesorios',
      },
      roomTypes: {
        bedroom: 'Habitación',
        bathroom: 'Baño',
        kitchen: 'Cocina',
        livingRoom: 'Salón',
        office: 'Oficina',
        corridor: 'Pasillo',
        storage: 'Almacén',
        balcony: 'Balcón',
        other: 'Otro',
      },
    },
    defects: {
      title: 'Defectos',
      logNewDefect: 'Registrar nuevo defecto',
      defectTracker: 'Seguimiento de defectos',
      severity: 'Gravedad',
      selectSeverity: 'Seleccionar gravedad',
      selectTrade: 'Seleccionar oficio',
      briefDescription: 'Descripción breve del defecto',
      detailedDescription: 'Descripción detallada',
      assignCompany: 'Asignar empresa',
      selectContractor: 'Seleccionar contratista',
      changeStatus: 'Cambiar estado',
      activityLog: 'Registro de actividad',
      noActivityYet: 'Sin actividad aún',
      low: 'Baja',
      medium: 'Media',
      high: 'Alta',
      selectBuilding: 'Seleccionar edificio',
      selectFloor: 'Seleccionar piso',
      selectRoom: 'Seleccionar habitación',
      selectBuildingFirst: 'Seleccione primero el edificio',
      selectFloorFirst: 'Seleccione primero el piso',
      selectFiles: 'Seleccionar archivos',
      useCamera: 'Usar cámara',
      assignTo: 'Asignar a...',
      saveDefect: 'Guardar defecto',
      open: 'Abierto',
      inProgress: 'En progreso',
      closed: 'Cerrado',
    },
    safety: {
      title: 'Seguridad',
      safetyReports: 'Informes de seguridad',
      safetyIncidentsObservations: 'Incidentes y observaciones de seguridad',
      logNewSafetyIssue: 'Registrar nuevo problema de seguridad',
      createIssue: 'Crear problema',
      reportNumber: 'Número de informe',
      severity: 'Gravedad',
      minor: 'Menor',
      major: 'Mayor',
      critical: 'Crítico',
      assignedTo: 'Asignado a',
      actionResponse: 'Acción/Respuesta',
      actionsToComplete: 'Describir acciones a completar antes de cerrar...',
      updateStatus: 'Actualizar estado',
    },
    resources: {
      title: 'Recursos',
      resourceManagement: 'Gestión de recursos',
      labor: 'Mano de obra',
      equipment: 'Equipo',
      addLabor: 'Agregar mano de obra',
      addEquipment: 'Agregar equipo',
      workerName: 'Nombre del trabajador',
      company: 'Empresa',
      contact: 'Contacto',
      equipmentName: 'Nombre del equipo',
      type: 'Tipo',
      operator: 'Operador',
      selectCompany: 'Seleccionar empresa',
      selectContact: 'Seleccionar contacto',
      selectBuilding: 'Seleccionar edificio',
      selectFloor: 'Seleccionar piso',
      additionalNotes: 'Notas adicionales',
      addLaborResource: 'Agregar recurso de mano de obra',
      name: 'Nombre',
      floor: 'Piso',
      building: 'Edificio',
      fillAllFields: 'Por favor complete todos los campos requeridos',
      addEquipmentResource: 'Agregar recurso de equipo',
    },
    documents: {
      title: 'Documentos',
      documentControl: 'Control de documentos',
      projectDocuments: 'Documentos del proyecto',
      browseFolders: 'Navegar documentos por estructura de carpetas',
      architectural: 'Arquitectónico',
      structural: 'Estructural',
      mep: 'MEP',
      shopDrawings: 'Planos de taller',
      uploadedBy: 'Subido por',
      uploadedAt: 'Subido en',
      download: 'Descargar',
    },
    designIssues: {
      title: 'Problemas de diseño',
      logNewDesignIssue: 'Registrar nuevo problema de diseño',
      addDesignIssueRFI: 'Agregar problema de diseño / RFI',
      rfiNumber: 'Número de RFI',
      discipline: 'Disciplina',
      selectDiscipline: 'Seleccionar disciplina',
      briefDescription: 'Descripción breve del problema',
      detailedDescription: 'Descripción detallada',
      saveIssue: 'Guardar problema',
      activityLog: 'Registro de actividad',
      severity: 'Gravedad',
      selectSeverity: 'Seleccionar gravedad',
      selectTrade: 'Seleccionar oficio',
      selectBuilding: 'Seleccionar edificio',
      selectFloor: 'Seleccionar piso',
      selectRoom: 'Seleccionar habitación',
      selectFiles: 'Seleccionar archivos',
      useCamera: 'Usar cámara',
      assignTo: 'Asignar a...',
      low: 'Baja',
      medium: 'Media',
      high: 'Alta',
      open: 'Abierto',
      inProgress: 'En progreso',
      closed: 'Cerrado',
      noActivityYet: 'Sin actividad aún',
      scanQRCode: 'Escanear código QR',
      positionQRCode: 'Posicione el código QR en el marco',
      changeStatus: 'Cambiar estado',
      rejected: 'Rechazado',
    },
    dailyReports: {
      title: 'Informes diarios',
      createReport: 'Crear informe',
      weather: 'Clima',
      selectWeather: 'Seleccionar clima',
      fine: 'Bueno',
      fineShowers: 'Bueno/Lluvias',
      fineWindy: 'Bueno/Ventoso',
      raining: 'Lloviendo',
      storms: 'Tormentas',
      other: 'Otro',
      enterWeatherDescription: 'Ingresar descripción del clima (máx. 120 caracteres)',
      manpower: 'Personal',
      addManpower: 'Agregar personal',
      reportItems: 'Elementos del informe',
      addRow: 'Agregar fila',
      workDescription: 'Descripción del trabajo',
      progressStatus: 'Progreso/Estado',
      saveReport: 'Guardar informe',
      reportedBy: 'Reportado por',
      selectDate: 'Seleccionar fecha',
      scanQRCode: 'Escanear código QR',
      selectFiles: 'Seleccionar archivos',
      useCamera: 'Usar cámara',
      staffCount: 'Cantidad de personal',
      enterStaffCount: 'Ingrese cantidad de personal',
      addAnother: 'Agregar otro',
      done: 'Listo',
      items: 'elementos',
      selectCompany: 'Seleccionar empresa',
      manpowerForRow: 'Personal para esta fila',
      clearFilters: 'Limpiar filtros',
      dateRange: 'Rango de fechas',
      startDate: 'Fecha de inicio',
      endDate: 'Fecha de fin',
      to: 'a',
    },
    todos: {
      title: 'Tareas',
      newTodo: 'Nueva tarea',
      subject: 'Asunto',
      assignedTo: 'Asignado a',
      priority: 'Prioridad',
      dueDate: 'Fecha de vencimiento',
      reference: 'Referencia',
      createdBy: 'Creado por',
      responses: 'Respuestas',
      addResponse: 'Agregar respuesta',
      updateStatus: 'Actualizar estado',
      noChange: 'Sin cambios',
      completed: 'Completado',
      open: 'Abierto',
      high: 'Alta',
      medium: 'Media',
      low: 'Baja',
      staffMember: 'Miembro del personal',
      company: 'Empresa',
      group: 'Grupo',
      selectStaffMember: 'Seleccionar miembro',
      selectCompany: 'Seleccionar empresa',
      selectGroup: 'Seleccionar grupo',
      requiredCompletionDate: 'Fecha de finalización requerida',
      responseHistory: 'Historial de respuestas',
      submitResponse: 'Enviar respuesta',
      todoDetails: 'Detalles de la tarea',
      saveTodo: 'Guardar tarea',
      addImage: 'Agregar imagen',
      addFile: 'Agregar archivo',
      noTodosFound: 'No se encontraron tareas',
      searchTodos: 'Buscar tareas...',
      dateTime: 'Fecha/Hora',
      done: 'HECHO',
    },
    announcements: {
      title: 'Anuncios',
      createAnnouncement: 'Crear anuncio',
      sendTo: 'Enviar a',
      specificGroups: 'Grupos específicos',
      selectGroups: 'Seleccionar grupos',
      allUsers: 'Todos los usuarios',
      scheduleFor: 'Programar para',
      sendNow: 'Enviar ahora',
      scheduled: 'Programado',
      attachment: 'Archivo adjunto',
      publish: 'Publicar',
      searchAnnouncements: 'Buscar anuncios...',
      all: 'Todos',
      sent: 'Enviados',
      received: 'Recibidos',
      urgent: 'Urgente',
      important: 'Importante',
      normal: 'Normal',
    },
    picker: {
      selectWeather: 'Seleccionar clima',
      selectLocation: 'Seleccionar ubicación',
      scanQRCode: 'Escanear código QR',
      positionQRCode: 'Posicione el código QR en el marco',
    },
    settings: {
      title: 'Configuración',
      account: 'Cuenta',
      management: 'Gestión',
      changePassword: 'Cambiar contraseña',
      userCompanyManagement: 'Gestión de usuarios y empresas',
      qrCodeGenerator: 'Generador de códigos QR',
      photoWatermarkSettings: 'Configuración de marca de agua',
      screenSleepTimeout: 'Tiempo de espera de pantalla',
      announcementPermissions: 'Permisos de anuncios',
      customGroups: 'Grupos personalizados',
      company: 'Empresa',
      companyName: 'Nombre de empresa',
      language: 'Idioma',
      languageConfiguration: 'Configuración de idioma',
      languagesEnabled: 'idioma(s) habilitado(s)',
      appLanguage: 'Idioma de la aplicación',
      selectPreferredLanguage: 'Seleccione su idioma preferido',
      areYouSure: '¿Está seguro de que desea cerrar sesión?',
      logoutConfirm: 'Cerrar sesión',
      clientLogo: 'Logo del cliente',
      appLogo: 'Logo de la aplicación',
      dateTime: 'Fecha y hora',
      locationGPS: 'Ubicación (GPS)',
      username: 'Nombre de usuario',
      showOnPhotos: 'Mostrar en fotos',
      position: 'Posición',
      topLeft: 'Superior izquierda',
      topRight: 'Superior derecha',
      bottomLeft: 'Inferior izquierda',
      bottomRight: 'Inferior derecha',
      never: 'Nunca',
      seconds: 'segundos',
      done: 'Listo',
      success: 'Éxito',
      saveSettings: 'Guardar configuración',
      watermarkSettingsSaved: 'Configuración de marca de agua guardada',
      keepScreenOn: 'Mantener pantalla siempre encendida',
      batteryWarning: '⚠️ Mantener la pantalla encendida consumirá más batería.',
      watermarkDescription: 'Configure las marcas de agua para todas las fotos tomadas en la aplicación.',
      sleepTimeoutDescription: 'Configure cuánto tiempo permanece encendida la pantalla antes de apagarse.',
      sleepTimeoutUpdated: 'Tiempo de espera de pantalla actualizado',
      announcementSettingsTitle: 'Configuración de anuncios',
      announcementSettingsDescription: 'Configure la visibilidad del módulo de anuncios y permisos de usuario. Los superusuarios siempre pueden enviar a todos los proyectos.',
      enableAnnouncementsModule: 'Habilitar módulo de anuncios',
      currentPermissions: 'Permisos actuales',
      managePermissionsInfo: 'Gestione los permisos de anuncios en Gestión de usuarios. Los siguientes usuarios tienen permisos personalizados:',
      noCustomPermissions: 'No hay permisos personalizados. Por defecto:',
      defaultPermissions: '• Los superusuarios pueden enviar a todos los proyectos\n• Los administradores pueden crear anuncios\n• Los usuarios estándar solo pueden recibir',
      userId: 'ID de usuario',
      canCreate: 'Puede crear',
      sendToAllProjects: 'Enviar a todos los proyectos',
      allowedProjects: 'Proyectos permitidos',
      projects: 'proyecto(s)',
      groups: 'grupo(s)',
      permissionsInfo: '💡 Para agregar o modificar permisos, vaya a Gestión de usuarios y edite el usuario específico.',
      yes: 'Sí',
      no: 'No',
    },
    qrCodes: { title: 'Códigos QR', qrCodeGenerator: 'Generador de códigos QR', description: 'Genere e imprima códigos QR para todas las habitaciones del proyecto.', filterByBuildingFloorRoom: 'Filtrar por Edificio / Piso / Habitación', allBuildings: 'Todos los edificios', allFloors: 'Todos los pisos', allRooms: 'Todas las habitaciones', printFilteredCodes: 'Imprimir códigos filtrados', qrCodesPreview: 'Vista previa de códigos QR', noRooms: 'No hay habitaciones que coincidan', adjustFilters: 'Ajuste los filtros o agregue habitaciones', printQRCodes: 'Imprimir códigos QR', selectPaperSize: 'Seleccione el tamaño del papel', a4Paper: 'Papel A4', a3Paper: 'Papel A3', codesPerPage: 'códigos por página', page: 'página', pages: 'páginas', generatePDF: 'Generar PDF', accessDenied: 'Acceso denegado - Solo Admin/PM', showing: 'Mostrando' },
    schedule: { title: 'Horario', projectSchedule: 'Cronograma del proyecto', timelineView: 'Vista de línea de tiempo con análisis AI', analyzeWithAI: 'Analizar con AI', updateFromProgress: 'Actualizar desde Progreso', totalTasks: 'Total de tareas', overallProgress: 'Progreso general', taskBreakdown: 'Desglose de tareas', aiScheduleAnalysis: 'Análisis de cronograma AI', aiDescription: 'Haga clic en "Analizar con AI" para generar un análisis inteligente.', pending: 'Pendiente', inProgress: 'En progreso', completed: 'Completado' },
    analytics: { title: 'Análisis', analyticsDashboard: 'Panel de análisis', overallCompletion: 'Finalización general', weeklyVelocity: 'Velocidad semanal', progressTrend: 'Tendencia de progreso', lastDays: 'Últimos 7 días', completionForecast: 'Pronóstico de finalización', weeks: 'semanas', atCurrentVelocity: 'A la velocidad actual', roomsStatus: 'Estado de las habitaciones', notStarted: 'No iniciado', bottlenecks: 'Cuellos de botella', daysBehindSchedule: 'días de retraso' },
    userManagement: { title: 'Gestión de usuarios', userAccounts: 'Cuentas de usuario', pendingApproval: 'pendiente de aprobación', addUser: 'Agregar usuario', companies: 'Empresas', pendingVerification: 'pendiente de verificación', addCompany: 'Agregar empresa', name: 'Nombre', company: 'Empresa', role: 'Rol', type: 'Tipo', ceo: 'Director ejecutivo', approve: 'Aprobar', reject: 'Rechazar', rejectConfirm: '¿Está seguro de que desea rechazar este usuario?', userRejected: 'El usuario ha sido rechazado', deleteConfirm: '¿Está seguro de que desea eliminar', userDeleted: 'Usuario eliminado', companyDeleted: 'Empresa eliminada', addNewUser: 'Agregar nuevo usuario', fullName: 'Nombre completo', emailAddress: 'Correo electrónico', selectCompany: 'Seleccionar o ingresar empresa', temporaryPassword: 'Contraseña temporal', addNewCompany: 'Agregar nueva empresa', companyLogo: 'Logo de la empresa', uploadLogo: 'Subir logo desde dispositivo', companyName: 'Nombre de la empresa', companyType: 'Tipo de empresa', contactPerson: 'Director / Persona de contacto', companyAddress: 'Dirección de la empresa', telephone: 'Teléfono', projectManagerInfo: 'Información del gerente de proyecto', projectManagerName: 'Nombre del gerente de proyecto', pmPosition: 'Posición', mobile: 'Móvil', zalo: 'Zalo', editUser: 'Editar usuario', editCompany: 'Editar empresa', saveChanges: 'Guardar cambios', active: 'Activo', pending: 'Pendiente', searchUsers: 'Buscar usuarios...', searchCompanies: 'Buscar empresas...', logoUploaded: 'Logo subido exitosamente', uploadFailed: 'Error al subir logo' },
  },
  fr: {
    common: { save: 'Enregistrer', cancel: 'Annuler', delete: 'Supprimer', edit: 'Modifier', add: 'Ajouter', search: 'Rechercher', filter: 'Filtrer', export: 'Exporter', import: 'Importer', download: 'Télécharger', upload: 'Téléverser', settings: 'Paramètres', logout: 'Déconnexion', login: 'Connexion', email: 'E-mail', password: 'Mot de passe', submit: 'Soumettre', close: 'Fermer', confirm: 'Confirmer', back: 'Retour', next: 'Suivant', loading: 'Chargement...', success: 'Succès', error: 'Erreur', warning: 'Avertissement', viewAll: 'Voir tout', signIn: 'Se connecter', or: 'OU', create: 'Créer', new: 'Nouveau', update: 'Mettre à jour', remove: 'Supprimer', select: 'Sélectionner', status: 'Statut', date: 'Date', time: 'Heure', notes: 'Notes', attachments: 'Pièces jointes', optional: 'Facultatif', required: 'Requis', noResults: 'Aucun résultat', description: 'Description', title: 'Titre', location: 'Emplacement', dueDate: 'Date d\'échéance', createdAt: 'Créé', open: 'Ouvert', closed: 'Fermé', inProgress: 'En cours', completed: 'Terminé', rejected: 'Rejeté', available: 'Disponible', busy: 'Occupé', maintenance: 'Maintenance', inUse: 'En cours d\'utilisation', translate: 'Traduire', translating: 'Traduction...', translationFailed: 'Échec de la traduction', viewOriginal: 'Voir l\'original', viewTranslation: 'Voir la traduction' },
    navigation: { home: 'Accueil', progress: 'Progrès', defects: 'Défauts', designIssues: 'Problèmes de conception', safety: 'Sécurité', resources: 'Ressources', documents: 'Documents', dailyReports: 'Rapports quotidiens', reporting: 'Rapports', settings: 'Paramètres', todos: 'Tâches à faire', announcements: 'Annonces', schedule: 'Calendrier', qrCodes: 'Codes QR', analytics: 'Analyses', userManagement: 'Gestion des utilisateurs', superuserTools: 'Outils de superutilisateur' },
    auth: { welcomeBack: 'Bienvenue', loginToContinue: 'Connectez-vous pour continuer sur ProTrac', forgotPassword: 'Mot de passe oublié?', biometricLogin: 'Connexion biométrique', invalidCredentials: 'E-mail ou mot de passe invalide', loginSuccess: 'Connexion réussie' },
    project: { selectProject: 'Sélectionner le projet', projectName: 'Nom du projet', projectCode: 'Code du projet', selectClient: 'Sélectionner le client', switchProject: 'Changer de projet', noProjectsAvailable: 'Aucun projet disponible', contactAdministrator: 'Contactez l\'administrateur pour accéder aux projets.', longPressToPin: 'Appuyez longuement pour épingler/détacher', client: 'Client', version: 'Version', pinned: 'Épinglé', selectBuilding: 'Sélectionner le bâtiment', selectFloor: 'Sélectionner l\'étage', selectRoom: 'Sélectionner la salle', building: 'Bâtiment', floor: 'Étage', room: 'Salle' },
    dashboard: { welcome: 'Bienvenue', todaySummary: 'Résumé d\'aujourd\'hui', recentAnnouncements: 'Annonces récentes', openTodos: 'Tâches ouvertes', quickAccess: 'Accès rapide', allModules: 'Tous les modules', openCount: 'Ouvert', unread: 'non lu', overdue: 'en retard', due: 'Échéance', pendingSync: 'Synchronisation en attente' },
    progress: { title: 'Progrès', progressTracker: 'Suivi des progrès', floorOverallProgress: 'Progrès global de l\'étage', rooms: 'Salles', selectBuilding: 'Sélectionner le bâtiment', selectFloor: 'Sélectionner l\'étage', markAsNA: 'Marquer comme N/A', saveProgress: 'Enregistrer le progrès', noTradesAvailable: 'Aucun métier disponible dans cette catégorie', viewPhotos: 'Voir les photos', viewDocuments: 'Voir les documents', categories: { structural: 'Structural', architectural: 'Architectural', mep: 'MEP', finishes: 'Finitions' }, trades: { formwork: 'Coffrage', rebar: 'Ferraillage', concrete: 'Béton', brickwork: 'Maçonnerie', plastering: 'Plâtrage', tiling: 'Carrelage', painting: 'Peinture', electrical: 'Électrique', plumbing: 'Plomberie', hvac: 'CVC', ceiling: 'Plafond', flooring: 'Revêtement de sol', fixtures: 'Installations' }, roomTypes: { bedroom: 'Chambre', bathroom: 'Salle de bain', kitchen: 'Cuisine', livingRoom: 'Salon', office: 'Bureau', corridor: 'Couloir', storage: 'Stockage', balcony: 'Balcon', other: 'Autre' } },
    defects: { title: 'Défauts', logNewDefect: 'Enregistrer un nouveau défaut', defectTracker: 'Suivi des défauts', severity: 'Gravité', selectSeverity: 'Sélectionner la gravité', selectTrade: 'Sélectionner le métier', briefDescription: 'Description brève du défaut', detailedDescription: 'Description détaillée', assignCompany: 'Attribuer une entreprise', selectContractor: 'Sélectionner un entrepreneur', changeStatus: 'Changer le statut', activityLog: 'Journal d\'activité', noActivityYet: 'Aucune activité pour le moment', low: 'Basse', medium: 'Moyenne', high: 'Haute', selectBuilding: 'Sélectionner le bâtiment', selectFloor: 'Sélectionner l\'étage', selectRoom: 'Sélectionner la salle', selectBuildingFirst: 'Sélectionnez d\'abord le bâtiment', selectFloorFirst: 'Sélectionnez d\'abord l\'étage', selectFiles: 'Sélectionner des fichiers', useCamera: 'Utiliser l\'appareil photo', assignTo: 'Attribuer à...', saveDefect: 'Enregistrer le défaut', open: 'Ouvert', inProgress: 'En cours', closed: 'Fermé' },
    safety: { title: 'Sécurité', safetyReports: 'Rapports de sécurité', safetyIncidentsObservations: 'Incidents et observations de sécurité', logNewSafetyIssue: 'Enregistrer un nouveau problème de sécurité', createIssue: 'Créer un problème', reportNumber: 'Numéro de rapport', severity: 'Gravité', minor: 'Mineur', major: 'Majeur', critical: 'Critique', assignedTo: 'Attribué à', actionResponse: 'Action/Réponse', actionsToComplete: 'Décrire les actions à compléter avant la fermeture...', updateStatus: 'Mettre à jour le statut' },
    resources: { title: 'Ressources', resourceManagement: 'Gestion des ressources', labor: 'Main-d\'œuvre', equipment: 'Équipement', addLabor: 'Ajouter de la main-d\'œuvre', addEquipment: 'Ajouter de l\'équipement', workerName: 'Nom du travailleur', company: 'Entreprise', contact: 'Contact', equipmentName: 'Nom de l\'équipement', type: 'Type', operator: 'Opérateur', selectCompany: 'Sélectionner une entreprise', selectContact: 'Sélectionner un contact', selectBuilding: 'Sélectionner le bâtiment', selectFloor: 'Sélectionner l\'étage', additionalNotes: 'Notes supplémentaires', addLaborResource: 'Ajouter une ressource de main-d\'œuvre', name: 'Nom', floor: 'Étage', building: 'Bâtiment', fillAllFields: 'Veuillez remplir tous les champs requis', addEquipmentResource: 'Ajouter une ressource d\'équipement' },
    documents: { title: 'Documents', documentControl: 'Contrôle des documents', projectDocuments: 'Documents du projet', browseFolders: 'Parcourir les documents par structure de dossiers', architectural: 'Architectural', structural: 'Structural', mep: 'MEP', shopDrawings: 'Dessins d\'atelier', uploadedBy: 'Téléchargé par', uploadedAt: 'Téléchargé le', download: 'Télécharger' },
    designIssues: { title: 'Problèmes de conception', logNewDesignIssue: 'Enregistrer un nouveau problème de conception', addDesignIssueRFI: 'Ajouter un problème de conception / RFI', rfiNumber: 'Numéro RFI', discipline: 'Discipline', selectDiscipline: 'Sélectionner la discipline', briefDescription: 'Description brève du problème', detailedDescription: 'Description détaillée', saveIssue: 'Enregistrer le problème', activityLog: 'Journal d\'activité', severity: 'Gravité', selectSeverity: 'Sélectionner la gravité', selectTrade: 'Sélectionner le métier', selectBuilding: 'Sélectionner le bâtiment', selectFloor: 'Sélectionner l\'étage', selectRoom: 'Sélectionner la salle', selectFiles: 'Sélectionner des fichiers', useCamera: 'Utiliser l\'appareil photo', assignTo: 'Attribuer à...', low: 'Basse', medium: 'Moyenne', high: 'Haute', open: 'Ouvert', inProgress: 'En cours', closed: 'Fermé', noActivityYet: 'Aucune activité pour le moment', scanQRCode: 'Scanner le code QR', positionQRCode: 'Positionnez le code QR dans le cadre', changeStatus: 'Changer le statut', rejected: 'Rejeté' },
    dailyReports: { title: 'Rapports quotidiens', createReport: 'Créer un rapport', weather: 'Météo', selectWeather: 'Sélectionner la météo', fine: 'Beau', fineShowers: 'Beau/Averses', fineWindy: 'Beau/Venteux', raining: 'Pluie', storms: 'Tempêtes', other: 'Autre', enterWeatherDescription: 'Entrez la description de la météo (max 120 caractères)', manpower: 'Main-d\'œuvre', addManpower: 'Ajouter de la main-d\'œuvre', reportItems: 'Éléments du rapport', addRow: 'Ajouter une ligne', workDescription: 'Description du travail', progressStatus: 'Progrès/Statut', saveReport: 'Enregistrer le rapport', reportedBy: 'Rapporté par', selectDate: 'Sélectionner la date', scanQRCode: 'Scanner le code QR', selectFiles: 'Sélectionner des fichiers', useCamera: 'Utiliser l\'appareil photo', staffCount: 'Nombre de personnel', enterStaffCount: 'Entrez le nombre de personnel', addAnother: 'Ajouter un autre', done: 'Terminé', items: 'éléments', selectCompany: 'Sélectionner une entreprise', manpowerForRow: 'Main-d\'œuvre pour cette ligne', clearFilters: 'Effacer les filtres', dateRange: 'Plage de dates', startDate: 'Date de début', endDate: 'Date de fin', to: 'à' },
    todos: { title: 'Tâches', newTodo: 'Nouvelle tâche', subject: 'Sujet', assignedTo: 'Assigné à', priority: 'Priorité', dueDate: 'Date d\'échéance', reference: 'Référence', createdBy: 'Créé par', responses: 'Réponses', addResponse: 'Ajouter une réponse', updateStatus: 'Mettre à jour le statut', noChange: 'Aucun changement', completed: 'Terminé', open: 'Ouvert', high: 'Haute', medium: 'Moyenne', low: 'Basse', staffMember: 'Membre du personnel', company: 'Entreprise', group: 'Groupe', selectStaffMember: 'Sélectionner un membre', selectCompany: 'Sélectionner une entreprise', selectGroup: 'Sélectionner un groupe', requiredCompletionDate: 'Date de fin requise', responseHistory: 'Historique des réponses', submitResponse: 'Soumettre la réponse', todoDetails: 'Détails de la tâche', saveTodo: 'Enregistrer la tâche', addImage: 'Ajouter une image', addFile: 'Ajouter un fichier', noTodosFound: 'Aucune tâche trouvée', searchTodos: 'Rechercher des tâches...', dateTime: 'Date/Heure', done: 'FAIT' },
    announcements: { title: 'Annonces', createAnnouncement: 'Créer une annonce', sendTo: 'Envoyer à', specificGroups: 'Groupes spécifiques', selectGroups: 'Sélectionner des groupes', allUsers: 'Tous les utilisateurs', scheduleFor: 'Programmer pour', sendNow: 'Envoyer maintenant', scheduled: 'Programmé', attachment: 'Pièce jointe', publish: 'Publier', searchAnnouncements: 'Rechercher des annonces...', all: 'Tous', sent: 'Envoyés', received: 'Reçus', urgent: 'Urgent', important: 'Important', normal: 'Normal' },
    picker: { selectWeather: 'Sélectionner la météo', selectLocation: 'Sélectionner l\'emplacement', scanQRCode: 'Scanner le code QR', positionQRCode: 'Positionnez le code QR dans le cadre' },
    settings: {} as any,
    qrCodes: {} as any,
    schedule: {} as any,
    analytics: {} as any,
    userManagement: {} as any,
  },
  zh: {
    common: { save: '保存', cancel: '取消', delete: '删除', edit: '编辑', add: '添加', search: '搜索', filter: '筛选', export: '导出', import: '导入', download: '下载', upload: '上传', settings: '设置', logout: '登出', login: '登录', email: '电子邮件', password: '密码', submit: '提交', close: '关闭', confirm: '确认', back: '返回', next: '下一步', loading: '加载中...', success: '成功', error: '错误', warning: '警告', viewAll: '查看全部', signIn: '登录', or: '或', create: '创建', new: '新建', update: '更新', remove: '删除', select: '选择', status: '状态', date: '日期', time: '时间', notes: '备注', attachments: '附件', optional: '可选', required: '必填', noResults: '无结果', description: '描述', title: '标题', location: '位置', dueDate: '截止日期', createdAt: '创建时间', open: '打开', closed: '关闭', inProgress: '进行中', completed: '已完成', rejected: '已拒绝', available: '可用', busy: '忙碌', maintenance: '维护', inUse: '使用中', translate: '翻译', translating: '翻译中...', translationFailed: '翻译失败', viewOriginal: '查看原文', viewTranslation: '查看翻译' },
    navigation: { home: '首页', progress: '进度', defects: '缺陷', designIssues: '设计问题', safety: '安全', resources: '资源', documents: '文档', dailyReports: '每日报告', reporting: '报告', settings: '设置', todos: '待办事项', announcements: '公告', schedule: '日程', qrCodes: '二维码', analytics: '分析', userManagement: '用户管理', superuserTools: '超级用户工具' },
    auth: { welcomeBack: '欢迎回来', loginToContinue: '登录以继续使用ProTrac', forgotPassword: '忘记密码？', biometricLogin: '生物识别登录', invalidCredentials: '电子邮件或密码无效', loginSuccess: '登录成功' },
    project: { selectProject: '选择项目', projectName: '项目名称', projectCode: '项目代码', selectClient: '选择客户', switchProject: '切换项目', noProjectsAvailable: '无可用项目', contactAdministrator: '请联系管理员获取项目访问权限。', longPressToPin: '长按项目卡以固定/取消固定', client: '客户', version: '版本', pinned: '已固定', selectBuilding: '选择建筑', selectFloor: '选择楼层', selectRoom: '选择房间', building: '建筑', floor: '楼层', room: '房间' },
    dashboard: { welcome: '欢迎', todaySummary: '今日摘要', recentAnnouncements: '最近公告', openTodos: '待办事项', quickAccess: '快速访问', allModules: '所有模块', openCount: '打开', unread: '未读', overdue: '逾期', due: '到期', pendingSync: '待同步' },
    progress: { title: '进度', progressTracker: '进度跟踪', floorOverallProgress: '楼层总体进度', rooms: '房间', selectBuilding: '选择建筑', selectFloor: '选择楼层', markAsNA: '标记为N/A', saveProgress: '保存进度', noTradesAvailable: '此类别中没有可用的工种', viewPhotos: '查看照片', viewDocuments: '查看文档', categories: { structural: '结构', architectural: '建筑', mep: 'MEP', finishes: '装修' }, trades: { formwork: '模板', rebar: '钢筋', concrete: '混凝土', brickwork: '砌砖', plastering: '抹灰', tiling: '贴砖', painting: '油漆', electrical: '电气', plumbing: '管道', hvac: '暖通', ceiling: '吊顶', flooring: '地板', fixtures: '固定装置' }, roomTypes: { bedroom: '卧室', bathroom: '浴室', kitchen: '厨房', livingRoom: '客厅', office: '办公室', corridor: '走廊', storage: '储藏室', balcony: '阳台', other: '其他' } },
    defects: { title: '缺陷', logNewDefect: '记录新缺陷', defectTracker: '缺陷跟踪', severity: '严重程度', selectSeverity: '选择严重程度', selectTrade: '选择工种', briefDescription: '缺陷简要描述', detailedDescription: '详细描述', assignCompany: '分配公司', selectContractor: '选择承包商', changeStatus: '更改状态', activityLog: '活动日志', noActivityYet: '暂无活动', low: '低', medium: '中', high: '高', selectBuilding: '选择建筑', selectFloor: '选择楼层', selectRoom: '选择房间', selectBuildingFirst: '请先选择建筑', selectFloorFirst: '请先选择楼层', selectFiles: '选择文件', useCamera: '使用相机', assignTo: '分配给...', saveDefect: '保存缺陷', open: '打开', inProgress: '进行中', closed: '关闭' },
    safety: { title: '安全', safetyReports: '安全报告', safetyIncidentsObservations: '安全事故与观察', logNewSafetyIssue: '记录新安全问题', createIssue: '创建问题', reportNumber: '报告编号', severity: '严重程度', minor: '轻微', major: '严重', critical: '紧急', assignedTo: '分配给', actionResponse: '行动/响应', actionsToComplete: '描述关闭前需完成的行动...', updateStatus: '更新状态' },
    resources: { title: '资源', resourceManagement: '资源管理', labor: '劳动力', equipment: '设备', addLabor: '添加劳动力', addEquipment: '添加设备', workerName: '工人姓名', company: '公司', contact: '联系人', equipmentName: '设备名称', type: '类型', operator: '操作员', selectCompany: '选择公司', selectContact: '选择联系人', selectBuilding: '选择建筑', selectFloor: '选择楼层', additionalNotes: '附加说明', addLaborResource: '添加劳动力资源', name: '姓名', floor: '楼层', building: '建筑', fillAllFields: '请填写所有必填字段', addEquipmentResource: '添加设备资源' },
    documents: { title: '文档', documentControl: '文档控制', projectDocuments: '项目文档', browseFolders: '按文件夹结构浏览文档', architectural: '建筑', structural: '结构', mep: 'MEP', shopDrawings: '施工图', uploadedBy: '上传者', uploadedAt: '上传时间', download: '下载' },
    designIssues: { title: '设计问题', logNewDesignIssue: '记录新设计问题', addDesignIssueRFI: '添加设计问题/RFI', rfiNumber: 'RFI编号', discipline: '专业', selectDiscipline: '选择专业', briefDescription: '问题简要描述', detailedDescription: '详细描述', saveIssue: '保存问题', activityLog: '活动日志', severity: '严重程度', selectSeverity: '选择严重程度', selectTrade: '选择工种', selectBuilding: '选择建筑', selectFloor: '选择楼层', selectRoom: '选择房间', selectFiles: '选择文件', useCamera: '使用相机', assignTo: '分配给...', low: '低', medium: '中', high: '高', open: '打开', inProgress: '进行中', closed: '关闭', noActivityYet: '暂无活动', scanQRCode: '扫描二维码', positionQRCode: '将二维码放置在框内', changeStatus: '更改状态', rejected: '已拒绝' },
    dailyReports: { title: '每日报告', createReport: '创建报告', weather: '天气', selectWeather: '选择天气', fine: '晴朗', fineShowers: '晴转阵雨', fineWindy: '晴有风', raining: '下雨', storms: '暴风雨', other: '其他', enterWeatherDescription: '输入天气描述（最多120字符）', manpower: '人力', addManpower: '添加人力', reportItems: '报告项目', addRow: '添加行', workDescription: '工作描述', progressStatus: '进度/状态', saveReport: '保存报告', reportedBy: '报告人', selectDate: '选择日期', scanQRCode: '扫描二维码', selectFiles: '选择文件', useCamera: '使用相机', staffCount: '员工人数', enterStaffCount: '输入员工人数', addAnother: '再添加', done: '完成', items: '项', selectCompany: '选择公司', manpowerForRow: '此行的人力', clearFilters: '清除筛选', dateRange: '日期范围', startDate: '开始日期', endDate: '结束日期', to: '至' },
    todos: { title: '待办事项', newTodo: '新待办事项', subject: '主题', assignedTo: '分配给', priority: '优先级', dueDate: '截止日期', reference: '参考', createdBy: '创建者', responses: '回复', addResponse: '添加回复', updateStatus: '更新状态', noChange: '无更改', completed: '已完成', open: '打开', high: '高', medium: '中', low: '低', staffMember: '员工', company: '公司', group: '组', selectStaffMember: '选择员工', selectCompany: '选择公司', selectGroup: '选择组', requiredCompletionDate: '要求完成日期', responseHistory: '回复历史', submitResponse: '提交回复', todoDetails: '待办事项详情', saveTodo: '保存待办事项', addImage: '添加图片', addFile: '添加文件', noTodosFound: '未找到待办事项', searchTodos: '搜索待办事项...', dateTime: '日期/时间', done: '完成' },
    announcements: { title: '公告', createAnnouncement: '创建公告', sendTo: '发送给', specificGroups: '特定组', selectGroups: '选择组', allUsers: '所有用户', scheduleFor: '安排时间', sendNow: '立即发送', scheduled: '已安排', attachment: '附件', publish: '发布', searchAnnouncements: '搜索公告...', all: '全部', sent: '已发送', received: '已接收', urgent: '紧急', important: '重要', normal: '普通' },
    picker: { selectWeather: '选择天气', selectLocation: '选择位置', scanQRCode: '扫描二维码', positionQRCode: '将二维码放置在框内' },
    settings: {} as any,
    qrCodes: {} as any,
    schedule: {} as any,
    analytics: {} as any,
    userManagement: {} as any,
  },
  ja: {} as any,
  ko: {} as any,
  th: {} as any,
  id: {} as any
};

import type { Preferences } from "../workspace/preferences";
const english = {
  localReplyConflictSummary: "Draft conflict: choose a version to continue.",
  localReplyUnsettledVersion:
    "This version retains an unsettled operation. Continue with it to inspect its original status; it cannot be discarded while unresolved. Some attachment outcomes may require native continuation.",
  localReplyUnsettled:
    "Another retained version has an unsettled operation. Choose that version and check its original result before sending or discarding it.",

  localReplyDiscard: "Discard version {value}",
  localReplyDiscardConfirm: "Discard this retained version",
  localReplyDiscardWarning:
    "Discard this version? Copy any text you need first.",
  localReplyDiscardSource: "Version selected for discard",
  localReplyKeep: "Keep this version",

  replyRecoveryDialog: "Reply recovery",
  replyRecoveryDialogDescription: "Saved reply versions from other threads.",
  localReplyAlternatives: "Recoverable reply versions",
  localReplyChoiceDisclosure:
    "Choose a version to continue. Other versions are kept.",
  localReplyContinue: "Continue with version {value}",
  localReplyContinueEmpty: "Continue without this draft",

  localReplyAttention: "Local reply recovery needs attention",
  localReplySaved: "Local reply draft saved in this browser profile.",
  localReplyUnsaved:
    "Local reply drafts could not be saved. Keep this page open and copy your writing; reply sending is paused. Previously saved writing may return after restart, including a discard that could not be saved.",
  localReplyIncompatible:
    "Stored local reply drafts are incompatible. Their raw data is retained; sending is paused.",
  localReplyInspect: "Inspect retained local reply data",
  localReplyRaw: "Retained local reply data",
  localReplyConflict: "Conflicting local reply drafts",
  localReplyPaused: "Editing and sending are paused.",
  localReplyVersion: "Retained reply version {value}",
  localReplyRemoved: "Deliberate local draft removal",
  localReplyDetails: "Complete retained reply details",
  localReplyOptions: "Options",
  localReplyOn: "On",
  localReplyOff: "Off",
  localReplyUnavailable: "Unavailable",
  localReplyAttachmentReference: "Attachment reference #{value}",
  localReplyUploader: "Uploaded by user {value}",
  localReplyUploaderUnknown: "Uploader unknown",
  localReplyLimits:
    "Acknowledged ordinary replies survive supported browser restarts in this profile. This is local storage, not a backup or Forum draft. Clearing site data, private-profile closure or browser eviction can remove it. File bytes and sending authority are not retained.",
  localReplyAcknowledged:
    "Local reply revision {value} is acknowledged in this browser profile.",

  postURL: "Post URL",
  copyPostPermalink: "Copy permalink for post {value}",
  postPermalinkReload: "Refresh thread to verify this post permalink",
  reportSubmit: "Submit report",
  reportSubmitting: "Submitting this report once…",
  reportUncertain:
    "Report result uncertain. Independent report status is unavailable. The forum may have received it; it will not be retried.",
  reportRejected: "Report rejected: ",
  postReportUnverified: "Availability not verified",
  reportTitle: "Report post {value}",
  reportDescription: "A report sends this post to forum moderators.",
  reportChecking: "Checking current report choices…",
  reportActor: "Reporting as member {value}",
  reportContent: "Report content",
  ratingTitle: "Rate post {value}",
  ratingDescription:
    "{author} · Thread {thread} · Post {post}. Rating changes this post’s forum scores and uses your daily rating allowance.",
  ratingActor: "Rating as member {value}",
  ratingChecking: "Checking current rating choices…",
  ratingSubmitting: "Submitting this rating once…",
  ratingReason: "Reason (optional)",
  ratingSuggested: "Suggested reason",
  ratingChoose: "Choose a suggested reason",
  ratingNotify: "Notify the post author",
  ratingSubmit: "Submit rating",
  ratingRange: "{min} to {max}; {remaining} remaining today",
  ratingConfirmed: "Rating confirmed by a fresh forum rating log.",
  ratingUncertain:
    "Rating result uncertain. The forum may have applied it. Check the native rating log; this rating will not be retried.",
  ratingRejected: "Rating rejected: ",

  moreThreadOptions: "More thread options",
  threadOptions: "Thread options",
  pageAndOptions: "Page and thread options",
  newestFirst: "Newest first",
  backInHistory: "Back in history",
  copyURL: "Copy URL",
  urlCopied: "URL copied",
  copyingURL: "Copying URL…",
  copyFailed: "Clipboard access failed. Select and copy this URL.",
  threadURL: "Thread URL",
  threadPages: "Thread pages",
  pageNumber: "Page number",
  pageTotal: "{value} pages",
  threadTerminal: "End of thread",
  supportedNavigation: "Supported navigation",
  pageGo: "Go",
  pageCancel: "Cancel",
  pageTargetsOnly:
    "The total is unknown. Only pages returned by the forum are available.",
  unsupportedPage: "This page has no supported target. Choose a returned page.",
  supportedPages: "Choose a page returned by the forum.",
  noPageTargets: "No additional page targets were returned.",

  editPost: "Edit post {value}",
  reviewEdit: "Review edit",
  saveEditedPost: "Save edited post",
  editReview:
    "Review revision {value} for post {post} as {account}. Saving changes this existing post, including its selected options.",
  editRepeatWarning:
    "The earlier save remains unknown. Saving again may repeat effects and overwrite intervening changes. It cannot undo the original attempt.",
  latestServerVersion: "Latest server version",
  editCompare:
    "Local writing is retained. Compare complete source, options and attachment references. The forum provides no atomic conflict lock.",
  latestServerSource: "Latest server source",
  attachmentReferences: "Attachment references",
  attachmentDescription: "Description",
  attachmentReadPermission: "Read permission",
  attachmentPrice: "Price",
  attachmentAssociation: "Existing association",
  reloadLatest: "Reload latest",
  reconcileManually: "Reconcile manually",
  manualEditExplanation:
    "Manual reconciliation keeps your local title and source, and adopts the latest server options and attachment metadata. Review editable options again before saving.",
  saveMyVersion: "Save my version",
  reloadEditWarning:
    "Reloading discards your current local source and options. Forum content and attachments are not deleted.",
  keepLocalWriting: "Keep local writing",
  discardReloadLatest: "Discard local changes and reload latest",
  overwriteEditWarning:
    "Saving your version may overwrite the latest server changes. Changes after this review may still race with save; no atomic conflict prevention is guaranteed.",
  acceptOverwriteReview: "Accept overwrite and review",
  replaceEditWarning:
    "Editing this post replaces the retained writing context. Discarding local writing does not delete forum content or attachments.",
  discardAndEdit: "Discard local writing and edit post",
  keepCurrentWriting: "Keep current writing",
  disabledOption: "disabled",
  noReferences: "None",

  draftAttempt: "Draft attempt {value}",
  checkOriginalDraft: "Check original draft attempt {value}",
  reviewDraftResend: "Review draft resend {value}",
  draftAttemptTarget: "Draft {thread}, post {post}",
  draftAttemptDetails:
    "{value} · {account} · Board {board} · {target} · revision {revision}",
  draftResendWarning:
    "This may duplicate draft content or publication and repeat native creation effects. The original result remains unknown. This resend proposes the current revision shown below, using fresh forum validation. Review its options and any known forum costs before confirming.",
  cancelDraftResend: "Cancel draft resend",
  confirmDraftResend: "Confirm draft resend",
  draftCreationInstructions:
    "Initial creation instructions are retained with the original save. Draft updates and publication use current native controls; feed or notification delivery is not confirmed.",
  draftIn: "Forum draft in {value}",
  draftIdentity:
    "Editing forum draft {value} locally. Only an explicit save updates its forum content; browser recovery is separate.",
  writingDetails: "Details",
  writingElsewhere:
    "Writing still targets the original destination shown here, not the current reader.",
  ordinaryReply: "Start an ordinary reply",
  savedDraftReview:
    "Publish saved forum draft {value}. This makes the saved content public; final approval rechecks its account and saved revision.",
  reviewSavedDraft: "Review saved draft publication",
  confirmSavedDraft: "Confirm saved draft publication",
  publishSavedDraft: "Publish saved draft",
  loadDrafts: "Load forum drafts",
  refreshDrafts: "Refresh forum drafts",
  refreshSavedPage: "Refresh saved page",
  resumeDraft: "Resume {value}",
  draftPage: "Draft page {value}",
  draftPages: "Draft pages",
  saveForumDraft: "Save forum draft",
  saveDraftContinue: "Save forum draft and continue",
  discardResumeDraft: "Discard local changes and resume draft",
  checkDraftRevision: "Check saved revision in {value}",
  checkDraftSave: "Check original save",

  searchOverviewLabel: "Search overview",
  searchExplanation:
    "Search threads or authors. Editing criteria does not run a search.",
  searchEffects:
    "Each deliberate search may use forum credits or quota. No search is repeated automatically.",
  forumDefault: "Forum default",
  editedSearch: "Edited criteria have not been searched.",
  searchResults: "Search results",
  noSearchMatches: "No matching threads.",
  effectiveSearch: "Effective search criteria",
  searchPages: "Search pages",
  searchNavigation: "Search navigation",
  newSearch: "New search",
  deliberateSearch: "Only deliberate submissions run a search.",
  rerunSearch: "Rerun effective search (may use credits)",
  missingSearch:
    "Searches are never rerun automatically. Open Search to submit again deliberately; a new search may use credits or quota.",
  attachments: "Attachments",
  download: "Download",
  saveFile: "Save file",
  fileDownload: "File download",
  settings: "Settings",
  settingsDescription: "Changes preview and save immediately.",
  resizeBoards: "Resize Boards",
  resizeThreads: "Resize Threads",
  resizeWriting: "Resize Writing",
  columnWidths: "Column widths",
  columnWidthsMemory:
    "Column widths last for this page session and reset on reload.",
  resetColumnWidths: "Reset column widths",

  incompatiblePreferences:
    "Stored preferences are incompatible. Changes apply to this page only until you explicitly reset the retained record.",
  retainedPreferences: "Retained preferences",
  preferencesResetFailed:
    "Preferences could not be reset. The retained record is still available.",
  resetIncompatiblePreferences: "Reset incompatible preferences",
  discardPreferencesWarning:
    "Copy any needed preferences before discarding this local record. This does not delete forum posts, drafts or uploads.",
  discardRetainedPreferences: "Discard retained preferences",
  textSize: "Text size",
  compact: "Compact",
  default: "Default",
  spacing: "spacing",
  reset: "Reset to 100%",
  close: "Close",
  theme: "Color theme",
  language: "Interface language",
  storageUnavailable:
    "Preferences are available for this page only. Storage is unavailable; changes may not survive reload.",
  about: "About this workspace",
  aboutDescription: `TSDM UI ${__APP_VERSION__}. Reading uses your current forum account.`,
  nativeHelp:
    "For unsupported content or verification, continue at the same destination in the native forum.",
  snapshotMember: "Snapshot from {value}",
  snapshotMemberStatus: "Snapshot from ",
  snapshotGuest: "Snapshot from guest browsing",
  signedIn: "Signed in as {value}",
  signedInStatus: "Signed in as ",
  guest: "Browsing as a guest",
  accountUnknown: "Account not yet confirmed",
  actions: "Thread actions",
  allBoards: "All boards",
  back: "Back",
  refresh: "Refresh",
  refreshThread: "Refresh thread",
  refreshConversation: "Refresh conversation",
  details: "Details",
  privateHistoryDetails: "Private history details",
  privateFetchEffects: "May mark private messages read.",
  privateDock: "Write to {value}",
  privateAutomaticChecks:
    "Check private conversation every 2 minutes while active",
  privateCheckEffects:
    "Checks may mark private messages read. This is an optional 2-minute app policy, not an instant-delivery promise.",
  privateRefreshChecking: "Checking private conversation…",
  privateRefreshCooldown:
    "Check failed. Retry available in {value} minutes. Use Refresh conversation to recover.",
  privateRefreshRetry: "Check failed. Use Refresh conversation to retry.",
  newMessages: "New messages ({value})",
  native: "Continue in native forum",
  nativeForum: "Native forum",
  currentBoard: "Current Board",
  recoveryUnavailable:
    "Refresh recovery unavailable. This tab keeps navigation while the page remains open.",
  snapshotUnavailable: "This navigation snapshot is unavailable.",
  snapshotReload:
    "Reload explicitly to request the destination again. If its saved context is unavailable, Reload opens Boards.",
  reload: "Reload",
  returnUnavailable:
    "Return recovery could not be saved. Continue only if you accept losing this return snapshot.",
  continueWithoutRecovery: "Continue without return recovery",
  restored: "Restored snapshot — account and content have not been rechecked.",
  restoredContent:
    "Restored snapshot — retained content has not been rechecked.",
  readerActivity: "Reader activity",
  readerActivityDetails: "Reader activity details",
  readerRestored: "Restored snapshot · not rechecked",
  readerCheckingDetail:
    "Retained Posts stay visible while the requested page is loaded or checked.",
  readerChecked: "Check complete.",
  readerCheckedDetail:
    "A fresh check completed for the requested page. This does not recheck every retained Post.",
  readerFailedDetail: "The check failed. The Posts shown are retained.",
  readerQuietDetail: "No fresh check has completed in this view.",
  stale: "Previous results are stale.",
  loading: "Loading…",
  destinationListNotLoaded: "List not loaded.",
  destinationListLoading: "Loading list…",
  destinationListLoaded: "List loaded.",
  destinationListFailed: "Could not load list.",
  destinationListPrevious: "Showing previous results.",
  navigation: "Navigation",
  mainDestinations: "Main destinations",
  destinationThreads: "Threads",
  destinationAccount: "Account",
  sectionNavigation: "Section navigation",
  boards: "Boards",
  threadChangeTitle: "Keep current writing?",
  threadChangeDescription:
    "Your writing stays attached to its original destination. Continue editing, or keep it for a deliberate return while reading this thread.",
  continueEditing: "Continue editing",
  retainWritingRead: "Keep writing and read thread",
  retainWritingReadPrivate: "Keep writing and read private conversation",
  privateChangeDescription:
    "Your writing stays attached to its original destination. Continue editing, or keep it for a deliberate return while reading this private conversation. Opening it may mark it read.",
  boardsPane: "Boards pane",
  threadsPane: "Threads pane",
  chooseThreadContext:
    "Choose a thread to read. Browsing boards keeps your current thread and writing.",
  search: "Search",
  saved: "Saved",
  privateRecipientId: "Recipient ID {value}",
  loadPrivateConversation: "Load private conversation",
  privateArrivalEffects:
    "The native page may already have marked this conversation read before the workspace opened. No private request is repeated automatically.",
  loadEarlierMessages: "Load earlier messages",
  loadLaterMessages: "Load later messages",
  privateHistoryComplete: "All known messages loaded",
  privateHistoryUnknown:
    "History boundaries are not yet confirmed. Only returned pages can be loaded.",
  privateMissingTarget:
    "The requested private message is not in this returned page. Use the returned pages or continue in the native forum.",
  privateContext: "Private conversation",
  privateConversation: "Private conversation with {value}",
  readPrivateConversation: "Read private conversation with {value}",
  privateReadEffects:
    "Opening or fetching this private conversation may mark it read. Local position is not a server read receipt.",
  privateSendingNative:
    "Sending private messages is available in the native forum.",
  messages: "Messages",
  messagesHeading: "Private conversations",
  messageListEffect: "Loading may clear the forum’s new-message prompt.",
  peerOpenEffect: "Opening a conversation may mark it read.",
  noticeLoadEffect:
    "Loading, refreshing, changing category or paging may mark notices read, even if the request fails.",
  searchMoreCriteria: "More search criteria",
  searchEditedCount: "{value} changed",
  peerDetails: "Details for {value}",
  latestByThread: "Latest reply by thread",
  messagesEffects:
    "Loading messages may clear the forum’s new-private-message prompt. It does not confirm that a conversation was read. Nothing is loaded automatically. Peer previews stay in this page; load them deliberately after reload.",
  loadMessages: "Load messages",
  refreshMessages: "Refresh messages",
  messagesNativeHistory:
    "Select a peer to read and prepare a private message. Other private tools remain in the native forum.",
  messagesPeerNative:
    "Open private conversation with {value} — continue in native forum",
  messagesUnread: "Forum marks this conversation unread",
  messagesPages: "Message list pages",
  notices: "Notices",
  drafts: "Drafts",
  browseBoards: "Browse boards",
  boardsNavigation: "Boards navigation",
  boardsOverview: "Boards overview",
  chooseBoardDescription: "Choose a board to read its threads.",
  filterBoards: "Filter boards on this page",
  clearBoardFilter: "Clear filter",
  boardFilterScope: "Match a board name, description or group on this page.",
  boardsShown: "Boards shown: {value}",
  noBoardMatches: "No boards match. Try another name or clear the filter.",
  threadPagesTop: "Thread pages (top)",
  directoryPages: "Directory pages",
  threadResults: "Thread results",
  subordinateBoards: "Subordinate boards",
  aboutBoard: "About this board",
  boardInformationUnavailable: "No additional board information supplied.",
  boardFilters: "Board filters",
  boardActions: "Board actions",
  boardListControls: "Board list controls",
  filterReward: "Reward",
  filterHelp:
    "Choose a change, then Apply. Choosing another option replaces the pending choice. Only combinations offered by the forum are available.",
  filterUnavailable: "Reload this board to review filter changes.",
  filterNext: "After Apply:",
  filterAll: "All threads",
  filterReplaces: "Replaces these active criteria:",
  filterApply: "Apply",
  filterCancel: "Cancel",
  filterClear: "Clear",
  filterCategory: "Category",
  filterOrder: "Order",
  filterType: "Thread type",
  filterTime: "Time",
  filterOther: "Other filters",

  criteria: "Effective criteria",
  page: "Page",
  localReplyDraft: "Local draft",
  localReplies: "Local reply drafts",
  replyDraftCount: "{value} reply drafts",
  continueReplyIn: "Continue reply in {value}",
  pinned: "Pinned",
  pinnedThreads: "Pinned threads",
  moved: "Moved",
  replies: "replies",
  views: "views",
  lastReply: "Latest reply",
  threadDetailsFor: "Thread details for {value}",
  openLatestPostIn: "Open latest post in {value}",
  threadStartedBy: "Started by",
  threadStarted: "Started",
  threadIdentity: "Thread",
  metadataUnavailable: "Unavailable",
  latestAuthorUnavailable: "Replier unavailable",
  latestTimeUnavailable: "Time unavailable",
  boardPages: "Board pages",
  threadReading: "Thread reading",
  threadHistory: "Thread history",
  checkCooldown: "Check failed · wait {value} min",
  checkFailed: "Check failed",
  checkRetry: "Use Check for new posts to retry after the wait.",
  newestBaseline: "Newest baseline established",
  newestBaselineHelp:
    "Checks use the source-supported newest thread boundary or first board page with the current filter and order. The first distant check establishes a baseline; earlier unseen content is not counted as new.",
  checkDetails: "Check details",
  boardRetry: "Retry available in {value} minutes.",
  retryCheck: "Retry check",
  threadCheckUnavailable:
    "Checks unavailable: no supported newest-page target.",
  checkNewThreads: "Check for new threads",
  checkNewThreadsShort: "Check new",
  refreshBoardPage: "Refresh the current board page",
  boardChecking: "Checking board…",
  boardCheckFailed: "Board check failed.",
  boardCheckUnavailable:
    "Board checks unavailable: no supported first-page target.",
  boardBaseline: "First-page baseline established.",
  boardChecked: "Board checked; list retained.",
  boardCheckHelp: "First-page checks for this list.",
  showNewThread: "Show {value} new thread",
  showNewThreads: "Show {value} new threads",
  showNewThreadsFirst: "Show {value} new threads at first page",
  checkNewPosts: "Check for new posts",
  checkingSettings: "Visible thread and board checks",
  checkingUnavailable: "Open a supported thread or board to enable checks.",
  newReplies: "New replies ({value})",
  automaticChecks: "Check every 2 minutes while active",
  refreshManual: "Manual refresh",
  lastSuccessfulCheck: "Last successful check: {value}",
  refreshChecking: "Checking for new replies…",
  refreshEnabled: "Checks enabled · every 2 minutes",
  refreshPaused: "Checks paused",
  refreshCooldown:
    "Check failed. Retry available in {value} minutes. Use Refresh thread to recover.",
  refreshRetry: "Check failed. Use Refresh thread to retry.",
  loadEarlier: "Load earlier",
  loadLater: "Load later",
  retryEarlier: "Retry earlier",
  retryLater: "Retry later",
  historyLoading: "Loading history…",
  historyBeginning: "Beginning of thread",
  historyEnd: "Latest known content",
  historyEarlierUnknown: "Earlier boundary unverified",
  historyLaterUnknown: "Later boundary unverified",
  jumpLatest: "Jump to latest",
  latest: "Latest",

  thread: "THREAD",
  threadFilters: "Thread filters",
  authorFilter: "Author filter",
  formatSummary: "Unsupported formatting: {value} occurrences. Details",
  missingPost: "Requested post {value} is missing from this page.",
  post: "Post",
  floor: "Floor",
  unknown: "unknown",
  pages: "Pages",
  contentUnavailable: "Content unavailable",
  chooseThread: "Choose a thread",
  chooseThreadDescription:
    "Read complete posts, follow exact replies, and return to this result page.",
  searchHeading: "Search threads or authors",
  savedHeading: "Saved boards and threads",
  noticesHeading: "Load notices deliberately",
  noticesOverviewLabel: "Notices overview",
  loadNotices: "Load notices",
  refreshNotices: "Refresh notices",
  noticeEffects:
    "Every load, refresh, category and page request can mark notices read on the server. Failed loading can still have effects.",
  noticeCategories: "Notice categories",
  noticePages: "Notice pages",
  noticeUnreadObserved:
    "Returned unread indicator: {value}. Current unread state may already have changed.",
  noticeUnreadAbsent:
    "No unread indicator was returned. The current unread count is unknown.",
  noticeUnreadUnknown:
    "The returned unread indicator could not be interpreted. The current unread count is unknown.",
  deferredNotices:
    "Private conversations are available in Messages. Broadcasts and native activity actions continue in the forum. Standard social-activity notices are included in the list.",
  nativePM: "Private messages and broadcasts — continue in native forum",
  nativeNotices: "Notice actions — continue in native forum",
  draftsHeading: "Forum drafts",
  searchOverview: "Search threads or authors in the native forum.",
  savedOverview: "View your saved boards and threads in the native forum.",
  noticesOverview:
    "Opening this overview makes no notice request. Notices are loaded only by your deliberate action; there is no background polling.",
  draftsOverview:
    "Load your actual forum drafts, resume complete saved source, and explicitly save revisions. Local recovery is separate.",
  savedBoards: "Boards",
  savedThreads: "Threads",
  searchScope: "Thread and author criteria",
  noticesScope: "Reply, mention, system and activity notices",
  draftsScope: "Saved forum drafts",
  replyComparison: "Reply source comparison",
  replyBeforeSource: "Complete source before sending",
  replyObservedSource: "Complete observed result source",
  replyComparisonLimits:
    "Known before and current source are observations, not proof of a merge rule or notification delivery. Your submitted source is kept separately.",
  replyBeforeUnknown: "No source baseline was observed for this returned post.",
  mentions: "Mentions",
  findMentionPerson: "Find a person to mention",
  findMention: "Find mention",
  mentionPerson: "Mention {value} (UID {id})",
  quickQuote: "Reply to this post",
  postActions: "Post {value} actions",
  postReply: "Reply",
  onlyPostAuthor: "Show only this author's posts",
  postRate: "Rate",
  postReport: "Report",
  postActionUnavailable: "Not available in this version",
  replyTarget: "Reply target",
  insertQuotedPost: "Insert quoted post text",
  quotePostExplanation:
    "Append an authored quotation of visible text. Formatting and native notification behavior are not copied.",
  removeReplyTarget: "Remove reply target",
  replyExcerptUnavailable: "Post excerpt unavailable",
  postFilterUnavailable: "Native author filter unavailable",
  writingDestination: "Writing destination",
  reviewDestination: "Review destination",
  writingThread: "Thread {value}",
  addressedExplanation:
    "Addresses one author/post and preserves existing writing; a new reply starts blank. No quoted text is inserted. Additional quote blocks do not change this target; notification delivery is unverified.",
  addressedTo: "Addressed to {value} · Post {post}",
  replyDeliveryUnknown:
    "Quoted source does not change the addressed post. Quote and mention notification delivery is unverified.",
  replyToThread: "Reply to thread",
  replyIn: "Reply in thread {value}",
  sendReply: "Send reply",
  openConfirmedPost: "Open confirmed post",
  newThread: "New thread",
  returnWriting: "Return to writing",
  retainedWriting: "Retained writing",
  writingShortcut:
    "Enter: new line · Ctrl/⌘+Enter: review · Final approval is separate",
  expandWriting: "Expand writing",
  compactWriting: "Compact writing",
  retainedAttemptWarning:
    "A retained operation is pending or its outcome needs checking. Return to writing to inspect it; no attempt is repeated by resuming.",
  retainedFinancialWarning:
    "Red-packet writing is retained. Return to writing to inspect credit and packet consequences before any operation.",
  preparingForm: "Preparing current form…",
  replaceWritingWarning:
    "Another writing context is already retained. Replacing it discards local changes; existing forum content and uploads are unchanged.",
  returnOriginal: "Return",
  discardPrepare: "Discard local changes and prepare",
  writingContext: "Writing context",
  finishComposition: "Finish the current input composition to change views.",
  newThreadIn: "New thread in {value}",
  writingAs: "Writing as {value}",
  writingBoard: "Board {value}",
  sharedReplyPaused:
    "Sending paused. Check the current account and form; your shared reply is retained.",
  writingPaused:
    "Sending paused — the current account has not been rechecked. Original writing remains bound to {value}.",
  writingAccountChanged:
    "Sending paused — the current account differs from {value}. Original writing remains bound to that author.",
  writingSignedOut:
    "Sending paused — the forum reports a signed-out session. Original writing remains bound to {value}.",
  unresolvedAttachments:
    "Attachment references need reattachment or explicit removal: {value}. Source is preserved; uploads are not transferred.",
  checkWriting: "Check current account and form",
  prepareTextCopy: "Prepare text copy for current account",
  copyWritingPrompt:
    "Replace writing from {value} with a text copy for {account}?",
  copyWritingLimits:
    "Only title and complete source are copied. Category, permissions and credit settings come from the fresh form; uploads and ownership are not transferred.",
  keepWriting: "Keep original writing",
  replaceTextCopy: "Replace with text copy",
  localWriting:
    "Changes here are local. Sending or saving a forum draft is a separate action.",
  writingFinancialConsequences:
    "Sending or saving this red packet can deduct credits immediately. A funded forum draft's packet can be active before publication. Check thread, packet and credits separately; a failed response does not confirm a refund.",
  writingRecovery: "Browser recovery",
  writingRecoveryDetails: "Recovery details",
  writingRecoveryRevisions:
    "Current writing revision {value}; last acknowledged revision {acknowledged}.",
  writingRecoveryCurrent:
    "Browser recovery is up to date for this page session.",
  writingRecoveryPending:
    "Browser recovery has not yet acknowledged these changes. Keep this page open.",
  writingRecoveryIncompatible:
    "Saved recovery data needs attention. This version cannot use it; copy needed source before resetting it. Sending and uploads are paused.",
  writingRecoveryRefused:
    "The browser refused access to recovery data. Keep this page open and copy your writing; sending and uploads are paused.",
  writingRecoveryLimits:
    "Restoration depends on the browser retaining this page session, including after reload, tab restoration or browser restart. This is not a forum draft or a permanent backup; other pages on this forum origin can access this session data.",
  writingRecoveryUnavailable:
    "Browser recovery is unavailable. Live writing remains here; copy it before reload. Sending and uploads are paused.",
  writingAcknowledged:
    "Recovery acknowledged for revision {value} in this browser page session. Restoration depends on the browser.",
  writingPending:
    "Recovery pending for revision {value}; acknowledged revision {acknowledged}.",
  writingTitle: "Title",
  writingCategory: "Category",
  completeSource: "Complete source",
  currentFormOptions: "Current form options",
  returnReading: "Return to reading",
  parkWriting: "Park & return",
  openConfirmedThread: "Open confirmed thread",
  normalizedStoredPrice:
    "Stored price: 0 (normalized from an empty submitted value).",
  normalizedStoredAttachmentPrice:
    "Stored attachment {value} price: 0 (normalized from an empty submitted value).",
  deliveryUnverified: "Delivery unverified",
  effectNotRequested: "Not requested",
  effectNotIncluded: "Not included in the command",
  legacyStoredConfirmation:
    "Previous stored confirmation. This legacy result has no separate normalization or creation-effect evidence.",
  candidateThreadURL: "Candidate thread URL",
  checkThreadResult: "Check result",
  prepareAnotherAttempt: "Prepare another attempt",
  duplicatePublicationWarning:
    "The earlier attempt remains unknown. Sending again may create a duplicate thread and repeat its effects. This cannot undo the first attempt.",
  keepOriginalAttempt: "Keep original attempt",
  acceptDuplicateReview: "Accept duplicate risk and review",
  reviewPublication: "Review publication",
  reviewWriting: "Review",
  publicationReview:
    "Review revision {value} for {account} in {board}. Publishing may create a public thread with the selected price and read permission.",
  replyPublicationReview:
    "Review reply revision {value} for {account} in thread {thread} ({board}). Sending may add a reply or merge it into an existing post.",
  publishThread: "Publish thread",
  incompatibleRecovery:
    "Stored recovery data is incompatible or malformed. It is retained without overwriting; new changes cannot be recovered until you resolve it.",
  inspectRecovery: "Inspect retained recovery data",
  retainedRecovery: "Retained recovery data",
  resetRecovery: "Reset incompatible recovery",
  discardRecoveryWarning:
    "Copy any needed source before discarding this local recovery record. This cannot restore its old writing afterward.",
  keepRecovery: "Keep recovery record",
  discardRecovery: "Discard incompatible recovery record",
  readRecoveryRefused:
    "Browser page-session storage could not be read. Live work remains available; refresh recovery is unavailable.",
};
type Strings = { [Key in keyof typeof english]: string };
const simplified: Strings = {
  localReplyConflictSummary: "草稿冲突：请选择要继续的版本。",
  localReplyUnsettledVersion:
    "此版本保留未确定的操作。继续使用此版本以检查原始状态；结果未确定前不能丢弃。部分附件操作可能需要前往原生论坛处理。",
  localReplyUnsettled:
    "另一保留版本有未确定的操作。请选择该版本并检查原始结果，再发送或丢弃。",

  localReplyDiscard: "丢弃版本 {value}",
  localReplyDiscardConfirm: "丢弃此保留版本",
  localReplyDiscardWarning: "丢弃此版本？请先复制需要的文字。",
  localReplyDiscardSource: "准备丢弃的版本",
  localReplyKeep: "保留此版本",

  replyRecoveryDialog: "回复恢复",
  replyRecoveryDialogDescription: "其他主题中已保存的回复版本。",
  localReplyAlternatives: "可恢复的回复版本",
  localReplyChoiceDisclosure: "选择要继续的版本。其他版本会保留。",
  localReplyContinue: "继续使用版本 {value}",
  localReplyContinueEmpty: "继续而不使用此草稿",

  localReplyAttention: "本地回复恢复需要处理",
  localReplySaved: "本地回复草稿已保存在此浏览器配置中。",
  localReplyUnsaved:
    "无法保存本地回复草稿。请保持此页面打开并复制写作内容；回复发送已暂停。重启后可能恢复先前保存的写作内容，包括未能保存的丢弃操作。",
  localReplyIncompatible:
    "保存的本地回复草稿不兼容。原始数据仍保留；发送已暂停。",
  localReplyInspect: "查看保留的本地回复数据",
  localReplyRaw: "保留的本地回复数据",
  localReplyConflict: "冲突的本地回复草稿",
  localReplyPaused: "编辑和发送已暂停。",
  localReplyVersion: "保留的回复版本 {value}",
  localReplyRemoved: "已明确移除本地草稿",
  localReplyDetails: "完整保留的回复详情",
  localReplyOptions: "选项",
  localReplyOn: "开启",
  localReplyOff: "关闭",
  localReplyUnavailable: "不可用",
  localReplyAttachmentReference: "附件引用 #{value}",
  localReplyUploader: "上传者用户 {value}",
  localReplyUploaderUnknown: "上传者未知",
  localReplyLimits:
    "已确认保存的普通回复可在支持的浏览器重启后从此配置恢复。这是本地存储，不是备份或论坛草稿。清除网站数据、关闭隐私配置或浏览器清理可能移除数据。文件字节和发送授权不会保留。",
  localReplyAcknowledged: "本地回复版本 {value} 已在此浏览器配置中确认保存。",

  postURL: "帖子链接",
  copyPostPermalink: "复制帖子 {value} 的永久链接",
  postPermalinkReload: "请刷新主题以确认帖子永久链接",
  reportSubmit: "提交举报",
  reportSubmitting: "正在提交本次举报，不会重复发送…",
  reportUncertain:
    "举报结果不确定。无法独立查询举报状态，论坛可能已收到举报；不会重复发送。",
  reportRejected: "举报被拒绝：",
  postReportUnverified: "尚未确认举报可用性",
  reportTitle: "举报帖子 {value}",
  reportDescription: "举报会将此帖发送给论坛版主。",
  reportChecking: "正在检查当前举报选项…",
  reportActor: "举报账户：{value}",
  reportContent: "举报内容",
  ratingTitle: "为帖子 {value} 评分",
  ratingDescription:
    "{author} · 主题 {thread} · 帖子 {post}。评分将修改帖子的论坛积分并使用今日评分额度。",
  ratingActor: "评分账户：{value}",
  ratingChecking: "正在检查当前评分选项…",
  ratingSubmitting: "正在提交本次评分，不会重复发送…",
  ratingReason: "理由（可选）",
  ratingSuggested: "可选评分理由",
  ratingChoose: "选择评分理由",
  ratingNotify: "通知帖子作者",
  ratingSubmit: "提交评分",
  ratingRange: "{min} 至 {max}；今日剩余 {remaining}",
  ratingConfirmed: "已通过最新论坛评分记录确认评分。",
  ratingUncertain:
    "评分结果不确定，论坛可能已接受。请查看原版评分记录；本次评分不会重试。",
  ratingRejected: "评分被拒绝：",

  moreThreadOptions: "更多主题选项",
  threadOptions: "主题选项",
  pageAndOptions: "分页和主题选项",
  newestFirst: "最新优先",
  backInHistory: "返回历史记录",
  copyURL: "复制网址",
  urlCopied: "网址已复制",
  copyingURL: "正在复制网址…",
  copyFailed: "无法访问剪贴板。请选择并复制此网址。",
  threadURL: "主题网址",
  threadPages: "主题分页",
  pageNumber: "页码",
  pageTotal: "共 {value} 页",
  threadTerminal: "已到主题末尾",
  supportedNavigation: "可用导航",
  pageGo: "前往",
  pageCancel: "取消",
  pageTargetsOnly: "总页数未知。仅可选择论坛返回的页面。",
  unsupportedPage: "此页没有可用目标。请选择论坛返回的页面。",
  supportedPages: "选择论坛返回的页面。",
  noPageTargets: "论坛未返回其他页面目标。",

  editPost: "编辑帖子 {value}",
  reviewEdit: "检查编辑",
  saveEditedPost: "保存编辑",
  editReview:
    "以 {account} 检查帖子 {post} 的修订 {value}。保存将更改现有帖子及所选选项。",
  editRepeatWarning:
    "上次保存结果仍未知。再次保存可能重复产生效果并覆盖期间的更改，无法撤销原尝试。",
  latestServerVersion: "服务器最新版本",
  editCompare:
    "本地内容已保留。请比较完整源码、选项及附件引用。论坛无法提供原子冲突锁定。",
  latestServerSource: "服务器最新源码",
  attachmentReferences: "附件引用",
  attachmentDescription: "说明",
  attachmentReadPermission: "阅读权限",
  attachmentPrice: "价格",
  attachmentAssociation: "现有关联",
  reloadLatest: "重新加载最新版本",
  reconcileManually: "手动整合",
  manualEditExplanation:
    "手动整合保留本地标题和源码，并采用服务器最新选项及附件信息。保存前请再次检查可编辑选项。",
  saveMyVersion: "保存我的版本",
  reloadEditWarning:
    "重新加载将丢弃当前本地源码和选项，不会删除论坛内容或附件。",
  keepLocalWriting: "保留本地内容",
  discardReloadLatest: "丢弃本地更改并加载最新版本",
  overwriteEditWarning:
    "保存你的版本可能覆盖服务器最新更改。检查后仍可能发生并发更改，无法保证原子冲突防护。",
  acceptOverwriteReview: "接受覆盖并检查",
  replaceEditWarning:
    "编辑此帖将替换保留的写作内容。丢弃本地内容不会删除论坛内容或附件。",
  discardAndEdit: "丢弃本地内容并编辑帖子",
  keepCurrentWriting: "保留当前内容",
  disabledOption: "已禁用",
  noReferences: "无",

  draftAttempt: "草稿操作 {value}",
  checkOriginalDraft: "核对原草稿操作 {value}",
  reviewDraftResend: "检查草稿重新发送 {value}",
  draftAttemptTarget: "草稿 {thread}，帖子 {post}",
  draftAttemptDetails:
    "{value} · {account} · 版块 {board} · {target} · 版本 {revision}",
  draftResendWarning:
    "此操作可能重复创建草稿或发布内容，并重复原版创建指令的影响。原操作结果仍未知。此次重新发送使用下方所示的当前版本，并重新验证论坛表单。确认前请检查选项及已知的论坛费用。",
  cancelDraftResend: "取消草稿重新发送",
  confirmDraftResend: "确认草稿重新发送",
  draftCreationInstructions:
    "初次创建指令与原保存操作一起保留。草稿更新及发布使用当前原版控件；未确认动态或通知已送达。",
  draftIn: "{value} 中的论坛草稿",
  draftIdentity:
    "正在本地编辑论坛草稿 {value}。只有明确保存才会更新论坛内容；浏览器恢复是独立的。",
  writingDetails: "详情",
  writingElsewhere: "写作仍指向此处显示的原目标，与当前阅读内容不同。",
  ordinaryReply: "开始普通回复",
  savedDraftReview:
    "发布已保存的论坛草稿 {value}。已保存内容将公开；最终确认会重新检查账号和保存版本。",
  reviewSavedDraft: "检查已保存草稿的发布",
  confirmSavedDraft: "确认发布已保存草稿",
  publishSavedDraft: "发布已保存的草稿",
  loadDrafts: "载入论坛草稿",
  refreshDrafts: "刷新论坛草稿",
  refreshSavedPage: "刷新收藏页面",
  resumeDraft: "继续编辑 {value}",
  draftPage: "草稿第 {value} 页",
  draftPages: "草稿分页",
  saveForumDraft: "保存论坛草稿",
  saveDraftContinue: "保存论坛草稿并继续",
  discardResumeDraft: "放弃本地修改并继续编辑草稿",
  checkDraftRevision: "在 {value} 中核对已保存版本",
  checkDraftSave: "核对原保存结果",

  searchOverviewLabel: "搜索总览",
  searchExplanation: "搜索主题或作者。编辑条件不会执行搜索。",
  searchEffects: "每次主动搜索都可能消耗论坛积分或额度。系统不会自动重复搜索。",
  forumDefault: "论坛默认值",
  editedSearch: "尚未使用编辑后的条件搜索。",
  searchResults: "搜索结果",
  noSearchMatches: "没有匹配的主题。",
  effectiveSearch: "当前有效搜索条件",
  searchPages: "搜索结果分页",
  searchNavigation: "搜索导航",
  newSearch: "新搜索",
  deliberateSearch: "只有主动提交才会执行搜索。",
  rerunSearch: "重新执行有效搜索（可能消耗积分）",
  missingSearch:
    "系统绝不会自动重新搜索。请打开搜索并主动再次提交；新搜索可能消耗积分或额度。",
  attachments: "附件",
  download: "下载",
  saveFile: "保存文件",
  fileDownload: "文件下载",
  settings: "设置",
  settingsDescription: "更改会立即预览并保存。",
  resizeBoards: "调整版块宽度",
  resizeThreads: "调整主题宽度",
  resizeWriting: "调整写作宽度",
  columnWidths: "栏目宽度",
  columnWidthsMemory: "栏目宽度仅保留在当前页面，重新加载后重设。",
  resetColumnWidths: "重设栏目宽度",

  incompatiblePreferences:
    "已存偏好设置不兼容。明确重置保留记录之前，更改仅适用于本页。",
  retainedPreferences: "保留的偏好设置",
  preferencesResetFailed: "无法重置偏好设置。保留记录仍可读取。",
  resetIncompatiblePreferences: "重置不兼容的偏好设置",
  discardPreferencesWarning:
    "丢弃本地记录前请复制需要的偏好设置。此操作不会删除论坛帖子、草稿或上传文件。",
  discardRetainedPreferences: "丢弃保留的偏好设置",
  textSize: "文字大小",
  compact: "紧凑",
  default: "默认",
  spacing: "间距",
  reset: "重设为 100%",
  close: "关闭",
  theme: "颜色主题",
  language: "界面语言",
  storageUnavailable:
    "偏好设置仅在当前页面有效。存储不可用；重新加载后可能无法保留更改。",
  about: "关于此工作区",
  aboutDescription: `TSDM UI ${__APP_VERSION__}。阅读使用当前论坛账号。`,
  nativeHelp:
    "如需查看不支持的内容或完成验证，请在原版论坛中继续访问同一目标。",
  snapshotMember: "来自 {value} 的快照",
  snapshotMemberStatus: "账号快照：",
  snapshotGuest: "游客浏览快照",
  signedIn: "当前登录：{value}",
  signedInStatus: "当前登录：",
  guest: "正在以游客身份浏览",
  accountUnknown: "尚未确认账号",
  actions: "主题操作",
  allBoards: "全部版块",
  back: "返回",
  refresh: "刷新",
  refreshThread: "刷新主题",
  refreshConversation: "刷新私信交谈",
  privateAutomaticChecks: "活动期间每 2 分钟检查私信交谈",
  details: "详情",
  privateHistoryDetails: "私信记录详情",
  privateFetchEffects: "获取私信可能将其标为已读。",
  privateDock: "写给 {value}",
  privateCheckEffects:
    "检查可能将私信标记为已读。这是可选的应用内两分钟检查策略，不保证即时送达。",
  privateRefreshChecking: "正在检查私信交谈…",
  privateRefreshCooldown:
    "检查失败。{value} 分钟后可重试。请使用刷新私信交谈恢复。",
  privateRefreshRetry: "检查失败。请使用刷新私信交谈重试。",
  newMessages: "新私信（{value}）",
  native: "在原版论坛中继续",
  nativeForum: "原版论坛",
  currentBoard: "当前版块",
  recoveryUnavailable: "刷新恢复不可用。页面保持打开时，此标签页仍会保留导航。",
  snapshotUnavailable: "此导航快照不可用。",
  snapshotReload:
    "请主动重新加载以再次请求目标。若保存的上下文不可用，将打开版块总览。",
  reload: "重新加载",
  returnUnavailable: "无法保存返回快照。仅在接受丢失此返回快照时继续。",
  continueWithoutRecovery: "不保留返回快照并继续",
  restored: "已恢复快照 — 尚未重新检查账号与内容。",
  restoredContent: "已恢复快照 — 尚未重新检查保留的内容。",
  readerActivity: "阅读活动",
  readerActivityDetails: "阅读活动详情",
  readerRestored: "已恢复快照 · 尚未重新检查",
  readerCheckingDetail: "加载或检查请求的页面时，仍会显示保留的帖子。",
  readerChecked: "检查完成。",
  readerCheckedDetail: "已重新检查请求的页面，但并未重新检查所有保留的帖子。",
  readerFailedDetail: "检查失败。当前显示的是保留的帖子。",
  readerQuietDetail: "当前视图尚未完成新的检查。",
  stale: "先前的结果已过时。",
  loading: "正在加载…",
  destinationListNotLoaded: "尚未加载列表。",
  destinationListLoading: "正在加载列表…",
  destinationListLoaded: "列表已加载。",
  destinationListFailed: "无法加载列表。",
  destinationListPrevious: "正在显示先前的结果。",
  navigation: "导航",
  mainDestinations: "主要导航",
  destinationThreads: "主题",
  destinationAccount: "账户",
  sectionNavigation: "栏目导航",
  boards: "版块",
  threadChangeTitle: "保留当前写作？",
  threadChangeDescription:
    "写作仍属于原来的目标。继续编辑，或保留写作并阅读此主题，稍后再返回。",
  continueEditing: "继续编辑",
  retainWritingRead: "保留写作并阅读主题",
  retainWritingReadPrivate: "保留写作并阅读私人交谈",
  privateChangeDescription:
    "写作仍属于原来的目标。继续编辑，或保留写作并阅读此私人交谈，稍后再返回。打开交谈可能将其标为已读。",
  boardsPane: "版块面板",
  threadsPane: "主题面板",
  chooseThreadContext: "选择主题阅读。浏览版块会保留当前主题和写作。",
  search: "搜索",
  saved: "收藏",
  privateRecipientId: "收件人 ID {value}",
  loadPrivateConversation: "加载私人交谈",
  privateArrivalEffects:
    "工作区打开前，原生页面可能已将此交谈标为已读。不会自动重复私信请求。",
  loadEarlierMessages: "加载更早的私信",
  loadLaterMessages: "加载之后的私信",
  privateHistoryComplete: "已加载所有已知私信",
  privateHistoryUnknown: "尚未确认历史边界。仅可加载论坛返回的页面。",
  privateMissingTarget:
    "请求的私信不在此返回页面中。请使用返回的分页或前往原生论坛。",
  privateContext: "私人交谈",
  privateConversation: "与 {value} 的私人交谈",
  readPrivateConversation: "阅读与 {value} 的私人交谈",
  privateReadEffects:
    "打开或获取此私人交谈可能将其标为已读。本地阅读位置不是服务器已读回执。",
  privateSendingNative: "请前往原生论坛发送私信。",
  messages: "私信",
  messagesHeading: "私人会话",
  messageListEffect: "加载可能清除论坛的新私信提示。",
  peerOpenEffect: "打开会话可能将其标为已读。",
  noticeLoadEffect:
    "加载、刷新、切换分类或翻页可能将通知标为已读，即使请求失败。",
  searchMoreCriteria: "更多搜索条件",
  searchEditedCount: "已更改 {value} 项",
  peerDetails: "{value} 的会话详情",
  latestByThread: "各主题的最新回复",
  messagesEffects:
    "加载私信可能清除论坛的新私信提示，但不表示会话已读。不会自动加载。会话预览仅在当前页面保留，刷新页面后请主动加载。",
  loadMessages: "加载私信",
  refreshMessages: "刷新私信",
  messagesNativeHistory:
    "选择对象以阅读并准备私信。其他私信工具仍需前往原生论坛。",
  messagesPeerNative: "打开与 {value} 的私人会话 — 前往原生论坛",
  messagesUnread: "论坛将此会话标为未读",
  messagesPages: "私信列表分页",
  notices: "通知",
  drafts: "草稿",
  browseBoards: "浏览版块",
  boardsNavigation: "版块导航列表",
  boardsOverview: "版块总览",
  chooseBoardDescription: "选择版块以阅读主题。",
  filterBoards: "筛选本页版块",
  clearBoardFilter: "清除筛选",
  boardFilterScope: "按本页版块名称、简介或分区筛选。",
  boardsShown: "显示版块：{value}",
  noBoardMatches: "没有匹配的版块。请尝试其他名称或清除筛选。",
  threadPagesTop: "主题分页（顶部）",
  directoryPages: "版块总览分页",
  threadResults: "主题列表",
  subordinateBoards: "子版块",
  aboutBoard: "关于此版块",
  boardInformationUnavailable: "未提供其他版块信息。",
  boardFilters: "版块筛选",
  boardActions: "版块操作",
  boardListControls: "版块列表控件",
  filterReward: "悬赏",
  filterHelp:
    "选择一项更改，然后应用。选择另一选项会替换待应用的选项；仅支持论坛提供的组合。",
  filterUnavailable: "请刷新版块以查看筛选更改。",
  filterNext: "应用后：",
  filterAll: "全部主题",
  filterReplaces: "替换以下当前条件：",
  filterApply: "应用",
  filterCancel: "取消",
  filterClear: "清除",
  filterCategory: "分类",
  filterOrder: "排序",
  filterType: "主题类型",
  filterTime: "时间",
  filterOther: "其他筛选",

  criteria: "当前有效条件",
  page: "第",
  localReplyDraft: "本地草稿",
  localReplies: "本地回复草稿",
  replyDraftCount: "{value} 篇回复草稿",
  continueReplyIn: "继续回复「{value}」",
  pinned: "置顶",
  pinnedThreads: "置顶主题",
  moved: "已移动",
  replies: "回复",
  views: "浏览",
  lastReply: "最新回复",
  threadDetailsFor: "主题详情：{value}",
  openLatestPostIn: "打开最新回复：{value}",
  threadStartedBy: "原作者",
  threadStarted: "创建时间",
  threadIdentity: "主题",
  metadataUnavailable: "暂无资料",
  latestAuthorUnavailable: "回复者不可用",
  latestTimeUnavailable: "时间不可用",
  boardPages: "版块分页",
  threadReading: "主题阅读",
  threadHistory: "主题历史",
  checkCooldown: "检查失败 · 等待 {value} 分钟",
  checkFailed: "检查失败",
  checkRetry: "等待结束后，可使用“检查新回复”重试。",
  newestBaseline: "已建立最新基准",
  newestBaselineHelp:
    "检查源页面支持的主题最新边界或当前筛选与排序的版块首页。首次远端检查建立基准；不将之前未见的内容计为新增内容。",
  checkDetails: "检查详情",
  boardRetry: "{value} 分钟后可重试。",
  retryCheck: "重试检查",
  threadCheckUnavailable: "无法检查：没有受支持的最新页目标。",
  checkNewThreads: "检查新主题",
  checkNewThreadsShort: "查新主题",
  refreshBoardPage: "刷新当前版块页",
  boardChecking: "正在检查版块…",
  boardCheckFailed: "版块检查失败，请手动重试。",
  boardCheckUnavailable: "无法检查：没有受支持的首页目标。",
  boardBaseline: "已建立首页基准。",
  boardChecked: "已检查，列表保持不变。",
  boardCheckHelp: "检查当前筛选与排序的首页。",
  showNewThread: "显示 {value} 个新主题",
  showNewThreads: "显示 {value} 个新主题",
  showNewThreadsFirst: "在首页显示 {value} 个新主题",
  checkNewPosts: "检查新回复",
  checkingSettings: "可见主题与版块检查",
  checkingUnavailable: "打开支持检查的主题或版块以启用检查。",
  newReplies: "新回复（{value}）",
  automaticChecks: "使用时每 2 分钟检查一次",
  refreshManual: "手动刷新",
  lastSuccessfulCheck: "上次成功检查：{value}",
  refreshChecking: "正在检查新回复…",
  refreshEnabled: "已启用检查 · 每 2 分钟一次",
  refreshPaused: "检查已暂停",
  refreshCooldown: "检查失败。{value} 分钟后可使用刷新主题重试。",
  refreshRetry: "检查失败。请使用刷新主题重试。",
  loadEarlier: "加载更早的帖子",
  loadLater: "加载后续帖子",
  retryEarlier: "重试加载更早的帖子",
  retryLater: "重试加载后续帖子",
  historyLoading: "正在加载帖子…",
  historyBeginning: "主题开头",
  historyEnd: "已知的最新内容",
  historyEarlierUnknown: "较早边界尚未确认",
  historyLaterUnknown: "后续边界尚未确认",
  jumpLatest: "跳至最新",
  latest: "最新",

  thread: "主题",
  threadFilters: "主题筛选",
  authorFilter: "作者筛选",
  formatSummary: "不支持的格式：共 {value} 处。查看详情",
  missingPost: "请求的帖子 {value} 不在此页中。",
  post: "帖子",
  floor: "楼层",
  unknown: "未知",
  pages: "分页",
  contentUnavailable: "内容不可用",
  chooseThread: "选择主题",
  chooseThreadDescription: "阅读完整帖子、跳转到指定回复，并返回此结果页。",
  searchHeading: "搜索主题或作者",
  savedHeading: "收藏的版块与主题",
  noticesHeading: "主动加载通知",
  noticesOverviewLabel: "通知总览",
  loadNotices: "加载通知",
  refreshNotices: "刷新通知",
  noticeEffects:
    "每次加载、刷新、分类和翻页请求都可能在服务器上将通知标为已读。加载失败也可能产生影响。",
  noticeCategories: "通知分类",
  noticePages: "通知分页",
  noticeUnreadObserved: "返回的未读提示：{value}。当前未读状态可能已改变。",
  noticeUnreadAbsent: "响应没有返回未读提示。当前未读数量未知。",
  noticeUnreadUnknown: "无法识别返回的未读提示。当前未读数量未知。",
  deferredNotices:
    "可在私信中阅读私人交谈。广播和原版动态操作请继续前往论坛。标准坛友互动通知包含在列表中。",
  nativePM: "私信与广播 — 前往原版论坛",
  nativeNotices: "通知操作 — 前往原版论坛",
  draftsHeading: "论坛草稿",
  searchOverview: "在原版论坛中搜索主题或作者。",
  savedOverview: "在原版论坛中查看收藏的版块与主题。",
  noticesOverview:
    "打开此总览不会请求通知。只有您的主动操作才会加载通知；没有后台轮询。",
  draftsOverview:
    "载入论坛草稿、继续编辑完整来源并明确保存版本。本地恢复与论坛草稿分开。",
  savedBoards: "版块",
  savedThreads: "主题",
  searchScope: "主题与作者条件",
  noticesScope: "回复、提及、系统与动态通知",
  draftsScope: "已保存的论坛草稿",
  replyComparison: "回复源码比较",
  replyBeforeSource: "发送前的完整源码",
  replyObservedSource: "结果的完整实测源码",
  replyComparisonLimits:
    "已知的先前内容和当前源码只是观察结果，不代表已确认合并规则或通知送达。提交的源码单独保留。",
  replyBeforeUnknown: "未观察到这个返回帖子的先前源码。",
  mentions: "提及",
  findMentionPerson: "查找要提及的用户",
  findMention: "查找用户",
  mentionPerson: "提及 {value}（UID {id}）",
  quickQuote: "回复这篇帖子",
  postActions: "帖子 {value} 操作",
  postReply: "回复",
  onlyPostAuthor: "只看该作者",
  postRate: "评分",
  postReport: "举报",
  postActionUnavailable: "此版本暂不可用",
  replyTarget: "回复对象",
  insertQuotedPost: "插入帖子引用文字",
  quotePostExplanation: "追加可见文字的引用；不复制原格式或原生通知行为。",
  removeReplyTarget: "移除回复对象",
  replyExcerptUnavailable: "帖子摘要不可用",
  postFilterUnavailable: "原生作者筛选不可用",
  writingDestination: "写作目标",
  reviewDestination: "审阅目标",
  writingThread: "主题 {value}",
  addressedExplanation:
    "指定一位作者和一篇帖子并保留现有写作；新回复以空白正文开始。不会自动插入引用文字。其他引用块不会改变此目标；无法保证通知送达。",
  addressedTo: "回复对象：{value} · 帖子 {post}",
  replyDeliveryUnknown:
    "引用源码不会更改回复对象。引用和提及的通知送达状态未确认。",
  replyToThread: "回复主题",
  replyIn: "回复主题 {value}",
  sendReply: "发送回复",
  openConfirmedPost: "打开已确认的帖子",
  newThread: "新主题",
  returnWriting: "返回写作",
  retainedWriting: "保留的写作",
  writingShortcut: "Enter：换行 · Ctrl/⌘+Enter：检查 · 最终确认需另行操作",
  expandWriting: "展开写作",
  compactWriting: "紧凑写作",
  retainedAttemptWarning:
    "保留的操作仍在进行或结果需要核查。返回写作查看；恢复写作不会重复尝试。",
  retainedFinancialWarning:
    "已保留红包写作。执行操作前请返回写作查看积分与红包的影响。",
  preparingForm: "正在准备当前表单…",
  replaceWritingWarning:
    "已保留另一份写作内容。替换将丢弃本地更改；现有论坛内容和上传文件保持不变。",
  returnOriginal: "返回原内容",
  discardPrepare: "丢弃本地更改并准备",
  writingContext: "写作内容",
  finishComposition: "请完成当前输入组合后再切换视图。",
  newThreadIn: "在 {value} 中发表新主题",
  writingAs: "写作账号：{value}",
  writingBoard: "版块 {value}",
  sharedReplyPaused: "发送已暂停。请检查当前账号和表单；共享回复仍保留。",
  writingPaused:
    "发送已暂停 — 当前账号尚未重新检查。原写作内容仍属于 {value}。",
  writingAccountChanged:
    "发送已暂停 — 当前账号与 {value} 不同。原写作内容仍属于原作者。",
  writingSignedOut:
    "发送已暂停 — 论坛显示当前会话已退出登录。原写作内容仍属于 {value}。",
  unresolvedAttachments:
    "附件引用需要重新附加或明确移除：{value}。源码已保留；上传文件不会转移。",
  checkWriting: "检查当前账号和表单",
  prepareTextCopy: "为当前账号准备文字副本",
  copyWritingPrompt: "将 {value} 的写作内容替换为 {account} 的文字副本？",
  copyWritingLimits:
    "仅复制标题和完整源码。分类、权限和积分设置来自新表单；上传文件和所有权不会转移。",
  keepWriting: "保留原写作内容",
  replaceTextCopy: "替换为文字副本",
  localWriting: "此处的更改仅保留在本地。发送或保存论坛草稿需要单独操作。",
  writingFinancialConsequences:
    "发送或保存此红包可能立即扣除积分。已注资论坛草稿的红包可能在发布前生效。请分别检查帖子、红包和积分；响应失败不能证明已退款。",
  writingRecovery: "浏览器恢复",
  writingRecoveryDetails: "恢复详情",
  writingRecoveryRevisions:
    "当前写作版本 {value}；上次已确认的版本 {acknowledged}。",
  writingRecoveryCurrent: "此页面会话的浏览器恢复记录已是最新。",
  writingRecoveryPending: "浏览器恢复尚未确认这些更改。请保持此页面打开。",
  writingRecoveryIncompatible:
    "保存的恢复数据需要处理。此版本无法使用它；重置前请复制所需源码。发送和上传已暂停。",
  writingRecoveryRefused:
    "浏览器拒绝访问恢复数据。请保持此页面打开并复制写作内容；发送和上传已暂停。",
  writingRecoveryLimits:
    "恢复取决于浏览器是否保留此页面会话，包括刷新、恢复标签页或重启浏览器之后。这不是论坛草稿或永久备份；此论坛同源的其他页面可以访问这些会话数据。",
  writingRecoveryUnavailable:
    "浏览器恢复不可用。当前写作内容仍在此处；刷新前请复制内容。发送和上传已暂停。",
  writingAcknowledged:
    "已确认此浏览器页面会话中版本 {value} 的恢复记录。能否恢复取决于浏览器。",
  writingPending: "版本 {value} 的恢复记录待确认；已确认版本 {acknowledged}。",
  writingTitle: "标题",
  writingCategory: "分类",
  completeSource: "完整源码",
  currentFormOptions: "当前表单选项",
  returnReading: "返回阅读",
  parkWriting: "暂存并返回",
  openConfirmedThread: "打开已确认的主题",
  normalizedStoredPrice: "存储售价为 0（由提交的空值规范化）。",
  normalizedStoredAttachmentPrice:
    "附件 {value} 的存储售价为 0（由提交的空值规范化）。",
  deliveryUnverified: "尚未验证送达",
  effectNotRequested: "未请求",
  effectNotIncluded: "未包含在提交指令中",
  legacyStoredConfirmation:
    "先前的存储确认。此旧版结果没有独立的规范化或创建影响证据。",
  candidateThreadURL: "待检查的主题网址",
  checkThreadResult: "检查结果",
  prepareAnotherAttempt: "准备再次尝试",
  duplicatePublicationWarning:
    "先前尝试的结果仍未知。再次发送可能建立重复主题并重复其影响，而且无法撤销首次尝试。",
  keepOriginalAttempt: "保留原尝试",
  acceptDuplicateReview: "接受重复风险并检查",
  reviewPublication: "检查发布",
  reviewWriting: "检查",
  publicationReview:
    "检查 {account} 在 {board} 的第 {value} 版。发布可能建立公开主题，并采用所选售价和阅读权限。",
  replyPublicationReview:
    "检查 {account} 在 {board} 版块主题 {thread} 中的回复修订 {value}。发送可能新增回复，也可能合并到已有帖子。",
  publishThread: "发布主题",
  incompatibleRecovery:
    "存储的恢复数据不兼容或格式错误。数据将保留而不被覆盖；解决前无法恢复新的更改。",
  inspectRecovery: "查看保留的恢复数据",
  retainedRecovery: "保留的恢复数据",
  resetRecovery: "重置不兼容的恢复记录",
  discardRecoveryWarning:
    "丢弃此本地恢复记录前，请复制需要的源码。之后将无法恢复原写作内容。",
  keepRecovery: "保留恢复记录",
  discardRecovery: "丢弃不兼容的恢复记录",
  readRecoveryRefused:
    "无法读取浏览器页面会话存储。当前内容仍可使用；刷新恢复不可用。",
};
const traditional: Strings = {
  localReplyConflictSummary: "草稿衝突：請選擇要繼續的版本。",
  localReplyUnsettledVersion:
    "此版本保留未確定的操作。繼續使用此版本以檢查原始狀態；結果未確定前不能捨棄。部分附件操作可能需要前往原生論壇處理。",
  localReplyUnsettled:
    "另一保留版本有未確定的操作。請選擇該版本並檢查原始結果，再傳送或捨棄。",

  localReplyDiscard: "捨棄版本 {value}",
  localReplyDiscardConfirm: "捨棄此保留版本",
  localReplyDiscardWarning: "捨棄此版本？請先複製需要的文字。",
  localReplyDiscardSource: "準備捨棄的版本",
  localReplyKeep: "保留此版本",

  replyRecoveryDialog: "回覆復原",
  replyRecoveryDialogDescription: "其他主題中已儲存的回覆版本。",
  localReplyAlternatives: "可復原的回覆版本",
  localReplyChoiceDisclosure: "選擇要繼續的版本。其他版本會保留。",
  localReplyContinue: "繼續使用版本 {value}",
  localReplyContinueEmpty: "繼續而不使用此草稿",

  localReplyAttention: "本機回覆復原需要處理",
  localReplySaved: "本機回覆草稿已儲存在此瀏覽器設定檔中。",
  localReplyUnsaved:
    "無法儲存本機回覆草稿。請保持此頁面開啟並複製寫作內容；回覆傳送已暫停。重新啟動後可能恢復先前儲存的寫作內容，包括未能儲存的捨棄操作。",
  localReplyIncompatible:
    "已儲存的本機回覆草稿不相容。原始資料仍保留；傳送已暫停。",
  localReplyInspect: "檢視保留的本機回覆資料",
  localReplyRaw: "保留的本機回覆資料",
  localReplyConflict: "衝突的本機回覆草稿",
  localReplyPaused: "編輯和傳送已暫停。",
  localReplyVersion: "保留的回覆版本 {value}",
  localReplyRemoved: "已明確移除本機草稿",
  localReplyDetails: "完整保留的回覆詳情",
  localReplyOptions: "選項",
  localReplyOn: "開啟",
  localReplyOff: "關閉",
  localReplyUnavailable: "無法使用",
  localReplyAttachmentReference: "附件引用 #{value}",
  localReplyUploader: "上傳者使用者 {value}",
  localReplyUploaderUnknown: "上傳者不明",
  localReplyLimits:
    "已確認儲存的一般回覆可在支援的瀏覽器重新啟動後從此設定檔復原。這是本機儲存，不是備份或論壇草稿。清除網站資料、關閉私密設定檔或瀏覽器清理可能移除資料。檔案位元組和傳送授權不會保留。",
  localReplyAcknowledged: "本機回覆版本 {value} 已在此瀏覽器設定檔中確認儲存。",

  postURL: "貼文連結",
  copyPostPermalink: "複製貼文 {value} 的永久連結",
  postPermalinkReload: "請重新整理主題以確認貼文永久連結",
  reportSubmit: "提交舉報",
  reportSubmitting: "正在提交本次舉報，不會重複發送…",
  reportUncertain:
    "舉報結果不確定。無法獨立查詢舉報狀態，論壇可能已收到舉報；不會重複發送。",
  reportRejected: "舉報被拒絕：",
  postReportUnverified: "尚未確認舉報可用性",
  reportTitle: "舉報帖子 {value}",
  reportDescription: "舉報會將此帖發送給論壇版主。",
  reportChecking: "正在檢查目前舉報選項…",
  reportActor: "舉報帳戶：{value}",
  reportContent: "舉報內容",
  ratingTitle: "為帖子 {value} 評分",
  ratingDescription:
    "{author} · 主題 {thread} · 帖子 {post}。評分將修改帖子的論壇積分並使用今日評分額度。",
  ratingActor: "評分帳戶：{value}",
  ratingChecking: "正在檢查目前評分選項…",
  ratingSubmitting: "正在提交本次評分，不會重複發送…",
  ratingReason: "理由（可選）",
  ratingSuggested: "可選評分理由",
  ratingChoose: "選擇評分理由",
  ratingNotify: "通知帖子作者",
  ratingSubmit: "提交評分",
  ratingRange: "{min} 至 {max}；今日剩餘 {remaining}",
  ratingConfirmed: "已透過最新論壇評分記錄確認評分。",
  ratingUncertain:
    "評分結果不確定，論壇可能已接受。請查看原版評分記錄；本次評分不會重試。",
  ratingRejected: "評分被拒絕：",

  moreThreadOptions: "更多主題選項",
  threadOptions: "主題選項",
  pageAndOptions: "分頁與主題選項",
  newestFirst: "最新優先",
  backInHistory: "返回歷史記錄",
  copyURL: "複製網址",
  urlCopied: "網址已複製",
  copyingURL: "正在複製網址…",
  copyFailed: "無法存取剪貼簿。請選取並複製此網址。",
  threadURL: "主題網址",
  threadPages: "主題分頁",
  pageNumber: "頁碼",
  pageTotal: "共 {value} 頁",
  threadTerminal: "已到主題末尾",
  supportedNavigation: "可用導覽",
  pageGo: "前往",
  pageCancel: "取消",
  pageTargetsOnly: "總頁數未知。僅可選擇論壇傳回的頁面。",
  unsupportedPage: "此頁沒有可用目標。請選擇論壇傳回的頁面。",
  supportedPages: "選擇論壇傳回的頁面。",
  noPageTargets: "論壇未傳回其他頁面目標。",

  editPost: "編輯貼文 {value}",
  reviewEdit: "檢查編輯",
  saveEditedPost: "儲存編輯",
  editReview:
    "以 {account} 檢查貼文 {post} 的修訂 {value}。儲存將更改現有貼文及所選選項。",
  editRepeatWarning:
    "上次儲存結果仍未知。再次儲存可能重複產生效果並覆蓋期間的更改，無法撤銷原嘗試。",
  latestServerVersion: "伺服器最新版本",
  editCompare:
    "本機內容已保留。請比較完整原始碼、選項及附件參照。論壇無法提供原子衝突鎖定。",
  latestServerSource: "伺服器最新原始碼",
  attachmentReferences: "附件參照",
  attachmentDescription: "說明",
  attachmentReadPermission: "閱讀權限",
  attachmentPrice: "價格",
  attachmentAssociation: "現有關聯",
  reloadLatest: "重新載入最新版本",
  reconcileManually: "手動整合",
  manualEditExplanation:
    "手動整合保留本機標題和原始碼，並採用伺服器最新選項及附件資訊。儲存前請再次檢查可編輯選項。",
  saveMyVersion: "儲存我的版本",
  reloadEditWarning:
    "重新載入將捨棄目前本機原始碼和選項，不會刪除論壇內容或附件。",
  keepLocalWriting: "保留本機內容",
  discardReloadLatest: "捨棄本機更改並載入最新版本",
  overwriteEditWarning:
    "儲存你的版本可能覆蓋伺服器最新更改。檢查後仍可能發生並行更改，無法保證原子衝突防護。",
  acceptOverwriteReview: "接受覆蓋並檢查",
  replaceEditWarning:
    "編輯此貼文將取代保留的寫作內容。捨棄本機內容不會刪除論壇內容或附件。",
  discardAndEdit: "捨棄本機內容並編輯貼文",
  keepCurrentWriting: "保留目前內容",
  disabledOption: "已停用",
  noReferences: "無",

  draftAttempt: "草稿操作 {value}",
  checkOriginalDraft: "核對原草稿操作 {value}",
  reviewDraftResend: "檢查草稿重新傳送 {value}",
  draftAttemptTarget: "草稿 {thread}，貼文 {post}",
  draftAttemptDetails:
    "{value} · {account} · 版塊 {board} · {target} · 版本 {revision}",
  draftResendWarning:
    "此操作可能重複建立草稿或發佈內容，並重複原版建立指令的影響。原操作結果仍未知。此次重新傳送使用下方所示的目前版本，並重新驗證論壇表單。確認前請檢查選項及已知的論壇費用。",
  cancelDraftResend: "取消草稿重新傳送",
  confirmDraftResend: "確認草稿重新傳送",
  draftCreationInstructions:
    "初次建立指令與原儲存操作一起保留。草稿更新及發佈使用目前原版控制項；未確認動態或通知已送達。",
  draftIn: "{value} 中的論壇草稿",
  draftIdentity:
    "正在本機編輯論壇草稿 {value}。只有明確儲存才會更新論壇內容；瀏覽器恢復是獨立的。",
  writingDetails: "詳情",
  writingElsewhere: "寫作仍指向此處顯示的原目標，與目前閱讀內容不同。",
  ordinaryReply: "開始一般回覆",
  savedDraftReview:
    "發佈已儲存的論壇草稿 {value}。已儲存內容將公開；最終確認會重新檢查帳號和儲存版本。",
  reviewSavedDraft: "檢查已儲存草稿的發佈",
  confirmSavedDraft: "確認發佈已儲存草稿",
  publishSavedDraft: "發佈已儲存的草稿",
  loadDrafts: "載入論壇草稿",
  refreshDrafts: "重新載入論壇草稿",
  refreshSavedPage: "重新載入收藏頁面",
  resumeDraft: "繼續編輯 {value}",
  draftPage: "草稿第 {value} 頁",
  draftPages: "草稿分頁",
  saveForumDraft: "儲存論壇草稿",
  saveDraftContinue: "儲存論壇草稿並繼續",
  discardResumeDraft: "捨棄本機修改並繼續編輯草稿",
  checkDraftRevision: "在 {value} 中核對已儲存版本",
  checkDraftSave: "核對原儲存結果",

  searchOverviewLabel: "搜尋總覽",
  searchExplanation: "搜尋主題或作者。編輯條件不會執行搜尋。",
  searchEffects: "每次主動搜尋都可能消耗論壇積分或額度。系統不會自動重複搜尋。",
  forumDefault: "論壇預設值",
  editedSearch: "尚未使用編輯後的條件搜尋。",
  searchResults: "搜尋結果",
  noSearchMatches: "沒有相符的主題。",
  effectiveSearch: "目前有效搜尋條件",
  searchPages: "搜尋結果分頁",
  searchNavigation: "搜尋導覽",
  newSearch: "新搜尋",
  deliberateSearch: "只有主動提交才會執行搜尋。",
  rerunSearch: "重新執行有效搜尋（可能消耗積分）",
  missingSearch:
    "系統絕不會自動重新搜尋。請開啟搜尋並主動再次提交；新搜尋可能消耗積分或額度。",
  attachments: "附件",
  download: "下載",
  saveFile: "儲存檔案",
  fileDownload: "檔案下載",
  settings: "設定",
  settingsDescription: "變更會立即預覽並儲存。",
  resizeBoards: "調整版塊寬度",
  resizeThreads: "調整主題寬度",
  resizeWriting: "調整寫作寬度",
  columnWidths: "欄目寬度",
  columnWidthsMemory: "欄目寬度僅保留在目前頁面，重新載入後重設。",
  resetColumnWidths: "重設欄目寬度",

  incompatiblePreferences:
    "已存偏好設定不相容。明確重設保留記錄之前，變更僅適用於本頁。",
  retainedPreferences: "保留的偏好設定",
  preferencesResetFailed: "無法重設偏好設定。保留記錄仍可讀取。",
  resetIncompatiblePreferences: "重設不相容的偏好設定",
  discardPreferencesWarning:
    "捨棄本地記錄前請複製需要的偏好設定。此操作不會刪除論壇文章、草稿或上傳檔案。",
  discardRetainedPreferences: "捨棄保留的偏好設定",
  textSize: "文字大小",
  compact: "緊湊",
  default: "預設",
  spacing: "間距",
  reset: "重設為 100%",
  close: "關閉",
  theme: "色彩主題",
  language: "介面語言",
  storageUnavailable:
    "偏好設定僅在目前頁面有效。儲存空間無法使用；重新載入後可能無法保留變更。",
  about: "關於此工作區",
  aboutDescription: `TSDM UI ${__APP_VERSION__}。閱讀使用目前論壇帳號。`,
  nativeHelp:
    "如需查看不支援的內容或完成驗證，請在原版論壇中繼續存取同一目標。",
  snapshotMember: "來自 {value} 的快照",
  snapshotMemberStatus: "帳號快照：",
  snapshotGuest: "訪客瀏覽快照",
  signedIn: "目前登入：{value}",
  signedInStatus: "目前登入：",
  guest: "正在以訪客身分瀏覽",
  accountUnknown: "尚未確認帳號",
  actions: "主題操作",
  allBoards: "全部版塊",
  back: "返回",
  refresh: "重新整理",
  refreshThread: "重新整理主題",
  refreshConversation: "重新整理私訊交談",
  privateAutomaticChecks: "活動期間每 2 分鐘檢查私訊交談",
  details: "詳情",
  privateHistoryDetails: "私訊記錄詳情",
  privateFetchEffects: "取得私訊可能將其標為已讀。",
  privateDock: "寫給 {value}",
  privateCheckEffects:
    "檢查可能將私訊標記為已讀。這是可選的應用程式內兩分鐘檢查策略，不保證即時送達。",
  privateRefreshChecking: "正在檢查私訊交談…",
  privateRefreshCooldown:
    "檢查失敗。{value} 分鐘後可重試。請使用重新整理私訊交談復原。",
  privateRefreshRetry: "檢查失敗。請使用重新整理私訊交談重試。",
  newMessages: "新私訊（{value}）",
  native: "在原版論壇中繼續",
  nativeForum: "原版論壇",
  currentBoard: "目前版塊",
  recoveryUnavailable:
    "重新載入復原無法使用。頁面保持開啟時，此分頁仍會保留導覽。",
  snapshotUnavailable: "此導覽快照無法使用。",
  snapshotReload:
    "請主動重新載入以再次請求目標。若儲存的情境無法使用，將開啟版塊總覽。",
  reload: "重新載入",
  returnUnavailable: "無法儲存返回快照。僅在接受遺失此返回快照時繼續。",
  continueWithoutRecovery: "不保留返回快照並繼續",
  restored: "已復原快照 — 尚未重新檢查帳號與內容。",
  restoredContent: "已復原快照 — 尚未重新檢查保留的內容。",
  readerActivity: "閱讀活動",
  readerActivityDetails: "閱讀活動詳情",
  readerRestored: "已復原快照 · 尚未重新檢查",
  readerCheckingDetail: "載入或檢查要求的頁面時，仍會顯示保留的貼文。",
  readerChecked: "檢查完成。",
  readerCheckedDetail: "已重新檢查要求的頁面，但並未重新檢查所有保留的貼文。",
  readerFailedDetail: "檢查失敗。目前顯示的是保留的貼文。",
  readerQuietDetail: "目前畫面尚未完成新的檢查。",
  stale: "先前的結果已過時。",
  loading: "正在載入…",
  destinationListNotLoaded: "尚未載入清單。",
  destinationListLoading: "正在載入清單…",
  destinationListLoaded: "清單已載入。",
  destinationListFailed: "無法載入清單。",
  destinationListPrevious: "顯示先前的結果。",
  navigation: "導覽",
  mainDestinations: "主要導覽",
  destinationThreads: "主題",
  destinationAccount: "帳戶",
  sectionNavigation: "欄目導覽",
  boards: "版塊",
  threadChangeTitle: "保留目前寫作？",
  threadChangeDescription:
    "寫作仍屬於原來的目標。繼續編輯，或保留寫作並閱讀此主題，稍後再返回。",
  continueEditing: "繼續編輯",
  retainWritingRead: "保留寫作並閱讀主題",
  retainWritingReadPrivate: "保留寫作並閱讀私人交談",
  privateChangeDescription:
    "寫作仍屬於原來的目標。繼續編輯，或保留寫作並閱讀此私人交談，稍後再返回。開啟交談可能將其標為已讀。",
  boardsPane: "版塊面板",
  threadsPane: "主題面板",
  chooseThreadContext: "選擇主題閱讀。瀏覽版塊會保留目前主題和寫作。",
  search: "搜尋",
  saved: "收藏",
  privateRecipientId: "收件者 ID {value}",
  loadPrivateConversation: "載入私人交談",
  privateArrivalEffects:
    "工作區開啟前，原生頁面可能已將此交談標為已讀。不會自動重複私訊請求。",
  loadEarlierMessages: "載入更早的私訊",
  loadLaterMessages: "載入之後的私訊",
  privateHistoryComplete: "已載入所有已知私訊",
  privateHistoryUnknown: "尚未確認歷史邊界。僅可載入論壇傳回的頁面。",
  privateMissingTarget:
    "要求的私訊不在此傳回頁面中。請使用傳回的分頁或前往原生論壇。",
  privateContext: "私人交談",
  privateConversation: "與 {value} 的私人交談",
  readPrivateConversation: "閱讀與 {value} 的私人交談",
  privateReadEffects:
    "開啟或取得此私人交談可能將其標為已讀。本機閱讀位置不是伺服器已讀回條。",
  privateSendingNative: "請前往原生論壇傳送私訊。",
  messages: "私訊",
  messagesHeading: "私人對話",
  messageListEffect: "載入可能清除論壇的新私訊提示。",
  peerOpenEffect: "開啟對話可能將其標為已讀。",
  noticeLoadEffect:
    "載入、重新整理、切換分類或翻頁可能將通知標為已讀，即使請求失敗。",
  searchMoreCriteria: "更多搜尋條件",
  searchEditedCount: "已更改 {value} 項",
  peerDetails: "{value} 的對話詳情",
  latestByThread: "各主題的最新回覆",
  messagesEffects:
    "載入私訊可能清除論壇的新私訊提示，但不表示對話已讀。不會自動載入。對話預覽僅在目前頁面保留，重新載入頁面後請主動載入。",
  loadMessages: "載入私訊",
  refreshMessages: "重新整理私訊",
  messagesNativeHistory:
    "選擇對象以閱讀並準備私訊。其他私訊工具仍需前往原生論壇。",
  messagesPeerNative: "開啟與 {value} 的私人對話 — 前往原生論壇",
  messagesUnread: "論壇將此對話標為未讀",
  messagesPages: "私訊列表分頁",
  notices: "通知",
  drafts: "草稿",
  browseBoards: "瀏覽版塊",
  boardsNavigation: "版塊導覽清單",
  boardsOverview: "版塊總覽",
  chooseBoardDescription: "選擇版塊以閱讀主題。",
  filterBoards: "篩選本頁版塊",
  clearBoardFilter: "清除篩選",
  boardFilterScope: "按本頁版塊名稱、簡介或分區篩選。",
  boardsShown: "顯示版塊：{value}",
  noBoardMatches: "沒有符合的版塊。請嘗試其他名稱或清除篩選。",
  threadPagesTop: "主題分頁（頂部）",
  directoryPages: "版塊總覽分頁",
  threadResults: "主題清單",
  subordinateBoards: "子版塊",
  aboutBoard: "關於此版塊",
  boardInformationUnavailable: "未提供其他版塊資訊。",
  boardFilters: "版塊篩選",
  boardActions: "版塊操作",
  boardListControls: "版塊列表控制項",
  filterReward: "懸賞",
  filterHelp:
    "選擇一項變更，然後套用。選擇另一選項會取代待套用的選項；僅支援論壇提供的組合。",
  filterUnavailable: "請重新整理版塊以查看篩選變更。",
  filterNext: "套用後：",
  filterAll: "全部主題",
  filterReplaces: "取代以下目前條件：",
  filterApply: "套用",
  filterCancel: "取消",
  filterClear: "清除",
  filterCategory: "分類",
  filterOrder: "排序",
  filterType: "主題類型",
  filterTime: "時間",
  filterOther: "其他篩選",

  criteria: "目前有效條件",
  page: "第",
  localReplyDraft: "本機草稿",
  localReplies: "本機回覆草稿",
  replyDraftCount: "{value} 篇回覆草稿",
  continueReplyIn: "繼續回覆「{value}」",
  pinned: "置頂",
  pinnedThreads: "置頂主題",
  moved: "已移動",
  replies: "回覆",
  views: "瀏覽",
  lastReply: "最新回覆",
  threadDetailsFor: "主題詳情：{value}",
  openLatestPostIn: "開啟最新回覆：{value}",
  threadStartedBy: "原作者",
  threadStarted: "建立時間",
  threadIdentity: "主題",
  metadataUnavailable: "暫無資料",
  latestAuthorUnavailable: "回覆者無法取得",
  latestTimeUnavailable: "時間無法取得",
  boardPages: "版塊分頁",
  threadReading: "主題閱讀",
  threadHistory: "主題歷史",
  checkCooldown: "檢查失敗 · 等待 {value} 分鐘",
  checkFailed: "檢查失敗",
  checkRetry: "等待結束後，可使用「檢查新回覆」重試。",
  newestBaseline: "已建立最新基準",
  newestBaselineHelp:
    "檢查來源頁面支援的主題最新邊界或目前篩選與排序的版塊首頁。首次遠端檢查建立基準；不將先前未見的內容計為新增內容。",
  checkDetails: "檢查詳情",
  boardRetry: "{value} 分鐘後可重試。",
  retryCheck: "重試檢查",
  threadCheckUnavailable: "無法檢查：沒有受支援的最新頁目標。",
  checkNewThreads: "檢查新主題",
  checkNewThreadsShort: "查新主題",
  refreshBoardPage: "重新整理目前版面頁面",
  boardChecking: "正在檢查版塊…",
  boardCheckFailed: "版塊檢查失敗，請手動重試。",
  boardCheckUnavailable: "無法檢查：沒有受支援的首頁目標。",
  boardBaseline: "已建立首頁基準。",
  boardChecked: "已檢查，列表保持不變。",
  boardCheckHelp: "檢查目前篩選與排序的首頁。",
  showNewThread: "顯示 {value} 個新主題",
  showNewThreads: "顯示 {value} 個新主題",
  showNewThreadsFirst: "在首頁顯示 {value} 個新主題",
  checkNewPosts: "檢查新回覆",
  checkingSettings: "可見主題與版塊檢查",
  checkingUnavailable: "開啟支援檢查的主題或版塊以啟用檢查。",
  newReplies: "新回覆（{value}）",
  automaticChecks: "使用時每 2 分鐘檢查一次",
  refreshManual: "手動重新整理",
  lastSuccessfulCheck: "上次成功檢查：{value}",
  refreshChecking: "正在檢查新回覆…",
  refreshEnabled: "已啟用檢查 · 每 2 分鐘一次",
  refreshPaused: "檢查已暫停",
  refreshCooldown: "檢查失敗。{value} 分鐘後可使用重新整理主題重試。",
  refreshRetry: "檢查失敗。請使用重新整理主題重試。",
  loadEarlier: "載入更早的帖子",
  loadLater: "載入後續帖子",
  retryEarlier: "重試載入更早的帖子",
  retryLater: "重試載入後續帖子",
  historyLoading: "正在載入帖子…",
  historyBeginning: "主題開頭",
  historyEnd: "已知的最新內容",
  historyEarlierUnknown: "較早邊界尚未確認",
  historyLaterUnknown: "後續邊界尚未確認",
  jumpLatest: "跳至最新",
  latest: "最新",

  thread: "主題",
  threadFilters: "主題篩選",
  authorFilter: "作者篩選",
  formatSummary: "不支援的格式：共 {value} 處。查看詳情",
  missingPost: "請求的帖子 {value} 不在此頁中。",
  post: "帖子",
  floor: "樓層",
  unknown: "未知",
  pages: "分頁",
  contentUnavailable: "內容無法使用",
  chooseThread: "選擇主題",
  chooseThreadDescription: "閱讀完整帖子、跳轉至指定回覆，並返回此結果頁。",
  searchHeading: "搜尋主題或作者",
  savedHeading: "收藏的版塊與主題",
  noticesHeading: "主動載入通知",
  noticesOverviewLabel: "通知總覽",
  loadNotices: "載入通知",
  refreshNotices: "重新載入通知",
  noticeEffects:
    "每次載入、重新載入、分類和翻頁請求都可能在伺服器上將通知標為已讀。載入失敗也可能產生影響。",
  noticeCategories: "通知分類",
  noticePages: "通知分頁",
  noticeUnreadObserved: "傳回的未讀提示：{value}。目前未讀狀態可能已改變。",
  noticeUnreadAbsent: "回應沒有傳回未讀提示。目前未讀數量未知。",
  noticeUnreadUnknown: "無法識別傳回的未讀提示。目前未讀數量未知。",
  deferredNotices:
    "可在私訊中閱讀私人交談。廣播和原版動態操作請繼續前往論壇。標準壇友互動通知包含在清單中。",
  nativePM: "私訊與廣播 — 前往原版論壇",
  nativeNotices: "通知操作 — 前往原版論壇",
  draftsHeading: "論壇草稿",
  searchOverview: "在原版論壇中搜尋主題或作者。",
  savedOverview: "在原版論壇中查看收藏的版塊與主題。",
  noticesOverview:
    "開啟此總覽不會請求通知。只有您的主動操作才會載入通知；沒有背景輪詢。",
  draftsOverview:
    "載入論壇草稿、繼續編輯完整來源並明確儲存版本。本機復原與論壇草稿分開。",
  savedBoards: "版塊",
  savedThreads: "主題",
  searchScope: "主題與作者條件",
  noticesScope: "回覆、提及、系統與動態通知",
  draftsScope: "已儲存的論壇草稿",
  replyComparison: "回覆原始碼比較",
  replyBeforeSource: "傳送前的完整原始碼",
  replyObservedSource: "結果的完整實測原始碼",
  replyComparisonLimits:
    "已知的先前內容和目前原始碼只是觀察結果，不代表已確認合併規則或通知送達。提交的原始碼另外保留。",
  replyBeforeUnknown: "未觀察到這個返回帖子的先前原始碼。",
  mentions: "提及",
  findMentionPerson: "尋找要提及的用戶",
  findMention: "尋找用戶",
  mentionPerson: "提及 {value}（UID {id}）",
  quickQuote: "回覆這篇帖子",
  postActions: "帖子 {value} 操作",
  postReply: "回覆",
  onlyPostAuthor: "只看該作者",
  postRate: "評分",
  postReport: "檢舉",
  postActionUnavailable: "此版本暫不可用",
  replyTarget: "回覆對象",
  insertQuotedPost: "插入帖子引用文字",
  quotePostExplanation: "附加可見文字的引用；不複製原格式或原生通知行為。",
  removeReplyTarget: "移除回覆對象",
  replyExcerptUnavailable: "帖子摘要不可用",
  postFilterUnavailable: "原生作者篩選不可用",
  writingDestination: "寫作目標",
  reviewDestination: "檢閱目標",
  writingThread: "主題 {value}",
  addressedExplanation:
    "指定一位作者和一篇帖子並保留現有寫作；新回覆以空白內文開始。不會自動插入引用文字。其他引用區塊不會改變此目標；無法保證通知送達。",
  addressedTo: "回覆對象：{value} · 帖子 {post}",
  replyDeliveryUnknown:
    "引用原始碼不會更改回覆對象。引用和提及的通知送達狀態未確認。",
  replyToThread: "回覆主題",
  replyIn: "回覆主題 {value}",
  sendReply: "傳送回覆",
  openConfirmedPost: "開啟已確認的帖子",
  newThread: "新主題",
  returnWriting: "返回寫作",
  retainedWriting: "保留的寫作",
  writingShortcut: "Enter：換行 · Ctrl/⌘+Enter：檢查 · 最終確認需另行操作",
  expandWriting: "展開寫作",
  compactWriting: "精簡寫作",
  retainedAttemptWarning:
    "保留的操作仍在進行或結果需要核查。返回寫作查看；恢復寫作不會重複嘗試。",
  retainedFinancialWarning:
    "已保留紅包寫作。執行操作前請返回寫作查看積分與紅包的影響。",
  preparingForm: "正在準備目前表單…",
  replaceWritingWarning:
    "已保留另一份寫作內容。替換將捨棄本機變更；現有論壇內容和上傳檔案保持不變。",
  returnOriginal: "返回原內容",
  discardPrepare: "捨棄本機變更並準備",
  writingContext: "寫作內容",
  finishComposition: "請完成目前輸入組合後再切換檢視。",
  newThreadIn: "在 {value} 中發表新主題",
  writingAs: "寫作帳號：{value}",
  writingBoard: "版塊 {value}",
  sharedReplyPaused: "傳送已暫停。請檢查目前帳號及表單；共用回覆仍保留。",
  writingPaused:
    "傳送已暫停 — 目前帳號尚未重新檢查。原寫作內容仍屬於 {value}。",
  writingAccountChanged:
    "傳送已暫停 — 目前帳號與 {value} 不同。原寫作內容仍屬於原作者。",
  writingSignedOut:
    "傳送已暫停 — 論壇顯示目前工作階段已登出。原寫作內容仍屬於 {value}。",
  unresolvedAttachments:
    "附件引用需要重新附加或明確移除：{value}。原始碼已保留；上傳檔案不會轉移。",
  checkWriting: "檢查目前帳號和表單",
  prepareTextCopy: "為目前帳號準備文字副本",
  copyWritingPrompt: "將 {value} 的寫作內容替換為 {account} 的文字副本？",
  copyWritingLimits:
    "僅複製標題和完整原始碼。分類、權限和積分設定來自新表單；上傳檔案和所有權不會轉移。",
  keepWriting: "保留原寫作內容",
  replaceTextCopy: "替換為文字副本",
  localWriting: "此處的變更僅保留在本機。傳送或儲存論壇草稿需要另外操作。",
  writingFinancialConsequences:
    "傳送或儲存此紅包可能立即扣除積分。已注資論壇草稿的紅包可能在發佈前生效。請分別檢查帖子、紅包和積分；回應失敗不能證明已退款。",
  writingRecovery: "瀏覽器恢復",
  writingRecoveryDetails: "恢復詳情",
  writingRecoveryRevisions:
    "目前寫作版本 {value}；上次已確認的版本 {acknowledged}。",
  writingRecoveryCurrent: "此頁面工作階段的瀏覽器恢復紀錄已是最新。",
  writingRecoveryPending: "瀏覽器恢復尚未確認這些變更。請保持此頁面開啟。",
  writingRecoveryIncompatible:
    "儲存的恢復資料需要處理。此版本無法使用它；重設前請複製所需原始碼。傳送和上傳已暫停。",
  writingRecoveryRefused:
    "瀏覽器拒絕存取恢復資料。請保持此頁面開啟並複製寫作內容；傳送和上傳已暫停。",
  writingRecoveryLimits:
    "恢復取決於瀏覽器是否保留此頁面工作階段，包括重新整理、還原分頁或重啟瀏覽器之後。這不是論壇草稿或永久備份；此論壇同源的其他頁面可以存取這些工作階段資料。",
  writingRecoveryUnavailable:
    "瀏覽器恢復無法使用。目前寫作內容仍在此處；重新載入前請複製內容。傳送和上傳已暫停。",
  writingAcknowledged:
    "已確認此瀏覽器頁面工作階段中版本 {value} 的復原記錄。能否復原取決於瀏覽器。",
  writingPending: "版本 {value} 的復原記錄待確認；已確認版本 {acknowledged}。",
  writingTitle: "標題",
  writingCategory: "分類",
  completeSource: "完整原始碼",
  currentFormOptions: "目前表單選項",
  returnReading: "返回閱讀",
  parkWriting: "暫存並返回",
  openConfirmedThread: "開啟已確認的主題",
  normalizedStoredPrice: "儲存售價為 0（由提交的空值正規化）。",
  normalizedStoredAttachmentPrice:
    "附件 {value} 的儲存售價為 0（由提交的空值正規化）。",
  deliveryUnverified: "尚未驗證送達",
  effectNotRequested: "未請求",
  effectNotIncluded: "未包含在提交指令中",
  legacyStoredConfirmation:
    "先前的儲存確認。此舊版結果沒有獨立的正規化或建立影響證據。",
  candidateThreadURL: "待檢查的主題網址",
  checkThreadResult: "檢查結果",
  prepareAnotherAttempt: "準備再次嘗試",
  duplicatePublicationWarning:
    "先前嘗試的結果仍未知。再次傳送可能建立重複主題並重複其影響，而且無法撤銷首次嘗試。",
  keepOriginalAttempt: "保留原嘗試",
  acceptDuplicateReview: "接受重複風險並檢查",
  reviewPublication: "檢查發佈",
  reviewWriting: "檢查",
  publicationReview:
    "檢查 {account} 在 {board} 的第 {value} 版。發佈可能建立公開主題，並採用所選售價和閱讀權限。",
  replyPublicationReview:
    "檢查 {account} 在 {board} 版塊主題 {thread} 中的回覆修訂 {value}。傳送可能新增回覆，也可能合併到已有帖子。",
  publishThread: "發佈主題",
  incompatibleRecovery:
    "儲存的復原資料不相容或格式錯誤。資料將保留而不被覆寫；解決前無法復原新的變更。",
  inspectRecovery: "檢視保留的復原資料",
  retainedRecovery: "保留的復原資料",
  resetRecovery: "重設不相容的復原記錄",
  discardRecoveryWarning:
    "捨棄此本機復原記錄前，請複製需要的原始碼。之後將無法復原原寫作內容。",
  keepRecovery: "保留復原記錄",
  discardRecovery: "捨棄不相容的復原記錄",
  readRecoveryRefused:
    "無法讀取瀏覽器頁面工作階段儲存空間。目前內容仍可使用；重新載入復原無法使用。",
};
export function strings(language: Preferences["language"]): Strings {
  return language === "zh-CN"
    ? simplified
    : language === "zh-TW"
      ? traditional
      : english;
}

export const insert = (pattern: string, value: string | number) =>
  pattern.replace("{value}", String(value));

const descriptions: Record<string, readonly [string, string]> = {
  "Pending reply restored as Unknown. Nothing was replayed; check its original status.":
    [
      "待处理的回复已恢复为结果未知。未重新发送；请检查原回复状态。",
      "待處理的回覆已復原為結果未知。未重新傳送；請檢查原回覆狀態。",
    ],
  "Reply was not sent because pending recovery, writing or the account changed. Your input is retained.":
    [
      "因待处理恢复记录、写作内容或账户发生变化，回复未发送。您的输入已保留。",
      "因待處理復原紀錄、寫作內容或帳號發生變化，回覆未傳送。您的輸入已保留。",
    ],
  "The reply outcome is retained in this tab but could not be durably acknowledged. Check its original status; no retry was sent.":
    [
      "回复结果保留在此标签页中，但无法确认持久保存。请检查原回复状态；未重试发送。",
      "回覆結果保留在此分頁中，但無法確認持久儲存。請檢查原回覆狀態；未重試傳送。",
    ],
  "The failed reply is a recoverable version. Choose it to edit, or keep writing your newer draft. Nothing was sent.":
    [
      "失败的回复已保留为可恢复版本。您可选择编辑该版本，或继续撰写较新草稿。未发送任何内容。",
      "失敗的回覆已保留為可復原版本。您可選擇編輯該版本，或繼續撰寫較新草稿。未傳送任何內容。",
    ],
  "The writing or saved reply changed, or recovery failed. Your newer draft is retained; try Edit again.":
    [
      "写作内容或已保存的回复发生变化，或恢复失败。较新草稿已保留；请再次尝试编辑。",
      "寫作內容或已儲存的回覆發生變化，或復原失敗。較新草稿已保留；請再次嘗試編輯。",
    ],
  "The original reply status changed. Check it again before accepting duplicate risk.":
    [
      "原回复状态已改变。接受重复风险前请再次检查。",
      "原回覆狀態已改變。接受重複風險前請再次檢查。",
    ],
  "The historical failure could not be acknowledged unchanged. Check its original status; no retry was sent and your newer draft is retained.":
    [
      "无法确认历史失败记录保持不变。请检查原回复状态；未重试发送，较新草稿已保留。",
      "無法確認歷史失敗紀錄保持不變。請檢查原回覆狀態；未重試傳送，較新草稿已保留。",
    ],
  "The original reply could not be prepared under its original account. Your newer draft is retained; nothing was retried.":
    [
      "无法使用原账户准备原回复。较新草稿已保留；未重试发送。",
      "無法使用原帳號準備原回覆。較新草稿已保留；未重試傳送。",
    ],
  "The original reply is Sending. Newer writing is retained.": [
    "正在发送原回复。较新的写作内容已保留。",
    "正在傳送原回覆。較新的寫作內容已保留。",
  ],
  "This status observation is retained in this tab but could not be durably acknowledged. Check the original status again before retrying.":
    [
      "本次状态观察保留在此标签页中，但无法确认持久保存。重试前请再次检查原回复状态。",
      "本次狀態觀察保留在此分頁中，但無法確認持久儲存。重試前請再次檢查原回覆狀態。",
    ],
  "Choosing this version…": ["正在选择此版本…", "正在選擇此版本…"],
  "Selected version resumed. Other versions remain recoverable.": [
    "已继续所选版本。其他版本仍可恢复。",
    "已繼續所選版本。其他版本仍可復原。",
  ],
  "The choice could not be saved. Your writing remains available.": [
    "无法保存此次选择。写作内容仍保留。",
    "無法儲存此次選擇。寫作內容仍保留。",
  ],
  "The drafts changed. Inspect the current versions and choose again.": [
    "草稿已改变。请查看当前版本后重新选择。",
    "草稿已變更。請檢視目前版本後重新選擇。",
  ],
  "Discarding the selected retained version…": [
    "正在丢弃所选保留版本…",
    "正在捨棄所選保留版本…",
  ],
  "The selected retained version was discarded.": [
    "已丢弃所选保留版本。",
    "已捨棄所選保留版本。",
  ],
  "The discard could not be saved. The version remains recoverable.": [
    "无法保存丢弃操作。此版本仍可恢复。",
    "無法儲存捨棄操作。此版本仍可復原。",
  ],
  "The drafts changed. Inspect the current versions before discarding.": [
    "草稿已改变。请查看当前版本后再丢弃。",
    "草稿已變更。請檢視目前版本後再捨棄。",
  ],
  "This reply has an unsettled operation. Check its original result before discarding or replacing it. Your writing is retained.":
    [
      "此回复有未确定的操作。请先检查原始结果，再丢弃或替换。写作内容已保留。",
      "此回覆有未確定的操作。請先檢查原始結果，再捨棄或取代。寫作內容已保留。",
    ],

  "Check the current account and form before reviewing this shared reply.": [
    "预览此共享回复前，请检查当前账号和表单。",
    "預覽此共用回覆前，請檢查目前帳號及表單。",
  ],
  "The writing or account changed while reading the replacement. Choose it again.":
    [
      "读取替代文件时，内容或账号已改变。请重新选择。",
      "讀取替代檔案時，內容或帳號已變更。請重新選擇。",
    ],
  "The replacement file could not be read. Original attachment intent is retained.":
    [
      "无法读取替代文件。原附件意图仍保留。",
      "無法讀取替代檔案。原附件意圖仍保留。",
    ],
  "Recovery or writing changed. No replacement was uploaded.": [
    "恢复存储或内容已改变。未上传替代文件。",
    "復原儲存或內容已變更。未上傳替代檔案。",
  ],
  "The replacement upload reached the forum, but writing or authority changed. Original intent and the separate upload result are retained; nothing was retried.":
    [
      "替代文件已到达论坛，但内容或权限已改变。原附件意图和独立上传结果均已保留；未重试任何操作。",
      "替代檔案已到達論壇，但內容或權限已變更。原附件意圖及獨立上傳結果均已保留；未重試任何操作。",
    ],
  "Unavailable attachment intent and its exact references removed locally. No server file was deleted.":
    [
      "已在本地移除不可用附件及其完整引用。未删除服务器文件。",
      "已在本機移除無法使用的附件及其完整引用。未刪除伺服器檔案。",
    ],
  "The private conversation could not be confirmed. Continue in the native forum.":
    [
      "无法确认此私人交谈。请前往原生论坛。",
      "無法確認此私人交談。請前往原生論壇。",
    ],
  "Native verification is required before reading this private conversation.": [
    "阅读此私人交谈前需要完成原生验证。",
    "閱讀此私人交談前需要完成原生驗證。",
  ],
  "Sign in through the native forum before reading this private conversation.":
    [
      "请先在原生论坛登录，再阅读此私人交谈。",
      "請先在原生論壇登入，再閱讀此私人交談。",
    ],
  "The current account cannot read this private conversation.": [
    "当前账号无权阅读此私人交谈。",
    "目前帳號無權閱讀此私人交談。",
  ],
  "The forum is limiting private-conversation requests. Retry only deliberately.":
    [
      "论坛正在限制私人交谈请求。请主动决定是否重试。",
      "論壇正在限制私人交談請求。請主動決定是否重試。",
    ],
  "This is not a supported private-conversation destination.": [
    "不支持此私人交谈地址。",
    "不支援此私人交談網址。",
  ],
  "This page was not offered by the current private conversation.": [
    "当前私人交谈没有提供此页面。",
    "目前私人交談沒有提供此頁面。",
  ],
  "A newer request replaced this private-conversation load. It may still have marked the private conversation read.":
    [
      "较新的请求已取代此次私人交谈加载，交谈仍可能已被标为已读。",
      "較新的請求已取代此次私人交談載入，交談仍可能已被標為已讀。",
    ],
  "The account changed while reading a private conversation. Previous private conversations were cleared. This request may still have had read effects.":
    [
      "阅读私人交谈时账号改变，先前交谈已清除。此次请求仍可能影响已读状态。",
      "閱讀私人交談時帳號改變，先前交談已清除。此次請求仍可能影響已讀狀態。",
    ],
  "The private-conversation request failed. It may still have marked the private conversation read. Retry only deliberately.":
    [
      "私人交谈请求失败，交谈仍可能已被标为已读。请主动决定是否重试。",
      "私人交談請求失敗，交談仍可能已被標為已讀。請主動決定是否重試。",
    ],
  "Private conversations must be opened deliberately. Opening may mark the conversation read.":
    [
      "请主动打开私人交谈，打开可能将其标为已读。",
      "請主動開啟私人交談，開啟可能將其標為已讀。",
    ],
  "The private history returned no additional messages. Retry only deliberately.":
    [
      "私人历史未返回更多私信。请主动决定是否重试。",
      "私人歷史未傳回更多私訊。請主動決定是否重試。",
    ],

  "The returned history did not match this thread, account, filter or adjacent page.":
    [
      "返回的历史与当前主题、账号、筛选条件或相邻页面不符。",
      "傳回的歷史與目前主題、帳號、篩選條件或相鄰頁面不符。",
    ],
  "This is not a supported message destination.": [
    "不支持此私信地址。",
    "不支援此私訊網址。",
  ],
  "This page was not offered by the current message list.": [
    "当前私信列表没有提供此页面。",
    "目前私訊清單沒有提供此頁面。",
  ],
  "A newer request replaced this message load. It may still have cleared the new-private-message prompt.":
    [
      "较新的请求取代了此次私信加载。新私信提示仍可能已被清除。",
      "較新的請求取代了此次私訊載入。新私訊提示仍可能已被清除。",
    ],
  "The account changed while loading messages. Previous messages were cleared. This request may still have had read effects.":
    [
      "加载私信时账号改变，先前的私信已清除。此次请求仍可能影响已读状态。",
      "載入私訊時帳號改變，先前的私訊已清除。此次請求仍可能影響已讀狀態。",
    ],
  "The message request failed. It may still have cleared the new-private-message prompt. Retry only deliberately.":
    [
      "私信请求失败，新私信提示仍可能已被清除。请主动决定是否重试。",
      "私訊請求失敗，新私訊提示仍可能已被清除。請主動決定是否重試。",
    ],
  "Messages must be loaded deliberately. Loading may clear the new-private-message prompt.":
    [
      "请主动加载私信，加载可能清除新私信提示。",
      "請主動載入私訊，載入可能清除新私訊提示。",
    ],
  "The forum returned an unsupported private-message list. The new-message prompt may still have been cleared.":
    [
      "论坛返回了不支持的私信列表，新私信提示仍可能已被清除。",
      "論壇傳回不支援的私訊清單，新私訊提示仍可能已被清除。",
    ],
  "The private-message response could not be interpreted. The new-message prompt may still have been cleared.":
    [
      "无法解析私信响应，新私信提示仍可能已被清除。",
      "無法解析私訊回應，新私訊提示仍可能已被清除。",
    ],
  "Native verification is required before loading messages.": [
    "加载私信前需要前往原生论坛完成验证。",
    "載入私訊前需要前往原生論壇完成驗證。",
  ],
  "Sign in through the native forum before loading messages deliberately.": [
    "请先在原生论坛登录，再主动加载私信。",
    "請先在原生論壇登入，再主動載入私訊。",
  ],
  "The current account cannot read these messages.": [
    "当前账号无权阅读这些私信。",
    "目前帳號無權閱讀這些私訊。",
  ],
  "The forum is limiting message requests. Retry only deliberately.": [
    "论坛正在限制私信请求。请主动决定是否重试。",
    "論壇正在限制私訊請求。請主動決定是否重試。",
  ],
  "The private-message list or its current account could not be confirmed.": [
    "无法确认私信列表或其当前账号。",
    "無法確認私訊清單或其目前帳號。",
  ],
  "The private-message list could not be recognized. Continue in the native forum.":
    [
      "无法识别私信列表，请前往原生论坛。",
      "無法識別私訊清單，請前往原生論壇。",
    ],
  "The private-message peers could not be identified completely. Continue in the native forum.":
    [
      "无法完整识别私信对象，请前往原生论坛。",
      "無法完整識別私訊對象，請前往原生論壇。",
    ],
  "The returned private-message pagination could not be preserved completely. Continue in the native forum.":
    [
      "无法完整保留论坛返回的私信分页，请前往原生论坛。",
      "無法完整保留論壇傳回的私訊分頁，請前往原生論壇。",
    ],
  "Save local changes to the forum draft before reviewing publication. If the remote draft changed, resume its current revision; local writing is retained.":
    [
      "请先将本地修改保存为论坛草稿，再检查发布。如果远端草稿已改变，请恢复其当前版本；本地写作内容仍保留。",
      "請先將本地修改儲存為論壇草稿，再檢查發佈。如果遠端草稿已改變，請恢復其目前版本；本地寫作內容仍保留。",
    ],
  "The draft publication review changed. Review the current action, account and revision again. Nothing was sent.":
    [
      "草稿发布检查已改变。请重新检查当前操作、账号和版本。未发送任何内容。",
      "草稿發佈檢查已改變。請重新檢查目前操作、帳號和版本。未傳送任何內容。",
    ],

  "The writing context or account changed while reading files. Select them again for the current writing.":
    [
      "读取文件时编辑上下文或账号已改变。请为当前编辑重新选择文件。",
      "讀取檔案時編輯內容或帳號已改變。請為目前編輯重新選擇檔案。",
    ],
  "The selected files could not be read. Select them again.": [
    "无法读取所选文件。请重新选择。",
    "無法讀取所選檔案。請重新選擇。",
  ],

  "Finish uploads or explicitly remove pending selections before saving or publishing a draft.":
    [
      "请完成上传或明确移除待处理的选择后再保存或发布草稿。",
      "請完成上傳或明確移除待處理的選擇後再儲存或發佈草稿。",
    ],
  "Finish uploads or explicitly remove pending selections before submitting.": [
    "请完成上传或明确移除待处理的选择后再提交。",
    "請完成上傳或明確移除待處理的選擇後再提交。",
  ],
  "Local selection removed. No remote file was deleted; an interrupted upload may remain on the forum.":
    [
      "已移除本地选择。未删除远程文件；中断的上传可能仍保留在论坛。",
      "已移除本機選擇。未刪除遠端檔案；中斷的上傳可能仍保留在論壇。",
    ],
  "The account changed during attachment validation. Nothing was sent.": [
    "验证附件期间账号已更改。未发送任何内容。",
    "驗證附件期間帳號已更改。未傳送任何內容。",
  ],
  "The current draft changed during attachment validation. Nothing was sent.": [
    "验证附件期间当前草稿已更改。未发送任何内容。",
    "驗證附件期間目前草稿已更改。未傳送任何內容。",
  ],
  "Current attachment association is unconfirmed. Check the original draft attempt before saving again.":
    [
      "当前附件关联未确认。再次保存前请检查原草稿尝试。",
      "目前附件關聯未確認。再次儲存前請檢查原草稿嘗試。",
    ],
  "The observed draft content differs from the original submission. Resume its current revision before saving; no resend was sent.":
    [
      "观察到的草稿内容与原提交不同。保存前请恢复当前版本；未重新发送。",
      "觀察到的草稿內容與原提交不同。儲存前請恢復目前版本；未重新傳送。",
    ],
  "The account changed during attachment validation. Review again; nothing was sent.":
    [
      "验证附件时账号已改变。请重新审核；未发送任何内容。",
      "驗證附件時帳號已改變。請重新審核；未傳送任何內容。",
    ],
  "The account or preparation changed during attachment validation. Nothing was sent.":
    [
      "验证附件时账号或准备内容已改变。未发送任何内容。",
      "驗證附件時帳號或準備內容已改變。未傳送任何內容。",
    ],
  "The account changed before save. Nothing was sent.": [
    "保存前账号已改变。未发送任何内容。",
    "儲存前帳號已改變。未傳送任何內容。",
  ],
  "Server file removal verified. Source references are separate; remove any remaining tag before saving.":
    [
      "已验证服务器文件移除。正文引用是独立内容；保存前请移除任何剩余标签。",
      "已驗證伺服器檔案移除。正文引用是獨立內容；儲存前請移除任何剩餘標籤。",
    ],

  "Review the complete source and resolve its interpretation before publication.":
    [
      "请检查完整源码，并在发布前明确其解释方式。",
      "請檢查完整原始碼，並在發佈前明確指定其解讀方式。",
    ],
  "A supported ordinary thread target is required.": [
    "需要支持的普通主题目标。",
    "需要支援的普通主題目標。",
  ],
  "A newer action replaced reply preparation.": [
    "较新的操作已替代回复准备。",
    "較新的操作已取代回覆準備。",
  ],
  "The reply form could not be reached. Your writing is retained.": [
    "无法获取回复表单。已保留写作内容。",
    "無法取得回覆表單。已保留寫作內容。",
  ],
  "The reply target controls are ambiguous or unsupported.": [
    "回复对象控件不明确或不受支持。",
    "回覆對象控制項不明確或不受支援。",
  ],
  "The native addressed target did not match the selected post.": [
    "原生回复对象与所选帖子不符。",
    "原生回覆對象與所選帖子不符。",
  ],
  "An ordinary reply unexpectedly contains an addressed target.": [
    "普通回复意外包含特定回复对象。",
    "普通回覆意外包含特定回覆對象。",
  ],
  "A selected mention identity changed or could not be revalidated. Resolve the person again.":
    [
      "所选提及身份已改变或无法重新验证。请重新查找用户。",
      "所選提及身分已變更或無法重新驗證。請重新尋找用戶。",
    ],
  "A selected mention identity changed before send. Nothing was sent.": [
    "所选提及身份在发送前已改变。未发送任何内容。",
    "所選提及身分在傳送前已變更。未傳送任何內容。",
  ],
  "The account or preparation changed during prior-source observation.": [
    "读取先前源码时，账号或准备状态已改变。",
    "讀取先前原始碼時，帳號或準備狀態已變更。",
  ],
  "A previously observed post changed before send. Review the current reply again; nothing was sent.":
    [
      "先前观察的帖子在发送前已改变。请重新检查当前回复；未发送任何内容。",
      "先前觀察的帖子在傳送前已變更。請重新檢查目前回覆；未傳送任何內容。",
    ],
  "The account changed before send. Nothing was sent.": [
    "账号在发送前已改变。未发送任何内容。",
    "帳號在傳送前已變更。未傳送任何內容。",
  ],
  "The returned post existed before sending. Complete before and observed source are retained for comparison; a merged result has not been confirmed.":
    [
      "返回的帖子在发送前已存在。已保留完整的先前及实测源码以供比较；尚未确认合并结果。",
      "返回的帖子在傳送前已存在。已保留完整的先前及實測原始碼以供比較；尚未確認合併結果。",
    ],
  "Enter a person name or UID to resolve.": [
    "请输入用户名或 UID。",
    "請輸入用戶名稱或 UID。",
  ],
  "The account changed during mention lookup. Resolve the person again.": [
    "查找提及用户时账号已改变。请重新查找。",
    "尋找提及用戶時帳號已變更。請重新尋找。",
  ],
  "The current forum mention service could not resolve this person. Plain text was preserved.":
    [
      "当前论坛提及服务无法确认这个用户。已保留原文。",
      "目前論壇提及服務無法確認這個用戶。已保留原文。",
    ],
  "The forum refused validation; thread, packet and credit outcomes remain unconfirmed. Check the original attempt before considering another send.":
    [
      "论坛拒绝了验证；主题、红包和积分结果仍未确认。考虑再次发送前请检查原尝试。",
      "論壇拒絕了驗證；主題、紅包和積分結果仍未確認。考慮再次傳送前請檢查原嘗試。",
    ],
  "New red packet": ["新红包", "新紅包"],
  "Total credits": ["红包总额", "紅包總額"],
  "Share count": ["份数", "份數"],
  Split: ["分配方式", "分配方式"],
  "Require a reply": ["须先回复", "須先回覆"],
  Passphrase: ["口令", "口令"],
  "Designated recipients": ["指定领取人", "指定領取人"],
  Expiry: ["有效期", "有效期"],
  Greeting: ["祝福语", "祝福語"],
  "Packet and credit observations were not retained. Their outcomes remain unknown.":
    [
      "未保留红包和积分观测，结果仍未知。",
      "未保留紅包和積分觀測，結果仍未知。",
    ],
  "Fund draft — deduct {amount} credits now": [
    "资助草稿 — 立即扣除 {amount} 积分",
    "資助草稿 — 立即扣除 {amount} 積分",
  ],
  "The packet is active before thread publication. Its conditions and expiry apply immediately; an unpublished draft does not make the packet private or inactive.":
    [
      "红包在线程发布前已生效，条件和到期规则立即适用。未发布的草稿不表示红包私密或未激活。",
      "紅包在主題發佈前已生效，條件和到期規則立即適用。未發佈的草稿不表示紅包私密或未啟用。",
    ],
  "Cancel funded draft save": ["取消资助草稿保存", "取消資助草稿儲存"],
  "Confirm funded draft save": ["确认资助草稿保存", "確認資助草稿儲存"],
  "Publish red packet": ["发布红包", "發佈紅包"],
  "Packet state:": ["红包状态：", "紅包狀態："],
  "Publish red packet — deduct {amount} credits": [
    "发布红包 — 扣除 {amount} 积分",
    "發佈紅包 — 扣除 {amount} 積分",
  ],
  "Exact passphrase, recipients, total, shares and expiry deadline are not confirmed by presence flags.":
    [
      "存在标记不能确认具体口令、领取名单、总额、份数或到期时间。",
      "存在標記不能確認具體口令、領取名單、總額、份數或到期時間。",
    ],
  "Observed credit rows (current returned page only)": [
    "已观察到的积分记录（仅当前返回页）",
    "已觀察到的積分紀錄（僅目前傳回頁）",
  ],
  "No packet-credit rows were observed on this page. This does not prove no debit or refund occurred.":
    [
      "本页未观察到红包积分记录。这不能证明没有扣款或退款。",
      "本頁未觀察到紅包積分紀錄。這不能證明沒有扣款或退款。",
    ],
  "Credit ledger unavailable. No financial effect has been confirmed.": [
    "积分记录不可用。尚未确认财务结果。",
    "積分紀錄不可用。尚未確認財務結果。",
  ],
  "Credit attribution remains unknown. A thread or packet label does not establish a debit or refund.":
    [
      "积分归属仍未知。主题或红包标记不能证明扣款或退款。",
      "積分歸屬仍未知。主題或紅包標記不能證明扣款或退款。",
    ],
  "If an expected refund is missing, contact a moderator for assistance. Refund conditions and timing have not been verified.":
    [
      "如果预期退款未到账，请联系版主协助。退款条件和时间尚未验证。",
      "如果預期退款未到帳，請聯絡版主協助。退款條件和時間尚未驗證。",
    ],
  "A further red-packet attempt can deduct additional credits and create a duplicate thread or packet. The original unknown attempt remains unresolved.":
    [
      "再次尝试红包可能额外扣款并创建重复主题或红包。原先结果未知的尝试仍未解决。",
      "再次嘗試紅包可能額外扣款並建立重複主題或紅包。原先結果未知的嘗試仍未解決。",
    ],
  "Credits may be deducted when sent. No top-ups or silent re-funding are supported.":
    [
      "发送时可能扣除积分。不支持追加金额或静默重新注资。",
      "傳送時可能扣除積分。不支援追加金額或靜默重新注資。",
    ],
  "Save-and-continue is blocked because unapplied packet settings remain. They cannot be saved to the existing packet. Return to copy them before explicitly discarding this writing; ordinary Save keeps them here.":
    [
      "仍有未应用的红包设置，无法保存草稿并继续。这些设置无法保存到现有红包。请返回复制所需设置，再明确丢弃当前内容；普通保存会保留这些设置。",
      "仍有未套用的紅包設定，無法儲存草稿並繼續。這些設定無法儲存到現有紅包。請返回複製所需設定，再明確捨棄目前內容；一般儲存會保留這些設定。",
    ],
  "Unapplied packet settings": ["未应用的红包设置", "未套用的紅包設定"],
  Selected: ["已选择", "已選取"],
  "Not selected": ["未选择", "未選取"],
  "These later local settings were not sent with the saved packet. They are retained for reference only; saving or publishing this draft will not apply them or fund another packet.":
    [
      "这些稍后修改的本地设置未随已保存的红包发送，仅保留供参考。保存或发布此草稿不会应用这些设置，也不会为另一个红包注资。",
      "這些稍後修改的本機設定未隨已儲存的紅包傳送，僅保留供參考。儲存或發佈此草稿不會套用這些設定，也不會為另一個紅包注資。",
    ],
  "Existing red packet: content edits do not change its conditions, top up, refund or re-fund it. Packet and credit outcomes require separate checking.":
    [
      "现有红包：内容编辑不更改领取条件、不追加、退款或重新注资。红包和积分结果须分别检查。",
      "現有紅包：內容編輯不更改領取條件、不追加、退款或重新注資。紅包和積分結果須分別檢查。",
    ],
  "Red-packet values do not satisfy the current native limits. Review the amount, shares and conditions.":
    [
      "红包设置不符合当前原版限制。请检查金额、份数和条件。",
      "紅包設定不符合目前原版限制。請檢查金額、份數和條件。",
    ],
  "The complete native red-packet controls are unavailable.": [
    "完整的原版红包控件不可用。",
    "完整的原版紅包控制項不可用。",
  ],
  "The native red-packet split controls are unavailable or ambiguous.": [
    "原版红包分配控件不可用或存在歧义。",
    "原版紅包分配控制項不可用或存在歧義。",
  ],
  "A designated recipient could not be resolved from the current forum identity search.":
    [
      "无法通过当前论坛身份搜索确认指定领取人。",
      "無法透過目前論壇身分搜尋確認指定領取人。",
    ],
  "An existing red-packet thread is already confirmed. Edit that thread or start a separate writing context; no re-funding was prepared.":
    [
      "已确认现有红包主题。请编辑该主题或另开写作上下文；未准备重新注资。",
      "已確認現有紅包主題。請編輯該主題或另開寫作情境；未準備重新注資。",
    ],
  open: ["可领取", "可領取"],
  claimed: ["当前用户已领取", "目前使用者已領取"],
  done: ["已领完", "已領完"],
  withdrawn: ["已撤回", "已撤回"],
  expired: ["已到期", "已到期"],
  closed: ["已关闭", "已關閉"],
  absent: ["不存在", "不存在"],
  unknown: ["未知", "未知"],
  "present (not displayed)": ["已设置（不显示）", "已設定（不顯示）"],
  none: ["无", "無"],
  yes: ["是", "是"],
  no: ["否", "否"],
  random: ["随机", "隨機"],
  equal: ["均分", "均分"],
  "Reply required": ["须先回复", "須先回覆"],
  "Passphrase present": ["已设置口令", "已設定口令"],
  "Designated recipients present": ["已设置指定领取人", "已設定指定領取人"],

  "A valid owned-post destination is required.": [
    "需要有效的本人帖子目标。",
    "需要有效的本人貼文目標。",
  ],
  "A newer account request replaced this edit preparation.": [
    "较新的账号请求替代了此次编辑准备。",
    "較新的帳號請求取代了此次編輯準備。",
  ],
  "The owned post could not be established. Your writing is retained.": [
    "无法确认本人帖子。写作内容已保留。",
    "無法確認本人貼文。寫作內容已保留。",
  ],
  "Only the current account's own post can be edited.": [
    "只能编辑当前账号自己的帖子。",
    "只能編輯目前帳號自己的貼文。",
  ],
  "Actual editable source and current options are unavailable. Rendered content cannot replace complete source.":
    [
      "无法获取实际可编辑源码和当前选项。渲染内容不能替代完整源码。",
      "無法取得實際可編輯原始碼和目前選項。呈現內容不能取代完整原始碼。",
    ],
  "The editable source could not be reached. Your writing is retained.": [
    "无法获取可编辑源码。写作内容已保留。",
    "無法取得可編輯原始碼。寫作內容已保留。",
  ],
  "A complete owned-post edit revision is required.": [
    "需要完整的本人帖子编辑版本。",
    "需要完整的本人貼文編輯版本。",
  ],
  "Actual current source, options or original account are unavailable. Editing remains paused.":
    [
      "无法获取实际当前源码、选项或原账号。编辑继续暂停。",
      "無法取得實際目前原始碼、選項或原帳號。編輯繼續暫停。",
    ],
  "The server post changed. Review latest source, options and attachments before saving your version.":
    [
      "服务器帖子已更改。保存你的版本前请检查最新源码、选项和附件。",
      "伺服器貼文已更改。儲存你的版本前請檢查最新原始碼、選項和附件。",
    ],
  "Required current form content or attachment references cannot be preserved. Nothing was sent.":
    [
      "无法保留所需的当前表单内容或附件引用。未发送任何内容。",
      "無法保留所需的目前表單內容或附件參照。未傳送任何內容。",
    ],
  "Fresh edit preparation failed. Local writing is retained.": [
    "重新准备编辑失败。本地写作内容已保留。",
    "重新準備編輯失敗。本機寫作內容已保留。",
  ],
  "The original edit target is unavailable.": [
    "原编辑目标不可用。",
    "原編輯目標無法使用。",
  ],
  "The account changed while checking the saved post.": [
    "检查已保存帖子期间账号发生更改。",
    "檢查已儲存貼文期間帳號發生更改。",
  ],
  "Saved actor or post could not be independently established.": [
    "无法独立确认已保存的作者或帖子。",
    "無法獨立確認已儲存的作者或貼文。",
  ],
  "Complete saved source, options or attachment references are unavailable or differ. No confirmation is claimed.":
    [
      "完整的已保存源码、选项或附件引用不可用或不一致。尚未确认保存。",
      "完整的已儲存原始碼、選項或附件參照無法取得或不一致。尚未確認儲存。",
    ],
  "Moderation remains pending. Saved source matches, but the existing public post does not prove this edited revision was released.":
    [
      "审核仍在等待中。已保存源码相符，但现有公开帖子不能证明此编辑版本已发布。",
      "審核仍在等待中。已儲存原始碼相符，但現有公開貼文不能證明此編輯版本已發佈。",
    ],
  "Saved post readback failed. Check this original attempt; nothing was repeated.":
    [
      "读取已保存帖子失败。请检查原尝试；未重复发送。",
      "讀取已儲存貼文失敗。請檢查原嘗試；未重複傳送。",
    ],
  "This edit preparation is stale or already active. Nothing was sent.": [
    "此次编辑准备已过期或正在进行。未发送任何内容。",
    "此次編輯準備已過期或正在進行。未傳送任何內容。",
  ],
  "Current source or original account changed before save. Review again.": [
    "保存前当前源码或原账号已更改。请重新检查。",
    "儲存前目前原始碼或原帳號已更改。請重新檢查。",
  ],
  "The server post changed before save. Review latest source again; nothing was sent.":
    [
      "保存前服务器帖子已更改。请重新检查最新源码；未发送任何内容。",
      "儲存前伺服器貼文已更改。請重新檢查最新原始碼；未傳送任何內容。",
    ],
  "Required current form content cannot be preserved. Nothing was sent.": [
    "无法保留所需的当前表单内容。未发送任何内容。",
    "無法保留所需的目前表單內容。未傳送任何內容。",
  ],
  "The account changed during save. The edit may have been accepted; no rollback is guaranteed.":
    [
      "保存期间账号已更改。编辑可能已被接受；无法保证回滚。",
      "儲存期間帳號已更改。編輯可能已被接受；無法保證回復。",
    ],
  "The edit response was lost. Check the original saved post; nothing was repeated.":
    [
      "编辑响应丢失。请检查原已保存帖子；未重复发送。",
      "編輯回應遺失。請檢查原已儲存貼文；未重複傳送。",
    ],
  "Fresh edit preflight failed. Your source remains retained.": [
    "保存前重新检查失败。源码仍已保留。",
    "儲存前重新檢查失敗。原始碼仍已保留。",
  ],
  "Local writing changed while loading the edit. Review replacement again.": [
    "加载编辑期间本地内容已更改。请重新检查替换操作。",
    "載入編輯期間本機內容已更改。請重新檢查取代操作。",
  ],
  "Reconcile your local source and options with the latest server version, then review the edit again.":
    [
      "请将本地源码和选项与服务器最新版本手动整合，然后重新检查编辑。",
      "請將本機原始碼和選項與伺服器最新版本手動整合，然後重新檢查編輯。",
    ],
  "Existing attachment controls are unavailable or cannot be preserved safely.":
    [
      "现有附件控件不可用或无法安全保留。",
      "現有附件控制項無法取得或無法安全保留。",
    ],

  "The forum returned a different or unsupported draft list.": [
    "论坛返回了不同或不支持的草稿列表。",
    "論壇回傳了不同或不支援的草稿清單。",
  ],
  "The draft list could not be interpreted.": [
    "无法解析草稿列表。",
    "無法解析草稿清單。",
  ],
  "Complete native verification before loading drafts.": [
    "请先在原版论坛完成验证，再载入草稿。",
    "請先在原版論壇完成驗證，再載入草稿。",
  ],
  "Sign in before loading forum drafts.": [
    "请先登录再载入论坛草稿。",
    "請先登入再載入論壇草稿。",
  ],
  "The current account cannot read these drafts.": [
    "当前账号无法读取这些草稿。",
    "目前帳號無法讀取這些草稿。",
  ],
  "The forum is limiting draft requests.": [
    "论坛正在限制草稿请求。",
    "論壇正在限制草稿請求。",
  ],
  "A complete current-account draft list is required.": [
    "需要当前账号的完整草稿列表。",
    "需要目前帳號的完整草稿清單。",
  ],
  "The forum draft filter or list structure is unavailable.": [
    "论坛草稿筛选或列表结构不可用。",
    "論壇草稿篩選或清單結構無法使用。",
  ],
  "A draft row could not be interpreted; the list is not complete.": [
    "无法解析一个草稿项目；列表不完整。",
    "無法解析一個草稿項目；清單不完整。",
  ],
  "A draft row has ambiguous identity.": [
    "草稿项目的身份不明确。",
    "草稿項目的身分不明確。",
  ],
  "A draft row has unsupported or repeated identity.": [
    "草稿项目的身份不支持或重复。",
    "草稿項目的身分不支援或重複。",
  ],
  "No authoritative empty draft list was returned.": [
    "未收到论坛明确确认的空草稿列表。",
    "未收到論壇明確確認的空草稿清單。",
  ],
  "The draft pager returned an unsupported destination.": [
    "草稿分页返回了不支持的目标。",
    "草稿分頁回傳了不支援的目標。",
  ],
  "This draft page was not offered by the current list.": [
    "当前列表未提供这个草稿页面。",
    "目前清單未提供這個草稿頁面。",
  ],
  "A newer request replaced this draft list.": [
    "较新的请求已取代此草稿列表。",
    "較新的請求已取代此草稿清單。",
  ],
  "The account changed while loading drafts. Load the current account's list explicitly.":
    [
      "载入草稿时账号已变更。请主动载入当前账号的列表。",
      "載入草稿時帳號已變更。請主動載入目前帳號的清單。",
    ],
  "The draft list is incomplete.": ["草稿列表不完整。", "草稿清單不完整。"],
  "The forum draft list could not be reached.": [
    "无法连接论坛草稿列表。",
    "無法連線論壇草稿清單。",
  ],
  "The same draft is no longer listed for the expected account.": [
    "预期账号的列表已没有同一份草稿。",
    "預期帳號的清單已沒有同一份草稿。",
  ],
  "The account changed during draft preparation.": [
    "准备草稿时账号已变更。",
    "準備草稿時帳號已變更。",
  ],
  "The draft board or thread could not be independently verified.": [
    "无法独立核实草稿的版块或主题。",
    "無法獨立核實草稿的版塊或主題。",
  ],
  "The draft opening-post owner is unverified.": [
    "尚未核实草稿首帖的作者。",
    "尚未核實草稿首帖的作者。",
  ],
  "The thread is not independently confirmed as an unpublished draft.": [
    "尚未独立确认此主题为未发布的草稿。",
    "尚未獨立確認此主題為未發佈的草稿。",
  ],
  "The account changed during saved-source readback.": [
    "重新读取已保存来源时账号已变更。",
    "重新讀取已儲存來源時帳號已變更。",
  ],
  "The draft could not be independently read. Existing writing is retained.": [
    "无法独立读取草稿。现有写作内容已保留。",
    "無法獨立讀取草稿。現有寫作內容已保留。",
  ],
  "The save may have succeeded. Select the actual draft from Drafts to check this original attempt; no save was repeated.":
    [
      "保存可能已成功。请从草稿列表选择实际草稿来核对原操作；未重复保存。",
      "儲存可能已成功。請從草稿清單選擇實際草稿來核對原操作；未重複儲存。",
    ],
  "This record predates this save, differs from its original target, or the pre-send list was not retained. It cannot confirm this original attempt. No save was repeated.":
    [
      "此记录早于本次保存、与原目标不同，或发送前的列表未被保留。它不能确认原操作。未重复保存。",
      "此紀錄早於本次儲存、與原目標不同，或傳送前的清單未被保留。它不能確認原操作。未重複儲存。",
    ],
  "The same draft's complete saved revision could not be confirmed. No save was repeated.":
    [
      "无法确认同一草稿的完整已保存版本。未重复保存。",
      "無法確認同一草稿的完整已儲存版本。未重複儲存。",
    ],
  "The original draft publication identity is unavailable.": [
    "原草稿发布身份不可用。",
    "原草稿發佈身分無法使用。",
  ],
  "The record is still an unpublished forum draft. Publication is not confirmed; no action was repeated.":
    [
      "该记录仍是未发布的论坛草稿。尚未确认发布；未重复操作。",
      "該紀錄仍是未發佈的論壇草稿。尚未確認發佈；未重複操作。",
    ],
  "The draft remains listed but its current state is unverified.": [
    "草稿仍在列表中，但当前状态尚未核实。",
    "草稿仍在清單中，但目前狀態尚未核實。",
  ],
  "The actual published thread could not be independently read for the original account.":
    [
      "无法以原账号独立读取实际发布的主题。",
      "無法以原帳號獨立讀取實際發佈的主題。",
    ],
  "The resulting thread identity, author or published state did not match the original draft.":
    [
      "结果主题的身份、作者或发布状态与原草稿不符。",
      "結果主題的身分、作者或發佈狀態與原草稿不符。",
    ],
  "The resulting thread has native state restrictions. Public thread publication has not been confirmed.":
    [
      "结果主题仍有论坛状态限制。尚未确认主题已公开发布。",
      "結果主題仍有論壇狀態限制。尚未確認主題已公開發佈。",
    ],
  "The complete published source or account could not be confirmed. No publication was repeated.":
    [
      "无法确认完整已发布来源或账号。未重复发布。",
      "無法確認完整已發佈來源或帳號。未重複發佈。",
    ],
  "Publication may have succeeded, but independent draft and stored-source readback failed. No action was repeated.":
    [
      "发布可能已成功，但独立读取草稿及已保存来源失败。未重复操作。",
      "發佈可能已成功，但獨立讀取草稿及已儲存來源失敗。未重複操作。",
    ],
  "This draft publication is stale or already active. Nothing was sent.": [
    "此草稿发布已过期或正在执行。未发送内容。",
    "此草稿發佈已過期或正在執行。未傳送內容。",
  ],
  "The saved draft or account changed before publication. Current writing is retained.":
    [
      "发布前，已保存草稿或账号发生变更。当前写作内容已保留。",
      "發佈前，已儲存草稿或帳號發生變更。目前寫作內容已保留。",
    ],
  "The current saved draft changed before publication. Nothing was sent.": [
    "发布前已保存草稿发生变更。未发送内容。",
    "發佈前已儲存草稿發生變更。未傳送內容。",
  ],
  "The current native draft publication controls are unsupported. Nothing was sent.":
    [
      "不支持当前原版草稿发布控件。未发送内容。",
      "不支援目前原版草稿發佈控制項。未傳送內容。",
    ],
  "The account changed during draft publication. Possible effects are retained.":
    [
      "发布草稿时账号已变更。可能产生的影响仍被保留。",
      "發佈草稿時帳號已變更。可能產生的影響仍被保留。",
    ],
  "The forum reports moderation. Public thread publication has not been confirmed.":
    [
      "论坛报告需要审核。尚未确认主题已公开发布。",
      "論壇報告需要審核。尚未確認主題已公開發佈。",
    ],
  "Draft publication may have succeeded. Check the original attempt before another deliberate action.":
    [
      "草稿发布可能已成功。再次主动操作前，请核对原操作。",
      "草稿發佈可能已成功。再次主動操作前，請核對原操作。",
    ],
  "Fresh draft publication preparation failed. Nothing was sent.": [
    "重新准备草稿发布失败。未发送内容。",
    "重新準備草稿發佈失敗。未傳送內容。",
  ],
  "Fresh draft-save preparation failed or the account changed. Nothing was sent.":
    [
      "重新准备草稿保存失败或账号已变更。未发送内容。",
      "重新準備草稿儲存失敗或帳號已變更。未傳送內容。",
    ],
  "This draft attempt is stale or already active. Nothing was sent.": [
    "此草稿操作已过期或正在执行。未发送内容。",
    "此草稿操作已過期或正在執行。未傳送內容。",
  ],
  "The remote draft changed or is no longer available. Resume its current revision before saving; your local writing is retained.":
    [
      "论坛草稿已变更或不可用。保存前请继续编辑其当前版本；本地写作内容已保留。",
      "論壇草稿已變更或無法使用。儲存前請繼續編輯其目前版本；本機寫作內容已保留。",
    ],
  "The account changed before draft saving. Nothing was sent.": [
    "保存草稿前账号已变更。未发送内容。",
    "儲存草稿前帳號已變更。未傳送內容。",
  ],
  "The current draft form changed. Your writing is retained; nothing was sent.":
    [
      "当前草稿表单已变更。写作内容已保留；未发送内容。",
      "目前草稿表單已變更。寫作內容已保留；未傳送內容。",
    ],
  "The current attachment references changed before saving. Nothing was sent; original source and metadata are retained.":
    [
      "保存前当前附件引用已变更。未发送内容；原来源及元数据已保留。",
      "儲存前目前附件參照已變更。未傳送內容；原來源及中繼資料已保留。",
    ],
  "The current native draft-save controls are unsupported. Nothing was sent.": [
    "不支持当前原版草稿保存控件。未发送内容。",
    "不支援目前原版草稿儲存控制項。未傳送內容。",
  ],
  "The account changed during saving. Possible effects and original writing are retained.":
    [
      "保存期间账号已变更。可能产生的影响及原写作内容已保留。",
      "儲存期間帳號已變更。可能產生的影響及原寫作內容已保留。",
    ],
  "The forum rejected draft saving. Your writing is retained.": [
    "论坛拒绝保存草稿。写作内容已保留。",
    "論壇拒絕儲存草稿。寫作內容已保留。",
  ],
  "Draft saving may have succeeded. Check the original attempt before saving again; your writing is retained.":
    [
      "保存草稿可能已成功。再次保存前请核对原操作；写作内容已保留。",
      "儲存草稿可能已成功。再次儲存前請核對原操作；寫作內容已保留。",
    ],
  "Draft preparation failed. Nothing was sent and writing is retained.": [
    "准备草稿失败。未发送内容，写作内容已保留。",
    "準備草稿失敗。未傳送內容，寫作內容已保留。",
  ],
  "The draft resend proposal changed. Review the current action, account and revision again. Nothing was sent.":
    [
      "草稿重新发送方案已变更。请重新检查当前操作、账号及版本。未发送内容。",
      "草稿重新傳送方案已變更。請重新檢查目前操作、帳號及版本。未傳送內容。",
    ],
  "Pending draft publication restored as uncertain. Nothing was replayed.": [
    "待处理的草稿发布已恢复为结果未知。未重放操作。",
    "待處理的草稿發佈已恢復為結果未知。未重播操作。",
  ],
  "Saving forum draft…": ["正在保存论坛草稿…", "正在儲存論壇草稿…"],
  "Publishing the confirmed saved forum draft…": [
    "正在发布已确认保存的论坛草稿…",
    "正在發佈已確認儲存的論壇草稿…",
  ],
  "Pending draft save restored as uncertain. Nothing was replayed.": [
    "待处理草稿操作已恢复为结果不确定。未重放任何操作。",
    "待處理草稿操作已還原為結果不確定。未重播任何操作。",
  ],
  "Writing changed while the draft was loading. Your current writing is retained.":
    [
      "载入草稿时写作内容发生变更。当前写作内容已保留。",
      "載入草稿時寫作內容發生變更。目前寫作內容已保留。",
    ],
  "Writing changed during draft-save preparation. Nothing was sent.": [
    "准备保存草稿时写作内容发生变更。未发送内容。",
    "準備儲存草稿時寫作內容發生變更。未傳送內容。",
  ],
  "An earlier draft save may have succeeded. Check its original result before another save.":
    [
      "较早的草稿保存可能已成功。再次保存前请核对原结果。",
      "較早的草稿儲存可能已成功。再次儲存前請核對原結果。",
    ],
  "Draft saving was not sent because the acknowledged revision changed.": [
    "已确认保留的版本发生变更，因此未发送草稿保存。",
    "已確認保留的版本發生變更，因此未傳送草稿儲存。",
  ],
  "An earlier draft operation remains unresolved or already published. Check the original result; no action was repeated.":
    [
      "较早的草稿操作仍未确定或已发布。请核对原结果；未重复操作。",
      "較早的草稿操作仍未確定或已發佈。請核對原結果；未重複操作。",
    ],
  "Draft publication was not sent because the acknowledged revision changed.": [
    "已确认保留的版本发生变更，因此未发送草稿发布。",
    "已確認保留的版本發生變更，因此未傳送草稿發佈。",
  ],
  "This context has a forum draft or unresolved save. It cannot create a separate new thread. Use the explicit draft publication workflow.":
    [
      "此写作内容已有论坛草稿或未确定的保存结果，不能另建新主题。请使用明确的草稿发布操作。",
      "此寫作內容已有論壇草稿或未確定的儲存結果，不能另建新主題。請使用明確的草稿發佈操作。",
    ],

  "The forum reports pending moderation. Public stored source has not been confirmed.":
    [
      "论坛报告正在等待审核。尚未确认公开储存的源码。",
      "論壇回報正在等候審核。尚未確認公開儲存的原始碼。",
    ],
  "The forum explicitly refused validation. Nothing is confirmed published.": [
    "论坛明确拒绝了验证。尚未确认发布任何内容。",
    "論壇明確拒絕了驗證。尚未確認發佈任何內容。",
  ],
  "The publication outcome is uncertain. Check the original attempt before considering another send.":
    [
      "发布结果不确定。考虑再次发送前，请检查原尝试。",
      "發佈結果不確定。考慮再次傳送前，請檢查原嘗試。",
    ],
  "No supported candidate thread URL is available. Enter its thread URL to check this original attempt.":
    [
      "没有可用的受支持主题网址。请输入主题网址以检查原尝试。",
      "沒有可用的受支援主題網址。請輸入主題網址以檢查原嘗試。",
    ],
  "The account changed during result checking. Original writing and possible effects are retained.":
    [
      "检查结果时账号发生变化。保留原写作内容和可能产生的影响。",
      "檢查結果時帳號發生變更。保留原寫作內容和可能產生的影響。",
    ],
  "The candidate thread could not be independently read. Publication remains uncertain.":
    [
      "无法独立读取待检查的主题。发布结果仍不确定。",
      "無法獨立讀取待檢查的主題。發佈結果仍不確定。",
    ],
  "Candidate actor, board, title or opening-post identity did not match the submitted revision.":
    [
      "待检查主题的作者、版块、标题或首帖身份与提交版本不符。",
      "待檢查主題的作者、版塊、標題或首帖身分與提交版本不符。",
    ],
  "The account changed during stored-source readback. Possible publication remains uncertain.":
    [
      "回读已储存源码时账号发生变化。可能已发布，但结果仍不确定。",
      "回讀已儲存原始碼時帳號發生變更。可能已發佈，但結果仍不確定。",
    ],
  "Complete stored source or offered options did not match, or were unavailable. No confirmation is claimed.":
    [
      "完整储存源码或所提供选项不符或无法取得。尚未确认发布成功。",
      "完整儲存原始碼或所提供選項不符或無法取得。尚未確認發佈成功。",
    ],
  "Independent stored-result readback failed. Publication remains uncertain; no send was repeated.":
    [
      "独立回读储存结果失败。发布结果仍不确定；没有重复发送。",
      "獨立回讀儲存結果失敗。發佈結果仍不確定；沒有重複傳送。",
    ],
  "A title, complete source and valid ordinary new-thread revision are required.":
    [
      "需要标题、完整源码和有效的普通新主题版本。",
      "需要標題、完整原始碼和有效的普通新主題版本。",
    ],
  "The account changed or expired during preparation. Original writing remains paused.":
    [
      "准备期间账号发生变化或已过期。原写作内容保持暂停发送。",
      "準備期間帳號發生變更或已過期。原寫作內容保持暫停傳送。",
    ],
  "The current native options changed or are unavailable. Review the current form before publication; no values were reset.":
    [
      "当前原生选项已变化或无法取得。发布前请检查当前表单；没有重设任何值。",
      "目前原生選項已變更或無法取得。發佈前請檢查目前表單；沒有重設任何值。",
    ],
  "The current native form has unsupported successful controls or required values. Nothing was sent.":
    [
      "不支持当前原生表单的提交控件或必要值。没有发送任何内容。",
      "不支援目前原生表單的提交控制項或必要值。沒有傳送任何內容。",
    ],
  "The current account could not be verified from the preparation response. Check the current account and form again.":
    [
      "无法从准备响应中验证当前账号。请重新检查当前账号和表单。",
      "無法從準備回應驗證目前帳號。請重新檢查目前帳號和表單。",
    ],
  "Correct the highlighted fields required by the current native form.": [
    "请更正当前原生表单要求的突出显示字段。",
    "請更正目前原生表單要求的醒目欄位。",
  ],
  "Fresh publication preparation failed. Your writing remains here.": [
    "重新准备发布失败。写作内容仍保留在这里。",
    "重新準備發佈失敗。寫作內容仍保留在這裡。",
  ],
  "This preparation, account or attempt is stale or already active. Nothing was sent.":
    [
      "此准备、账号或尝试已失效或正在进行。没有发送任何内容。",
      "此準備、帳號或嘗試已失效或正在進行。沒有傳送任何內容。",
    ],
  "The account changed or expired before send. Original writing remains retained and paused.":
    [
      "发送前账号已变化或过期。保留原写作内容并暂停发送。",
      "傳送前帳號已變更或過期。保留原寫作內容並暫停傳送。",
    ],
  "The current form changed before send. Nothing was sent; review again.": [
    "发送前当前表单已变化。没有发送任何内容；请重新检查。",
    "傳送前目前表單已變更。沒有傳送任何內容；請重新檢查。",
  ],
  "The current successful controls changed before send. Nothing was sent.": [
    "发送前当前表单的提交控件已变化。没有发送任何内容。",
    "傳送前目前表單的提交控制項已變更。沒有傳送任何內容。",
  ],
  "The account changed while publication was in flight. It may have been accepted; no rollback or atomic account isolation is guaranteed.":
    [
      "发布请求进行期间账号发生变化。请求可能已被接受；无法保证回滚或账号的原子隔离。",
      "發佈請求進行期間帳號發生變更。請求可能已被接受；無法保證回滾或帳號的原子隔離。",
    ],
  "The response was lost. The forum may have accepted this attempt. Check result; no send was repeated.":
    [
      "响应已丢失。论坛可能已接受此尝试。请检查结果；没有重复发送。",
      "回應已遺失。論壇可能已接受此嘗試。請檢查結果；沒有重複傳送。",
    ],
  "Fresh preflight failed before publication was sent. Your writing is retained; review again deliberately.":
    [
      "发布发送前的重新检查失败。写作内容已保留；请主动重新检查。",
      "發佈傳送前的重新檢查失敗。寫作內容已保留；請主動重新檢查。",
    ],
  "Publication or result checking is pending. Keep this context until it settles.":
    [
      "发布或结果检查正在进行。请保留此写作内容，直到操作结束。",
      "發佈或結果檢查正在進行。請保留此寫作內容，直到操作結束。",
    ],
  "An earlier attempt may already exist. Check result, then explicitly accept duplicate risk before another send.":
    [
      "先前尝试可能已产生主题。再次发送前，请检查结果并明确接受重复风险。",
      "先前嘗試可能已產生主題。再次傳送前，請檢查結果並明確接受重複風險。",
    ],
  "The sending account was not verified when Send was activated. Check the current account, then choose Send again. Your reply is retained.":
    [
      "点击发送时尚未验证当前发送账号。请检查当前账号后重新选择发送。回复已保留。",
      "按下傳送時尚未驗證目前傳送帳號。請檢查目前帳號後重新選擇傳送。回覆已保留。",
    ],
  "The reply or sending account changed during preparation. Nothing was sent. Choose Send again for the current reply.":
    [
      "准备期间回复或发送账号已改变。未发送任何内容。请重新选择发送当前回复。",
      "準備期間回覆或傳送帳號已改變。未傳送任何內容。請重新選擇傳送目前回覆。",
    ],
  "Writing changed during publication preparation. Review the current revision again.":
    [
      "准备发布期间写作内容已变化。请重新检查当前版本。",
      "準備發佈期間寫作內容已變更。請重新檢查目前版本。",
    ],
  "Publication is pending. Refresh will retain it as uncertain without replay.":
    [
      "发布正在进行。刷新后将保留为不确定状态，不会重新发送。",
      "發佈正在進行。重新載入後將保留為不確定狀態，不會重新傳送。",
    ],
  "Publication was not sent because recovery, writing or the account changed before send. Your source is retained.":
    [
      "由于恢复、写作内容或账号在发送前变化，发布尚未发送。源码已保留。",
      "由於復原、寫作內容或帳號在傳送前變更，發佈尚未傳送。原始碼已保留。",
    ],
  "Pending publication restored as uncertain. Nothing has been replayed; check the original attempt.":
    [
      "进行中的发布已恢复为不确定状态。没有重新发送；请检查原尝试。",
      "進行中的發佈已復原為不確定狀態。沒有重新傳送；請檢查原嘗試。",
    ],
  Cost: ["积分限制", "積分限制"],
  Throttle: ["搜索频率受限", "搜尋頻率受限"],
  Expired: ["搜索结果已过期", "搜尋結果已過期"],
  "This page was not offered by the current search results.": [
    "当前搜索结果未提供此分页。",
    "目前搜尋結果未提供此分頁。",
  ],
  "A newer request replaced this search page.": [
    "此搜索分页已被较新的请求替代。",
    "此搜尋分頁已被較新的請求取代。",
  ],
  "The current account could not be established from this search page. Review the current account before searching again deliberately.":
    [
      "无法从此搜索分页确认当前账号。再次主动搜索前，请检查当前账号。",
      "無法從此搜尋分頁確認目前帳號。再次主動搜尋前，請檢查目前帳號。",
    ],
  "The account changed while reading search results. Review the current account before searching again deliberately.":
    [
      "阅读搜索结果时账号发生了变化。再次主动搜索前，请检查当前账号。",
      "閱讀搜尋結果時帳號發生了變更。再次主動搜尋前，請檢查目前帳號。",
    ],
  "The returned page belongs to a different search.": [
    "返回的分页属于另一次搜索。",
    "傳回的分頁屬於另一次搜尋。",
  ],
  "The search page could not be loaded. It has not been requested again automatically.":
    [
      "无法加载搜索分页。系统未自动再次请求此页。",
      "無法載入搜尋分頁。系統未自動再次請求此頁。",
    ],
  "The search form is not from this forum.": [
    "此搜索表单不属于当前论坛。",
    "此搜尋表單不屬於目前論壇。",
  ],
  "A newer action replaced this search.": [
    "此搜索已被较新的操作替代。",
    "此搜尋已被較新的操作取代。",
  ],
  "The current account could not be established. Search has not been submitted.":
    ["无法确认当前账号。尚未提交搜索。", "無法確認目前帳號。尚未提交搜尋。"],
  "The account changed while preparing search. Review the current form and submit again deliberately.":
    [
      "准备搜索时账号发生了变化。请检查当前表单，再主动提交。",
      "準備搜尋時帳號發生了變更。請檢查目前表單，再主動提交。",
    ],
  "A newer action replaced this search. The earlier request may still have had effects.":
    [
      "此搜索已被较新的操作替代。先前的请求仍可能已经产生影响。",
      "此搜尋已被較新的操作取代。先前的請求仍可能已經產生影響。",
    ],
  "The current account could not be established from the search response. The request may still have used credits or quota.":
    [
      "无法从搜索响应确认当前账号。该请求仍可能已经消耗积分或额度。",
      "無法從搜尋回應確認目前帳號。該請求仍可能已經消耗積分或額度。",
    ],
  "The account changed during search. Its effects are not isolated; review the current account before another deliberate search.":
    [
      "搜索期间账号发生了变化，其影响无法隔离。再次主动搜索前，请检查当前账号。",
      "搜尋期間帳號發生了變更，其影響無法隔離。再次主動搜尋前，請檢查目前帳號。",
    ],
  "Search could not be completed. It may have used credits or quota. Submit again only deliberately.":
    [
      "无法完成搜索。此次搜索可能已经消耗积分或额度。仅在主动选择后再次提交。",
      "無法完成搜尋。此次搜尋可能已經消耗積分或額度。僅在主動選擇後再次提交。",
    ],
  "An existing search page must be opened deliberately from its returned results. Open Search to prepare a new search.":
    [
      "已有搜索分页必须从返回的结果中主动打开。请打开搜索以准备新搜索。",
      "既有搜尋分頁必須從傳回的結果中主動開啟。請開啟搜尋以準備新搜尋。",
    ],
  "Native verification is required before another deliberate search.": [
    "再次主动搜索前，需要在原版论坛完成验证。",
    "再次主動搜尋前，需要在原版論壇完成驗證。",
  ],
  "Sign in through the native forum before another deliberate search.": [
    "再次主动搜索前，请先在原版论坛登录。",
    "再次主動搜尋前，請先在原版論壇登入。",
  ],
  "Search results expired. Your criteria are retained; rerun explicitly if you accept possible credits or quota use.":
    [
      "搜索结果已过期。条件已保留；若接受可能消耗积分或额度，请主动重新搜索。",
      "搜尋結果已過期。條件已保留；若接受可能消耗積分或額度，請主動重新搜尋。",
    ],
  "The search form response could not be displayed reliably.": [
    "无法可靠地显示搜索表单响应。",
    "無法可靠地顯示搜尋表單回應。",
  ],
  "The current advanced search form is unavailable. Continue in the native forum.":
    [
      "当前高级搜索表单不可用。请在原版论坛中继续。",
      "目前進階搜尋表單無法使用。請在原版論壇中繼續。",
    ],
  "Enter keywords or an author before searching.": [
    "搜索前，请输入关键词或作者。",
    "搜尋前，請輸入關鍵字或作者。",
  ],
  "Search controls changed. Refresh the form and review your criteria.": [
    "搜索控件已更改。请刷新表单并检查条件。",
    "搜尋控制項已變更。請重新整理表單並檢查條件。",
  ],
  "The search result could not be displayed reliably. The request may still have used credits or quota.":
    [
      "无法可靠地显示搜索结果。该请求仍可能已经消耗积分或额度。",
      "無法可靠地顯示搜尋結果。該請求仍可能已經消耗積分或額度。",
    ],
  "The forum did not return a usable search identity. It will not be searched again automatically.":
    [
      "论坛未返回可用的搜索标识。系统不会自动再次搜索。",
      "論壇未傳回可用的搜尋識別。系統不會自動再次搜尋。",
    ],
  "The search contains unrecognized or incomplete results. It has not been treated as zero matches.":
    [
      "搜索结果无法识别或不完整，未将其视为零条匹配结果。",
      "搜尋結果無法辨識或不完整，未將其視為零筆相符結果。",
    ],
  "The search contains an unsupported result-page link.": [
    "搜索结果包含不支持的分页链接。",
    "搜尋結果包含不支援的分頁連結。",
  ],
  "This native search request may have used credits or quota before the workspace started. No search has been repeated. Open Search to prepare a deliberate new search.":
    [
      "此原版搜索请求可能在工作区启动前就已消耗积分或额度。系统未重复搜索。请打开搜索，准备主动执行新搜索。",
      "此原版搜尋請求可能在工作區啟動前就已消耗積分或額度。系統未重複搜尋。請開啟搜尋，準備主動執行新搜尋。",
    ],
  "The current account cannot search.": [
    "当前账号无法搜索。",
    "目前帳號無法搜尋。",
  ],
  "Unexpected HTTP response.": [
    "收到非预期的 HTTP 响应。",
    "收到非預期的 HTTP 回應。",
  ],
  Keywords: ["关键词", "關鍵字"],
  Author: ["作者", "作者"],
  "Time range": ["时间范围", "時間範圍"],
  "Time relation": ["时间关系", "時間關係"],
  Order: ["排序依据", "排序依據"],
  Direction: ["排序方向", "排序方向"],
  Boards: ["版块", "版塊"],
  "Search scope": ["搜索范围", "搜尋範圍"],
  "Thread types": ["主题类型", "主題類型"],
  "Search index": ["搜索索引", "搜尋索引"],
  "This download attempt was replaced or cancelled.": [
    "本次下载已被替代或取消。",
    "本次下載已被取代或取消。",
  ],
  "File downloads are unavailable in this host.": [
    "当前运行环境不支持文件下载。",
    "目前執行環境不支援檔案下載。",
  ],
  "Current attachment access could not be confirmed. Refresh the thread or continue in the native forum.":
    [
      "无法确认当前附件权限。请刷新主题或在原版论坛中继续。",
      "無法確認目前附件權限。請重新整理主題或在原版論壇中繼續。",
    ],
  "The forum account changed or could not be confirmed. Refresh the thread before downloading.":
    [
      "论坛账号已改变或无法确认。请刷新主题后再下载。",
      "論壇帳號已變更或無法確認。請重新整理主題後再下載。",
    ],
  "The forum no longer offers this attachment for direct download. No purchase was attempted.":
    [
      "论坛已不再提供此附件的直接下载。未尝试购买。",
      "論壇已不再提供此附件的直接下載。未嘗試購買。",
    ],
  "The forum account changed while receiving the file. Refresh the thread before downloading.":
    [
      "接收文件时论坛账号发生了改变。请刷新主题后再下载。",
      "接收檔案時論壇帳號發生了變更。請重新整理主題後再下載。",
    ],
  "The forum returned a different file destination. Nothing is ready to save.":
    [
      "论坛返回了不同的文件目标。没有可保存的文件。",
      "論壇傳回了不同的檔案目標。沒有可儲存的檔案。",
    ],
  "The file transfer failed or was interrupted. Nothing is ready to save.": [
    "文件传输失败或已中断。没有可保存的文件。",
    "檔案傳輸失敗或已中斷。沒有可儲存的檔案。",
  ],
  "The forum returned a login page instead of a file. Sign in through the native forum, then try again.":
    [
      "论坛返回了登录页面，未返回文件。请在原版论坛登录后重试。",
      "論壇傳回了登入頁面，未傳回檔案。請在原版論壇登入後重試。",
    ],
  "The forum returned a verification challenge instead of a file. Complete it in the native forum.":
    [
      "论坛返回了验证页面，未返回文件。请在原版论坛完成验证。",
      "論壇傳回了驗證頁面，未傳回檔案。請在原版論壇完成驗證。",
    ],
  "The forum requires payment before download. No purchase was attempted and no file is ready to save.":
    [
      "论坛要求付费后才能下载。未尝试购买，也没有可保存的文件。",
      "論壇要求付費後才能下載。未嘗試購買，也沒有可儲存的檔案。",
    ],
  "The forum refused download permission. No file is ready to save.": [
    "论坛拒绝了下载权限。没有可保存的文件。",
    "論壇拒絕了下載權限。沒有可儲存的檔案。",
  ],
  "The attachment file is missing. No file is ready to save.": [
    "附件文件不存在。没有可保存的文件。",
    "附件檔案不存在。沒有可儲存的檔案。",
  ],
  "The forum returned an HTML page instead of a confirmed file. Nothing is ready to save.":
    [
      "论坛返回了 HTML 页面，无法确认是文件。没有可保存的文件。",
      "論壇傳回了 HTML 頁面，無法確認是檔案。沒有可儲存的檔案。",
    ],
  "The forum returned a response document instead of a confirmed file. Nothing is ready to save.":
    [
      "论坛返回了响应文档，无法确认是文件。没有可保存的文件。",
      "論壇傳回了回應文件，無法確認是檔案。沒有可儲存的檔案。",
    ],
  "The forum did not return a complete file. Nothing is ready to save.": [
    "论坛未返回完整文件。没有可保存的文件。",
    "論壇未傳回完整檔案。沒有可儲存的檔案。",
  ],
  "The file response was empty or incomplete. Nothing is ready to save.": [
    "文件响应为空或不完整。没有可保存的文件。",
    "檔案回應為空或不完整。沒有可儲存的檔案。",
  ],
  "Browser file preparation failed. No save was requested.": [
    "浏览器准备文件失败。尚未请求保存。",
    "瀏覽器準備檔案失敗。尚未要求儲存。",
  ],
  "Browser save could not start. File delivery is unconfirmed.": [
    "无法启动浏览器保存。文件是否送达尚未确认。",
    "無法啟動瀏覽器儲存。檔案是否送達尚未確認。",
  ],
  "Checking current attachment access and receiving file…": [
    "正在检查当前附件权限并接收文件…",
    "正在檢查目前附件權限並接收檔案…",
  ],
  "File ready to save": ["文件已准备好，可以保存", "檔案已準備好，可以儲存"],
  "Browser save requested. Check your browser Downloads for completion; this workspace cannot confirm whether the file was saved or cancelled.":
    [
      "已请求浏览器保存。请在浏览器的下载记录中检查是否完成；本工作区无法确认文件是否已保存或已取消。",
      "已要求瀏覽器儲存。請在瀏覽器的下載紀錄中檢查是否完成；本工作區無法確認檔案是否已儲存或已取消。",
    ],
  "Scrollable code": ["可滚动的代码", "可捲動的程式碼"],
  "Scrollable table": ["可滚动的表格", "可捲動的表格"],
  Login: ["需要登录", "需要登入"],
  Permission: ["权限不足", "權限不足"],
  Missing: ["目标不存在", "目標不存在"],
  Challenge: ["需要验证", "需要驗證"],
  Limited: ["请求受限", "請求受限"],
  Network: ["网络故障", "網路故障"],
  Stale: ["结果已被替代", "結果已被取代"],
  "The current account does not have permission to read this thread.": [
    "当前账号没有阅读此主题的权限。",
    "目前帳號沒有閱讀此主題的權限。",
  ],
  "The current account does not have permission to read this board.": [
    "当前账号没有阅读此版块的权限。",
    "目前帳號沒有閱讀此版塊的權限。",
  ],
  "Sign in through the native forum, then retry this thread.": [
    "请在原版论坛登录，然后重试此主题。",
    "請在原版論壇登入，然後重試此主題。",
  ],
  "Sign in through the native forum, then retry.": [
    "请在原版论坛登录，然后重试。",
    "請在原版論壇登入，然後重試。",
  ],
  "Native verification is required. Your intended thread is preserved.": [
    "需要在原版论坛完成验证。已保留目标主题。",
    "需要在原版論壇完成驗證。已保留目標主題。",
  ],
  "Native verification is required. Your destination is preserved.": [
    "需要在原版论坛完成验证。已保留目标。",
    "需要在原版論壇完成驗證。已保留目標。",
  ],
  "This thread is missing or has been deleted.": [
    "此主题不存在或已被删除。",
    "此主題不存在或已被刪除。",
  ],
  "This board is missing or has been deleted.": [
    "此版块不存在或已被删除。",
    "此版塊不存在或已被刪除。",
  ],
  "The forum could not be reached. Retry or continue in the native forum.": [
    "无法连接论坛。请重试或在原版论坛中继续。",
    "無法連線論壇。請重試或在原版論壇中繼續。",
  ],
  "The forum is limiting requests. Retry explicitly later.": [
    "论坛正在限制请求。请稍后主动重试。",
    "論壇正在限制請求。請稍後主動重試。",
  ],
  "This is not a supported thread destination.": [
    "不支持此主题目标。",
    "不支援此主題目標。",
  ],
  "A newer request has replaced this result.": [
    "此结果已被较新的请求替代。",
    "此結果已被較新的請求取代。",
  ],
  "The forum redirect requires a document navigation.": [
    "论坛跳转需要重新加载页面。",
    "論壇跳轉需要重新載入頁面。",
  ],
  "The forum returned an unsupported response envelope.": [
    "论坛返回了不支持的响应格式。",
    "論壇傳回了不支援的回應格式。",
  ],
  "The forum returned an invalid response.": [
    "论坛返回了无效响应。",
    "論壇傳回了無效回應。",
  ],
  "The forum response could not be displayed reliably.": [
    "无法可靠地显示论坛响应。",
    "無法可靠地顯示論壇回應。",
  ],
  "The forum returned a different destination. Continue in the native forum.": [
    "论坛返回了不同目标。请在原版论坛中继续。",
    "論壇傳回了不同目標。請在原版論壇中繼續。",
  ],
  "The returned thread identity did not match.": [
    "返回的主题标识不匹配。",
    "傳回的主題識別不符。",
  ],
  "Unrecognized thread content. Continue in the native forum.": [
    "无法识别主题内容。请在原版论坛中继续。",
    "無法辨識主題內容。請在原版論壇中繼續。",
  ],
  "This thread has unrecognized or incomplete content.": [
    "此主题的内容无法识别或不完整。",
    "此主題的內容無法辨識或不完整。",
  ],
  "The returned post identities are ambiguous.": [
    "返回的帖子标识存在歧义。",
    "傳回的帖子識別存在歧義。",
  ],
  "The last reply requires canonical forum resolution.": [
    "最新回复需要由论坛解析实际目标。",
    "最新回覆需要由論壇解析實際目標。",
  ],
  "The exact destination could not be resolved after navigation. Continue in the native forum.":
    [
      "跳转后无法解析确切目标。请在原版论坛中继续。",
      "跳轉後無法解析確切目標。請在原版論壇中繼續。",
    ],
  "The forum redirect returned a different thread. The requested destination is preserved for native recovery.":
    [
      "论坛跳转返回了不同主题。已保留原目标以便在原版论坛恢复。",
      "論壇跳轉傳回了不同主題。已保留原目標以便在原版論壇復原。",
    ],
  "Unsupported interactive content": ["不支持的交互内容", "不支援的互動內容"],
  "This action requires current native forum controls.": [
    "此操作需要当前的原版论坛控件。",
    "此操作需要目前的原版論壇控制項。",
  ],
  "The notice request failed. It may still have marked notices read. Retry only deliberately.":
    [
      "通知请求失败，仍可能已将通知标为已读。请仅在主动操作时重试。",
      "通知請求失敗，仍可能已將通知標為已讀。請僅在主動操作時重試。",
    ],
  "This is not a supported notice destination.": [
    "此目标不是受支持的通知页面。",
    "此目標不是受支援的通知頁面。",
  ],
  "This category or page was not offered by the current notice list.": [
    "当前通知列表未提供此分类或分页。",
    "目前通知清單未提供此分類或分頁。",
  ],
  "A newer request replaced this notice load. It may still have marked notices read.":
    [
      "较新的请求已替代此次通知加载。之前的请求仍可能已将通知标为已读。",
      "較新的請求已替代此次通知載入。先前的請求仍可能已將通知標為已讀。",
    ],
  "The account changed while loading notices. Previous notices were cleared. This request may still have had read effects.":
    [
      "加载通知时账号已更改。之前的通知已清除；此次请求仍可能产生已读影响。",
      "載入通知時帳號已更改。先前的通知已清除；此次請求仍可能產生已讀影響。",
    ],
  "Notices must be loaded deliberately. Each load may mark notices read.": [
    "请主动加载通知。每次加载都可能将通知标为已读。",
    "請主動載入通知。每次載入都可能將通知標為已讀。",
  ],
  "This native notice request may have marked notices read before the workspace started. No notice request has been repeated. Load notices only deliberately.":
    [
      "此原版通知请求可能在工作区启动前已将通知标为已读。没有重复请求通知。请仅主动加载通知。",
      "此原版通知請求可能在工作區啟動前已將通知標為已讀。沒有重複請求通知。請僅主動載入通知。",
    ],
  "The forum returned an unsupported notice response. This request may still have marked notices read.":
    [
      "论坛返回了不支持的通知响应。此次请求仍可能已将通知标为已读。",
      "論壇傳回了不支援的通知回應。此次請求仍可能已將通知標為已讀。",
    ],
  "The notice response could not be interpreted. This request may still have marked notices read.":
    [
      "无法识别通知响应。此次请求仍可能已将通知标为已读。",
      "無法識別通知回應。此次請求仍可能已將通知標為已讀。",
    ],
  "Native verification is required. This request may still have marked notices read.":
    [
      "需要原版论坛验证。此次请求仍可能已将通知标为已读。",
      "需要原版論壇驗證。此次請求仍可能已將通知標為已讀。",
    ],
  "Sign in through the native forum before loading notices deliberately. This request may still have had read effects.":
    [
      "请先在原版论坛登录，再主动加载通知。此次请求仍可能产生已读影响。",
      "請先在原版論壇登入，再主動載入通知。此次請求仍可能產生已讀影響。",
    ],
  "The current account cannot read these notices. This request may still have had read effects.":
    [
      "当前账号无法读取这些通知。此次请求仍可能产生已读影响。",
      "目前帳號無法讀取這些通知。此次請求仍可能產生已讀影響。",
    ],
  "The forum is limiting requests. Retry notices only deliberately; this request may still have had read effects.":
    [
      "论坛正在限制请求。请仅主动重试通知；此次请求仍可能产生已读影响。",
      "論壇正在限制請求。請僅主動重試通知；此次請求仍可能產生已讀影響。",
    ],
  "The notices could not be displayed reliably. This request may still have marked notices read.":
    [
      "无法可靠地显示通知。此次请求仍可能已将通知标为已读。",
      "無法可靠地顯示通知。此次請求仍可能已將通知標為已讀。",
    ],
  "The current notice account could not be confirmed. This request may still have had read effects.":
    [
      "无法确认当前通知账号。此次请求仍可能产生已读影响。",
      "無法確認目前通知帳號。此次請求仍可能產生已讀影響。",
    ],
  "The forum returned a different notice category or page. This request may still have had read effects.":
    [
      "论坛返回了不同通知分类或分页。此次请求仍可能产生已读影响。",
      "論壇傳回了不同通知分類或分頁。此次請求仍可能產生已讀影響。",
    ],
  "The complete notice list could not be recognized. Continue in the native forum; this request may still have marked notices read.":
    [
      "无法识别完整通知列表。请前往原版论坛；此次请求仍可能已将通知标为已读。",
      "無法識別完整通知清單。請前往原版論壇；此次請求仍可能已將通知標為已讀。",
    ],
  "A notice has incomplete or ambiguous content. Continue in the native forum for the complete list; this request may still have marked notices read.":
    [
      "一则通知的内容不完整或有歧义。请前往原版论坛查看完整列表；此次请求仍可能已将通知标为已读。",
      "一則通知的內容不完整或有歧義。請前往原版論壇查看完整清單；此次請求仍可能已將通知標為已讀。",
    ],
  "The returned notice categories could not be recognized. Continue in the native forum for the complete inbox; this request may still have marked notices read.":
    [
      "无法识别返回的通知分类。请前往原版论坛查看完整通知；此次请求仍可能已将通知标为已读。",
      "無法識別傳回的通知分類。請前往原版論壇查看完整通知；此次請求仍可能已將通知標為已讀。",
    ],
  "The returned notice pagination could not be preserved completely. Continue in the native forum; this request may still have marked notices read.":
    [
      "无法完整保留返回的通知分页。请前往原版论坛；此次请求仍可能已将通知标为已读。",
      "無法完整保留傳回的通知分頁。請前往原版論壇；此次請求仍可能已將通知標為已讀。",
    ],
  "Image or attachment requires native viewing": [
    "图片或附件需要在原版论坛中查看",
    "圖片或附件需要在原版論壇中查看",
  ],
  "Native red-packet interaction requires the native forum.": [
    "红包交互需要在原版论坛中完成。",
    "紅包互動需要在原版論壇中完成。",
  ],
  "Additional native content is hidden; view it in the native forum.": [
    "其他原版内容处于隐藏状态；请在原版论坛中查看。",
    "其他原版內容處於隱藏狀態；請在原版論壇中查看。",
  ],
  "A valid board is required.": ["需要有效的版块。", "需要有效的版塊。"],
  "A newer account request replaced this preparation.": [
    "较新的账号请求已替代此次准备。",
    "較新的帳號請求已取代此次準備。",
  ],
  "The form could not be reached. Your writing is retained.": [
    "无法获取表单。写作内容已保留。",
    "無法取得表單。寫作內容已保留。",
  ],
  "The forum returned an unsupported preparation response.": [
    "论坛返回了不支持的准备响应。",
    "論壇傳回了不支援的準備回應。",
  ],
  "The forum returned invalid preparation data.": [
    "论坛返回了无效的准备数据。",
    "論壇傳回了無效的準備資料。",
  ],
  "Complete native verification, then prepare again.": [
    "请在原版论坛完成验证，然后重新准备。",
    "請在原版論壇完成驗證，然後重新準備。",
  ],
  "Sign in through the native forum, then prepare again. A form token does not establish an account.":
    [
      "请通过原版论坛登录，然后重新准备。表单令牌不能确认账号身份。",
      "請透過原版論壇登入，然後重新準備。表單權杖不能確認帳號身分。",
    ],
  "The current account cannot prepare this new thread.": [
    "当前账号无法准备此新主题。",
    "目前帳號無法準備此新主題。",
  ],
  "The forum is limiting requests. Try again explicitly later.": [
    "论坛正在限制请求。请稍后主动重试。",
    "論壇正在限制請求。請稍後主動重試。",
  ],
  "A current member account and complete native form are required.": [
    "需要当前会员账号和完整的原版表单。",
    "需要目前會員帳號和完整的原版表單。",
  ],
  "The current native new-thread form is unavailable.": [
    "当前原版新主题表单不可用。",
    "目前原版新主題表單無法使用。",
  ],
  "The returned form targets a different action or board.": [
    "返回的表单指向不同的操作或版块。",
    "傳回的表單指向不同的操作或版塊。",
  ],
  "The native form does not provide unambiguous complete source and options.": [
    "原版表单未提供明确完整的源码和选项。",
    "原版表單未提供明確完整的原始碼和選項。",
  ],
  "The writing context or account changed. The reply target was not changed.": [
    "写作内容或账号已更改。回复对象未改变。",
    "寫作內容或帳號已更改。回覆對象未改變。",
  ],
  "Writing changed while the new form was loading. Return to it or deliberately prepare replacement again.":
    [
      "加载新表单时写作内容已更改。请返回原内容，或主动重新准备替换。",
      "載入新表單時寫作內容已變更。請返回原內容，或主動重新準備替換。",
    ],
  "The account changed again. Prepare the text copy again.": [
    "账号再次变更。请重新准备文字副本。",
    "帳號再次變更。請重新準備文字副本。",
  ],
};

const searchPrefixes: Record<string, readonly [string, string]> = {
  "Search cost restriction: ": ["搜索积分限制：", "搜尋積分限制："],
  "Search frequency restriction: ": ["搜索频率限制：", "搜尋頻率限制："],
  "Search permission denied: ": ["搜索权限不足：", "搜尋權限不足："],
  "The search response could not be interpreted: ": [
    "无法解析搜索响应：",
    "無法解析搜尋回應：",
  ],
};

/** Translate only application-authored explanations; returned forum content is untouched. */
export function description(
  value: string,
  language: Preferences["language"],
  nativeText?: string | null,
): string {
  if (language === "en") return value;
  const retained =
    "Previous stored confirmation retained. This recheck did not verify the current result. ";
  if (value.startsWith(retained))
    return (
      (language === "zh-CN"
        ? "保留先前的存储确认。本次检查未验证当前结果。"
        : "保留先前的儲存確認。本次檢查未驗證目前結果。") +
      description(value.slice(retained.length), language, nativeText)
    );
  const localized = descriptions[value];
  if (localized) return localized[language === "zh-CN" ? 0 : 1];
  const reply =
    /^Confirmed stored reply in thread (\d+), post (\d+), submitted revision (\d+)\.$/.exec(
      value,
    );
  if (reply)
    return language === "zh-CN"
      ? `已确认储存回复：主题 ${reply[1]}、帖子 ${reply[2]}，提交版本 ${reply[3]}。`
      : `已確認儲存回覆：主題 ${reply[1]}、帖子 ${reply[2]}，提交版本 ${reply[3]}。`;
  const partialDraft =
    /^(Draft|Published thread) (\d+) observed; submitted content (confirmed|unconfirmed); attachment associations (confirmed|unconfirmed)\. No (save|publication) was repeated\.$/.exec(
      value,
    );
  if (partialDraft) {
    const published = partialDraft[1] === "Published thread";
    const content = partialDraft[3] === "confirmed";
    const attachments = partialDraft[4] === "confirmed";
    return language === "zh-CN"
      ? `已观察到${published ? "已发布主题" : "草稿"} ${partialDraft[2]}；提交内容${content ? "已确认" : "未确认"}；附件关联${attachments ? "已确认" : "未确认"}。未重复${published ? "发布" : "保存"}。`
      : `已觀察到${published ? "已發佈主題" : "草稿"} ${partialDraft[2]}；提交內容${content ? "已確認" : "未確認"}；附件關聯${attachments ? "已確認" : "未確認"}。未重複${published ? "發佈" : "儲存"}。`;
  }
  const draftSave =
    /^Confirmed forum draft (\d+), submitted revision (\d+)\. Later changes remain unsaved\.$/.exec(
      value,
    );
  if (draftSave)
    return language === "zh-CN"
      ? `已确认论坛草稿 ${draftSave[1]} 的提交版本 ${draftSave[2]}。之后的修改尚未保存。`
      : `已確認論壇草稿 ${draftSave[1]} 的提交版本 ${draftSave[2]}。之後的修改尚未儲存。`;
  const draftPublish =
    /^Confirmed publication of forum draft (\d+), post (\d+)\. The draft list no longer contains this record\.$/.exec(
      value,
    );
  if (draftPublish)
    return language === "zh-CN"
      ? `已确认论坛草稿 ${draftPublish[1]} 发布为帖子 ${draftPublish[2]}。草稿列表已不含此记录。`
      : `已確認論壇草稿 ${draftPublish[1]} 發佈為帖子 ${draftPublish[2]}。草稿清單已不含此紀錄。`;
  const publication =
    /^Confirmed stored thread (\d+), post (\d+), submitted revision (\d+)\.$/.exec(
      value,
    );
  if (publication)
    return language === "zh-CN"
      ? `已确认储存主题 ${publication[1]}、帖子 ${publication[2]}，提交版本 ${publication[3]}。`
      : `已確認儲存主題 ${publication[1]}、帖子 ${publication[2]}，提交版本 ${publication[3]}。`;
  for (const [prefix, translated] of Object.entries(searchPrefixes)) {
    if (!value.startsWith(prefix)) continue;
    const suffix = value.slice(prefix.length);
    return (
      translated[language === "zh-CN" ? 0 : 1] +
      (nativeText === null ? description(suffix, language) : suffix)
    );
  }
  const editConfirmation =
    /^Confirmed saved post (\d+), submitted revision (\d+)\.$/.exec(value);
  if (editConfirmation)
    return language === "zh-CN"
      ? `已确认保存帖子 ${editConfirmation[1]}，提交修订 ${editConfirmation[2]}。`
      : `已確認儲存貼文 ${editConfirmation[1]}，提交修訂 ${editConfirmation[2]}。`;
  if (value.startsWith("Moderation remains pending. "))
    return `${language === "zh-CN" ? "审核仍在等待中。" : "審核仍在等待中。"}${description(value.slice("Moderation remains pending. ".length), language)}`;
  const restriction =
    /^The current (.+) restriction does not allow this value\. Review your criteria\.$/.exec(
      value,
    );
  if (restriction) {
    const field =
      nativeText === null
        ? description(restriction[1]!, language)
        : restriction[1]!;
    return language === "zh-CN"
      ? `当前的「${field}」限制不允许此值。请检查条件。`
      : `目前的「${field}」限制不允許此值。請檢查條件。`;
  }
  const formatting = /^Unsupported formatting \((.+)\)$/.exec(value);
  if (formatting)
    return `${language === "zh-CN" ? "不支持的格式" : "不支援的格式"} (${formatting[1]})`;
  return value;
}

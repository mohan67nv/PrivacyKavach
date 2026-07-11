class CopilotMessage {
  final String id;
  final bool isUser;
  final String content;
  final String? intent;
  final dynamic contextUsed;
  final bool flagged;
  final List<String> flagReasons;
  final DateTime timestamp;

  CopilotMessage({
    required this.id,
    required this.isUser,
    required this.content,
    this.intent,
    this.contextUsed,
    this.flagged = false,
    this.flagReasons = const [],
    required this.timestamp,
  });
}

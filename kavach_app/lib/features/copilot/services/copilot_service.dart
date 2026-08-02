import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/copilot_message.dart';

class CopilotService {
  final SupabaseClient _supabaseClient = Supabase.instance.client;

  Future<CopilotMessage> askQuestion(String question) async {
    try {
      final response = await _supabaseClient.functions.invoke(
        'copilot-query',
        body: {'question': question},
      );

      final data = response.data as Map<String, dynamic>;

      return CopilotMessage(
        id: DateTime.now().millisecondsSinceEpoch.toString(),
        isUser: false,
        content: data['answer'] ?? 'No answer provided.',
        intent: data['intent'],
        contextUsed: data['context_used'],
        flagged: data['flagged'] == true,
        flagReasons: (data['flag_reasons'] as List<dynamic>?)
                ?.map((e) => e.toString())
                .toList() ??
            const [],
        timestamp: DateTime.now(),
      );
    } catch (e) {
      return CopilotMessage(
        id: DateTime.now().millisecondsSinceEpoch.toString(),
        isUser: false,
        content: 'Failed to retrieve answer: $e',
        timestamp: DateTime.now(),
      );
    }
  }
}

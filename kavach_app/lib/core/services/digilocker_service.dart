import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';
import 'supabase_service.dart';

class DigiLockerService {
  final SupabaseService _supabase;
  
  DigiLockerService({required SupabaseService supabase}) : _supabase = supabase;
  static const String _digiLockerAuthUrl = 'https://digilocker.meripehchaan.gov.in/public/oauth2/1/authorize';
  static const String _clientId = 'YOUR_DIGILOCKER_CLIENT_ID'; // Replace in prod
  static const String _redirectUri = 'privacykavach://digilocker/callback';

  /// Initiates the DigiLocker OAuth2 flow
  Future<void> connectToDigiLocker() async {
    final url = Uri.parse(
        '$_digiLockerAuthUrl?response_type=code&client_id=$_clientId&redirect_uri=$_redirectUri&state=xyz');

    if (await canLaunchUrl(url)) {
      await launchUrl(url, mode: LaunchMode.externalApplication);
    } else {
      debugPrint('Could not launch DigiLocker URL');
      throw Exception('Failed to open DigiLocker Login');
    }
  }

  /// Handles the OAuth callback and exchanges the code for an access token
  Future<void> handleAuthCallback(String code) async {
    debugPrint('DigiLocker Auth Code Received: $code');
    try {
      final response = await _supabase.client.functions.invoke(
        'digilocker-exchange',
        body: {'code': code, 'state': 'xyz'},
      );
      
      if (response.status == 200) {
        debugPrint('DigiLocker Exchange Success: ${response.data}');
      } else {
        throw Exception('Exchange failed: ${response.data}');
      }
    } catch (e) {
      debugPrint('DigiLocker Error: $e');
      throw Exception('DigiLocker integration failed: $e');
    }
  }

  /// Mock function to simulate fetching a document
  Future<List<Map<String, dynamic>>> fetchDocuments() async {
    // In production, this would use the access token to call DigiLocker API
    await Future.delayed(const Duration(seconds: 2));
    return [
      {'name': 'Aadhaar Card', 'type': 'aadhaar', 'uri': 'digilocker://doc1'},
      {'name': 'PAN Verification Record', 'type': 'pan', 'uri': 'digilocker://doc2'},
    ];
  }
}

final digiLockerServiceProvider = Provider<DigiLockerService>((ref) {
  return DigiLockerService(
    supabase: ref.watch(supabaseServiceProvider),
  );
});

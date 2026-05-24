import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

/// Kavach Consent Widget (Sprint 4, stretch goal).
///
/// A self-contained Flutter widget wrapping the same public Consent SDK API
/// the JS <kavach-consent> widget uses (see
/// kavach-dashboard/public/sdk/kavach-consent.js and docs/api/openapi.yaml).
/// Deliberately depends only on `http`, not `supabase_flutter` -- this is
/// meant to be usable inside kavach_app AND, in principle, extracted into a
/// standalone pub package for a third-party Flutter app that has no other
/// Kavach dependency, mirroring the JS widget's "no other script needed"
/// design.
///
/// Usage:
/// ```dart
/// KavachConsentWidget(
///   apiKey: 'pk_live_...',
///   purposeCode: 'MARKETING',
///   onComplete: (status, consentRequestId) { ... },
/// )
/// ```
class KavachConsentWidget extends StatefulWidget {
  final String apiKey;
  final String purposeCode;
  final String languageCode;
  final String apiBase;
  final void Function(String status, String consentRequestId)? onComplete;

  const KavachConsentWidget({
    super.key,
    required this.apiKey,
    required this.purposeCode,
    this.languageCode = 'en',
    this.apiBase = 'https://wdfcnjhvfhabxewsnwvs.supabase.co/functions/v1',
    this.onComplete,
  });

  @override
  State<KavachConsentWidget> createState() => _KavachConsentWidgetState();
}

enum _ConsentStep { phone, notice, done }

class _KavachConsentWidgetState extends State<KavachConsentWidget> {
  final _phoneController = TextEditingController();
  _ConsentStep _step = _ConsentStep.phone;
  bool _loading = false;
  String? _error;
  String? _consentRequestId;
  String? _noticeText;
  String? _businessName;
  String? _finalStatus;

  @override
  void dispose() {
    _phoneController.dispose();
    super.dispose();
  }

  Future<Map<String, dynamic>> _call(String path, Map<String, dynamic> body) async {
    final response = await http.post(
      Uri.parse('${widget.apiBase}/$path'),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ${widget.apiKey}',
      },
      body: jsonEncode(body),
    );
    final data = jsonDecode(response.body) as Map<String, dynamic>;
    if (response.statusCode >= 400) {
      throw Exception(data['error'] ?? 'Something went wrong. Please try again.');
    }
    return data;
  }

  Future<void> _submitPhone() async {
    final phone = _phoneController.text.trim();
    if (!RegExp(r'^\d{10}$').hasMatch(phone)) {
      setState(() => _error = 'Enter a valid 10-digit phone number.');
      return;
    }
    setState(() {
      _error = null;
      _loading = true;
    });
    try {
      final data = await _call('sdk-create-consent-request', {
        'purposeCode': widget.purposeCode,
        'dataPrincipalPhone': phone,
        'languageCode': widget.languageCode,
      });
      setState(() {
        _consentRequestId = data['consentRequestId'] as String?;
        _noticeText = data['noticeText'] as String?;
        _businessName = data['businessName'] as String?;
        _step = _ConsentStep.notice;
      });
    } catch (e) {
      setState(() => _error = e.toString().replaceFirst('Exception: ', ''));
    } finally {
      setState(() => _loading = false);
    }
  }

  Future<void> _respond(String decision) async {
    setState(() {
      _error = null;
      _loading = true;
    });
    try {
      final data = await _call('sdk-respond-consent', {
        'consentRequestId': _consentRequestId,
        'decision': decision,
      });
      final status = data['status'] as String;
      setState(() {
        _finalStatus = status;
        _step = _ConsentStep.done;
      });
      widget.onComplete?.call(status, _consentRequestId!);
    } catch (e) {
      setState(() => _error = e.toString().replaceFirst('Exception: ', ''));
    } finally {
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      constraints: const BoxConstraints(maxWidth: 420),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: const Color(0xFFE2E2E7)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          ..._buildStepContent(),
          const SizedBox(height: 12),
          const Text(
            'Secured by Kavach · DPDP Act 2023',
            textAlign: TextAlign.center,
            style: TextStyle(fontSize: 10, color: Color(0xFFA1A1AA)),
          ),
        ],
      ),
    );
  }

  List<Widget> _buildStepContent() {
    switch (_step) {
      case _ConsentStep.phone:
        return [
          const Text('Consent Required', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
          const SizedBox(height: 8),
          const Text(
            "Enter your phone number to continue. We'll ask you to confirm consent under the DPDP Act 2023.",
            style: TextStyle(fontSize: 12, color: Color(0xFF52525B)),
          ),
          const SizedBox(height: 12),
          if (_error != null) _errorText(),
          TextField(
            controller: _phoneController,
            keyboardType: TextInputType.phone,
            maxLength: 10,
            decoration: const InputDecoration(
              hintText: '10-digit mobile number',
              counterText: '',
              border: OutlineInputBorder(borderRadius: BorderRadius.all(Radius.circular(8))),
            ),
          ),
          const SizedBox(height: 10),
          _primaryButton(_loading ? 'Please wait...' : 'Continue', _loading ? null : _submitPhone),
        ];
      case _ConsentStep.notice:
        return [
          Text(
            _businessName != null ? '$_businessName requests your consent' : 'Consent Required',
            style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 8),
          Text(_noticeText ?? '', style: const TextStyle(fontSize: 12, color: Color(0xFF52525B))),
          const SizedBox(height: 12),
          if (_error != null) _errorText(),
          Row(
            children: [
              Expanded(
                child: OutlinedButton(
                  onPressed: _loading ? null : () => _respond('deny'),
                  child: const Text('Decline'),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: _primaryButton('I Consent', _loading ? null : () => _respond('grant')),
              ),
            ],
          ),
        ];
      case _ConsentStep.done:
        final granted = _finalStatus == 'active';
        return [
          Text(
            granted ? 'Thank you' : 'Consent declined',
            style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 8),
          Text(
            granted
                ? 'Your consent has been recorded.'
                : 'Your decision has been recorded. No data will be processed for this purpose.',
            style: const TextStyle(fontSize: 12, color: Color(0xFF52525B)),
          ),
        ];
    }
  }

  Widget _errorText() => Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: Text(_error!, style: const TextStyle(fontSize: 12, color: Color(0xFFDC2626))),
      );

  Widget _primaryButton(String label, VoidCallback? onPressed) {
    return ElevatedButton(
      onPressed: onPressed,
      style: ElevatedButton.styleFrom(
        backgroundColor: const Color(0xFF4F46E5),
        foregroundColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
        padding: const EdgeInsets.symmetric(vertical: 12),
      ),
      child: Text(label, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
    );
  }
}

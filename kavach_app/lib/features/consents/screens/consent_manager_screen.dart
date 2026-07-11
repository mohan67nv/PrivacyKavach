import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/services/consent_sdk_key_service.dart';
import '../../../core/widgets/kavach_consent_widget.dart';

/// In-person consent capture: a staff member hands their device to a
/// customer, who reviews the notice and taps Grant/Deny themselves --
/// a digital equivalent of the existing verbal_recorded/paper_scanned
/// consent_type rows, using the same Consent SDK API a third-party
/// website embeds (see KavachConsentWidget's own doc comment). Needs a
/// tenant Consent SDK publishable key, generated once from
/// Dashboard -> Settings -> Consent SDK and pasted in here; stored
/// on-device via ConsentSdkKeyService since there is no server-side
/// "retrieve my key" endpoint.
class ConsentManagerScreen extends ConsumerStatefulWidget {
  const ConsentManagerScreen({super.key});

  @override
  ConsumerState<ConsentManagerScreen> createState() => _ConsentManagerScreenState();
}

class _ConsentManagerScreenState extends ConsumerState<ConsentManagerScreen> {
  final _keyService = ConsentSdkKeyService();
  final _keyController = TextEditingController();

  bool _loading = true;
  String? _apiKey;
  List<Map<String, dynamic>> _purposes = [];
  String? _selectedPurposeCode;
  String? _error;

  @override
  void initState() {
    super.initState();
    _init();
  }

  @override
  void dispose() {
    _keyController.dispose();
    super.dispose();
  }

  Future<void> _init() async {
    final savedKey = await _keyService.getKey();
    if (savedKey != null) {
      await _loadPurposes();
    }
    setState(() {
      _apiKey = savedKey;
      _loading = false;
    });
  }

  Future<void> _loadPurposes() async {
    try {
      final rows = await Supabase.instance.client
          .from('purpose_catalog')
          .select('code, description')
          .order('code');
      setState(() {
        _purposes = List<Map<String, dynamic>>.from(rows as List);
        _selectedPurposeCode ??= _purposes.isNotEmpty ? _purposes.first['code'] as String : null;
      });
    } catch (e) {
      setState(() => _error = 'Failed to load consent purposes: $e');
    }
  }

  Future<void> _saveKey() async {
    final key = _keyController.text.trim();
    if (!key.startsWith('pk_live_') && !key.startsWith('pk_test_')) {
      setState(() => _error = 'That doesn\'t look like a Consent SDK key (should start with pk_live_ or pk_test_).');
      return;
    }
    setState(() {
      _error = null;
      _loading = true;
    });
    await _keyService.saveKey(key);
    await _loadPurposes();
    setState(() {
      _apiKey = key;
      _keyController.clear();
      _loading = false;
    });
  }

  Future<void> _changeKey() async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Change Consent SDK key?'),
        content: const Text('This removes the saved key from this device. You\'ll need to paste a key again to capture consent.'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Cancel')),
          TextButton(onPressed: () => Navigator.pop(ctx, true), child: const Text('Remove')),
        ],
      ),
    );
    if (confirmed != true) return;
    await _keyService.clearKey();
    setState(() {
      _apiKey = null;
      _purposes = [];
      _selectedPurposeCode = null;
    });
  }

  void _startCapture() {
    if (_apiKey == null || _selectedPurposeCode == null) return;
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      builder: (ctx) => Padding(
        padding: EdgeInsets.only(
          left: 16, right: 16, top: 24,
          bottom: MediaQuery.of(ctx).viewInsets.bottom + 24,
        ),
        child: SingleChildScrollView(
          child: Center(
            child: KavachConsentWidget(
              apiKey: _apiKey!,
              purposeCode: _selectedPurposeCode!,
              onComplete: (status, consentRequestId) {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(content: Text(
                    status == 'active' ? 'Consent recorded.' : 'Decline recorded.',
                  )),
                );
              },
            ),
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.backgroundColor(context),
      appBar: AppBar(
        title: Text('Consent Manager', style: AppTheme.h3.copyWith(color: AppTheme.primaryTextColor(context))),
        backgroundColor: Colors.transparent,
        elevation: 0,
        iconTheme: IconThemeData(color: AppTheme.primaryTextColor(context)),
        actions: [
          if (_apiKey != null)
            IconButton(
              icon: const Icon(Icons.key_off_outlined),
              tooltip: 'Change Consent SDK key',
              onPressed: _changeKey,
            ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _apiKey == null
              ? _buildKeySetup()
              : _buildCaptureFlow(),
    );
  }

  Widget _buildKeySetup() {
    return Padding(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text('Set up in-person consent capture', style: AppTheme.h3.copyWith(color: AppTheme.primaryTextColor(context))),
          const SizedBox(height: 8),
          Text(
            'Generate a Consent SDK API key from the Kavach Dashboard under Settings, then paste it below. '
            'It\'s stored securely on this device only.',
            style: AppTheme.bodyMd.copyWith(color: AppTheme.secondaryTextColor(context)),
          ),
          const SizedBox(height: 16),
          if (_error != null)
            Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: Text(_error!, style: const TextStyle(color: Colors.red, fontSize: 12)),
            ),
          TextField(
            controller: _keyController,
            obscureText: true,
            decoration: const InputDecoration(
              hintText: 'pk_live_...',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 12),
          ElevatedButton(onPressed: _saveKey, child: const Text('Save Key')),
        ],
      ),
    );
  }

  Widget _buildCaptureFlow() {
    return Padding(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text('Capture consent in person', style: AppTheme.h3.copyWith(color: AppTheme.primaryTextColor(context))),
          const SizedBox(height: 8),
          Text(
            'Select what you\'re collecting consent for, then hand this device to the customer.',
            style: AppTheme.bodyMd.copyWith(color: AppTheme.secondaryTextColor(context)),
          ),
          const SizedBox(height: 16),
          if (_error != null)
            Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: Text(_error!, style: const TextStyle(color: Colors.red, fontSize: 12)),
            ),
          if (_purposes.isEmpty)
            Text('No consent purposes configured yet.', style: AppTheme.bodyMd.copyWith(color: AppTheme.secondaryTextColor(context)))
          else ...[
            DropdownButtonFormField<String>(
              initialValue: _selectedPurposeCode,
              decoration: const InputDecoration(labelText: 'Purpose', border: OutlineInputBorder()),
              items: _purposes
                  .map((p) => DropdownMenuItem(
                        value: p['code'] as String,
                        child: Text(p['description'] as String? ?? p['code'] as String, overflow: TextOverflow.ellipsis),
                      ))
                  .toList(),
              onChanged: (v) => setState(() => _selectedPurposeCode = v),
            ),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: _selectedPurposeCode == null ? null : _startCapture,
              child: const Text('Start Consent Capture'),
            ),
          ],
        ],
      ),
    );
  }
}

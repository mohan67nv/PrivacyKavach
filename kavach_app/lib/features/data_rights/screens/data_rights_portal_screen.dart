import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

class DataRightsPortalScreen extends ConsumerStatefulWidget {
  const DataRightsPortalScreen({super.key});

  @override
  ConsumerState<DataRightsPortalScreen> createState() => _DataRightsPortalScreenState();
}

class _DataRightsPortalScreenState extends ConsumerState<DataRightsPortalScreen> {
  final TextEditingController _phoneController = TextEditingController();
  final TextEditingController _otpController = TextEditingController();
  bool _isOtpSent = false;
  bool _isAuthenticated = false;
  bool _isLoading = false;
  String _dataPrincipalId = '';
  String _otpToken = '';

  Future<void> _sendOtp() async {
    setState(() => _isLoading = true);
    try {
      // Trigger OTP edge function via Supabase
      await Supabase.instance.client.functions.invoke(
        'send-otp',
        body: {'phone': _phoneController.text},
      );
      setState(() {
        _isOtpSent = true;
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: $e')));
      }
    }
  }

  Future<void> _verifyOtp() async {
    setState(() => _isLoading = true);
    try {
      // In production, this would return a session or principal ID
      _dataPrincipalId = _phoneController.text; // Mocking ID as phone for now
      _otpToken = _otpController.text;
      setState(() {
        _isAuthenticated = true;
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Invalid OTP')));
    }
  }

  Future<void> _invokeRight(String functionName, Map<String, dynamic> additionalParams) async {
    setState(() => _isLoading = true);
    try {
      final response = await Supabase.instance.client.functions.invoke(
        functionName,
        body: {
          'dataPrincipalId': _dataPrincipalId,
          'otpToken': _otpToken,
          ...additionalParams,
        },
      );
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Request Processed: ${response.data}')),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Failed: $e')));
      }
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (!_isAuthenticated) {
      return Scaffold(
        appBar: AppBar(title: const Text('Data Principal Rights Portal')),
        body: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.security, size: 64, color: Colors.blue),
              const SizedBox(height: 24),
              const Text(
                'Verify your identity to access your DPDP rights.',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 18),
              ),
              const SizedBox(height: 32),
              if (!_isOtpSent) ...[
                TextField(
                  controller: _phoneController,
                  decoration: const InputDecoration(labelText: 'Phone Number', border: OutlineInputBorder()),
                  keyboardType: TextInputType.phone,
                ),
                const SizedBox(height: 16),
                ElevatedButton(
                  onPressed: _isLoading ? null : _sendOtp,
                  child: _isLoading ? const CircularProgressIndicator() : const Text('Send OTP'),
                ),
              ] else ...[
                TextField(
                  controller: _otpController,
                  decoration: const InputDecoration(labelText: 'Enter OTP', border: OutlineInputBorder()),
                  keyboardType: TextInputType.number,
                ),
                const SizedBox(height: 16),
                ElevatedButton(
                  onPressed: _isLoading ? null : _verifyOtp,
                  child: _isLoading ? const CircularProgressIndicator() : const Text('Verify'),
                ),
              ]
            ],
          ),
        ),
      );
    }

    return Scaffold(
      appBar: AppBar(title: const Text('Your Privacy Dashboard')),
      body: _isLoading 
        ? const Center(child: CircularProgressIndicator())
        : ListView(
            padding: const EdgeInsets.all(16),
            children: [
              const Text('Under the DPDP Act, you have the right to control your data.', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w500)),
              const SizedBox(height: 24),
              _buildRightCard(
                icon: Icons.list_alt,
                title: 'Right to Access',
                description: 'View a summary of all personal data held by this business.',
                onTap: () => _invokeRight('process-access-request', {}),
              ),
              _buildRightCard(
                icon: Icons.edit,
                title: 'Right to Correct',
                description: 'Request an update or correction to inaccurate data.',
                onTap: () => _invokeRight('process-correction', {'inventoryId': 'test-id', 'newMetadata': {}}),
              ),
              _buildRightCard(
                icon: Icons.delete_forever,
                title: 'Right to Erasure',
                description: 'Permanently delete your personal data from the vault.',
                onTap: () => _invokeRight('process-erasure', {}),
              ),
              _buildRightCard(
                icon: Icons.person_add,
                title: 'Right to Nominate',
                description: 'Nominate a legal representative in case of incapacity.',
                onTap: () => _invokeRight('process-nomination', {'nomineeDetails': {'name': 'John Doe', 'phone': '123456'}}),
              ),
            ],
          ),
    );
  }

  Widget _buildRightCard({required IconData icon, required String title, required String description, required VoidCallback onTap}) {
    return Card(
      elevation: 2,
      margin: const EdgeInsets.only(bottom: 16),
      child: ListTile(
        leading: CircleAvatar(child: Icon(icon)),
        title: Text(title, style: const TextStyle(fontWeight: FontWeight.bold)),
        subtitle: Text(description),
        trailing: const Icon(Icons.arrow_forward_ios, size: 16),
        onTap: onTap,
      ),
    );
  }
}

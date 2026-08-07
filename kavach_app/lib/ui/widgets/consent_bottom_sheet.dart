import 'package:flutter/material.dart';

class ConsentBottomSheet extends StatefulWidget {
  final String inventoryId;
  final Function(String manualPurpose) onConsentGranted;

  const ConsentBottomSheet({
    super.key,
    required this.inventoryId,
    required this.onConsentGranted,
  });

  @override
  State<ConsentBottomSheet> createState() => _ConsentBottomSheetState();
}

class _ConsentBottomSheetState extends State<ConsentBottomSheet> {
  String? _selectedPurpose;

  final List<String> _purposes = [
    'KYC / Identity Verification',
    'Loan Application',
    'Account Opening',
    'Auditing / Compliance',
    'Other',
  ];

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(24.0),
      decoration: const BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      // The outer Container's BoxDecoration paints as a DecoratedBox, which
      // hides the RadioListTiles' (ListTile-based) ink splashes/background
      // painting since they need a Material ancestor to paint onto --
      // MaterialType.transparency adds that ancestor without rendering any
      // visible box of its own, so the sheet's own white/rounded background
      // above is unaffected.
      child: Material(
        type: MaterialType.transparency,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Data Protection Consent',
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.bold,
                color: Colors.black87,
              ),
            ),
            const SizedBox(height: 12),
            const Text(
              'As per the DPDP Act, please specify the purpose of collecting this PII before it is encrypted and vaulted.',
              style: TextStyle(fontSize: 14, color: Colors.black54),
            ),
            const SizedBox(height: 24),
            const Text(
              'Purpose of Collection',
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w600,
              ),
            ),
            const SizedBox(height: 12),
            ..._purposes.map((purpose) => RadioListTile<String>(
                  title: Text(purpose),
                  // ignore: deprecated_member_use
                  value: purpose,
                  // ignore: deprecated_member_use
                  groupValue: _selectedPurpose,
                  // ignore: deprecated_member_use
                  onChanged: (value) {
                    setState(() {
                      _selectedPurpose = value;
                    });
                  },
                  contentPadding: EdgeInsets.zero,
                  activeColor: Colors.blueAccent,
                )),
            const SizedBox(height: 24),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.blueAccent,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
                onPressed: _selectedPurpose == null
                    ? null
                    : () {
                        widget.onConsentGranted(_selectedPurpose!);
                        Navigator.of(context).pop();
                      },
                child: const Text(
                  'Confirm & Vault',
                  style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                      color: Colors.white),
                ),
              ),
            ),
            const SizedBox(height: 16),
          ],
        ),
      ),
    );
  }
}

/// Helper to show the bottom sheet
Future<void> showConsentBottomSheet(
  BuildContext context, {
  required String inventoryId,
  required Function(String manualPurpose) onConsentGranted,
}) {
  return showModalBottomSheet(
    context: context,
    isScrollControlled: true,
    backgroundColor: Colors.transparent,
    builder: (context) => ConsentBottomSheet(
      inventoryId: inventoryId,
      onConsentGranted: onConsentGranted,
    ),
  );
}

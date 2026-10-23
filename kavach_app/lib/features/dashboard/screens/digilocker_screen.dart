import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/services/digilocker_service.dart';

class DigiLockerScreen extends ConsumerWidget {
  const DigiLockerScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final digiLockerService = ref.watch(digiLockerServiceProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('DigiLocker Integration'),
        backgroundColor: AppTheme.surfaceColor(context),
      ),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.security_rounded, size: 80, color: Theme.of(context).primaryColor),
              const SizedBox(height: 24),
              Text(
                'Import Verified Documents',
                style: AppTheme.h3.copyWith(color: AppTheme.primaryTextColor(context)),
              ),
              const SizedBox(height: 16),
              Text(
                'Connect to DigiLocker to securely import your Aadhaar, PAN, and other official documents without ever storing physical images on your device.',
                textAlign: TextAlign.center,
                style: AppTheme.body1.copyWith(color: AppTheme.secondaryTextColor(context)),
              ),
              const SizedBox(height: 48),
              ElevatedButton.icon(
                onPressed: () async {
                  try {
                    await digiLockerService.connectToDigiLocker();
                  } catch (e) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(content: Text(e.toString())),
                    );
                  }
                },
                icon: const Icon(Icons.link),
                label: const Text('Connect DigiLocker'),
                style: ElevatedButton.styleFrom(
                  padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 16),
                  textStyle: AppTheme.buttonText,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

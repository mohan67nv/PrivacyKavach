import 'package:flutter/material.dart';
import '../../../core/theme/app_theme.dart';

class DigiLockerScreen extends StatelessWidget {
  const DigiLockerScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('DigiLocker Integration'),
        backgroundColor: AppTheme.surfaceColor(context),
      ),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.account_balance_wallet_rounded, size: 64, color: Theme.of(context).primaryColor),
            const SizedBox(height: 16),
            Text(
              'DigiLocker Features Coming Soon',
              style: AppTheme.h3.copyWith(color: AppTheme.primaryTextColor(context)),
            ),
          ],
        ),
      ),
    );
  }
}

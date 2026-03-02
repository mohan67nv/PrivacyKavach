import 'package:flutter/material.dart';
import '../../../core/theme/app_theme.dart';

class UploadScreen extends StatelessWidget {
  const UploadScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Upload Document'),
        backgroundColor: AppTheme.surfaceColor(context),
      ),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.cloud_upload_outlined, size: 64, color: Theme.of(context).primaryColor),
            const SizedBox(height: 16),
            Text(
              'Upload Feature Coming Soon',
              style: AppTheme.h3.copyWith(color: AppTheme.primaryTextColor(context)),
            ),
          ],
        ),
      ),
    );
  }
}

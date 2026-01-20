import 'package:flutter/material.dart';
import '../../../core/theme/app_theme.dart';

class ConsentManagerScreen extends StatelessWidget {
  const ConsentManagerScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.backgroundColor(context),
      appBar: AppBar(
        title: Text('Consent Manager', style: AppTheme.h3.copyWith(color: AppTheme.primaryTextColor(context))),
        backgroundColor: Colors.transparent,
        elevation: 0,
        iconTheme: IconThemeData(color: AppTheme.primaryTextColor(context)),
      ),
      body: Center(
        child: Text('Consent Manager Coming Soon', style: AppTheme.bodyMd.copyWith(color: AppTheme.secondaryTextColor(context))),
      ),
    );
  }
}

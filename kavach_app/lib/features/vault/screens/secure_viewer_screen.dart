import 'package:flutter/material.dart';

class SecureViewerScreen extends StatelessWidget {
  final String documentId;
  const SecureViewerScreen({super.key, required this.documentId});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Secure Viewer')),
      body: Center(child: Text('Secure Viewer Screen Stub for $documentId')),
    );
  }
}

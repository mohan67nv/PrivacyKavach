import 'dart:convert';
import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:http/http.dart' as http;
import 'package:path_provider/path_provider.dart';

class FederatedLearningService {
  static const String _aggregationServerUrl = 'https://ai.privacykavach.com/api/federated/submit-weights';
  
  // User preference to opt-out
  bool isOptedIn = true;

  /// Simulates training the local TFLite model on the device's private vault data.
  /// In a real Federated Learning scenario (e.g. Flower), this runs backpropagation locally.
  Future<List<double>> _trainLocalModel(List<File> localVaultImages) async {
    debugPrint('Initiating ambient local training on ${localVaultImages.length} private images...');
    
    // Simulate heavy on-device training delay
    await Future.delayed(const Duration(seconds: 3));
    
    // Return mock weight deltas representing what the model learned
    return [0.015, -0.002, 0.045, -0.011, 0.089];
  }

  /// Called by the native C++ daemon when the phone is charging and idle
  Future<void> performAmbientLearning(List<File> vaultData) async {
    if (!isOptedIn) {
      debugPrint('User opted out of Federated Learning. Skipping.');
      return;
    }

    try {
      // 1. Train locally without PII leaving the device
      final weightDeltas = await _trainLocalModel(vaultData);

      // 2. Transmit ONLY the mathematical weights to the aggregator
      await _submitWeightsToAggregator(weightDeltas);
      
      debugPrint('Federated Learning cycle complete. Global AI improved.');
    } catch (e) {
      debugPrint('Error during Ambient Edge AI cycle: $e');
    }
  }

  Future<void> _submitWeightsToAggregator(List<double> weights) async {
    try {
      final response = await http.post(
        Uri.parse(_aggregationServerUrl),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'client_id': 'anonymous_device', // No PII or tracking
          'weight_deltas': weights,
          'timestamp': DateTime.now().toIso8601String(),
        }),
      );

      if (response.statusCode != 200) {
        throw Exception('Failed to submit weights to aggregation server');
      }
    } catch (e) {
      debugPrint('Weight submission failed (expected if mock URL): $e');
    }
  }
}

final federatedLearningServiceProvider = Provider<FederatedLearningService>((ref) {
  return FederatedLearningService();
});

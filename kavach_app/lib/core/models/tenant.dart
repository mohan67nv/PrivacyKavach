import 'package:freezed_annotation/freezed_annotation.dart';

part 'tenant.freezed.dart';
part 'tenant.g.dart';

/// Tenant (Business) model
@freezed
class Tenant with _$Tenant {
  const factory Tenant({
    required String id,
    String? gstin,
    required String businessName,
    required String industry,
    required String onboardingType,
    required String primaryPhone,
    required String primaryEmail,
    String? city,
    String? state,
    String? pincode,
    @Default('solo') String subscriptionPlan,
    @Default('trial') String subscriptionStatus,
    DateTime? subscriptionExpiresAt,
    @Default(0.0) double complianceScore,
    @Default(0) int totalPiiVaulted,
    @Default(0) int totalConsentsCollected,
    String? encryptionKeyId,
    String? s3Prefix,
    @Default(0.80) double detectionThreshold,
    @Default(true) bool autoVaultEnabled,
    @Default(false) bool galleryScanEnabled,
    DateTime? createdAt,
    DateTime? updatedAt,
    @Default(true) bool isActive,
  }) = _Tenant;

  factory Tenant.fromJson(Map<String, dynamic> json) => _$TenantFromJson(json);
}

/// Industry config for a tenant
extension TenantExtensions on Tenant {
  bool get isEnterprise => subscriptionPlan == 'enterprise';
  bool get isPro => subscriptionPlan == 'partner' || isEnterprise;
  bool get isTrial => subscriptionStatus == 'trial';
  bool get isExpired => subscriptionStatus == 'expired';

  /// Get display name for industry
  String get industryDisplayName {
    const names = {
      'diagnostic_lab': 'Diagnostic Lab',
      'hospital': 'Hospital & Clinic',
      'visa_agent': 'Visa & Travel Agent',
      'real_estate': 'Real Estate',
      'jewelry': 'Jewelry Shop',
      'nbfc': 'NBFC & Microfinance',
      'coaching_center': 'Coaching Center',
      'ca_firm': 'CA Firm',
      'marriage_bureau': 'Marriage Bureau',
      'school': 'School & College',
      'finance_company': 'Finance Company',
      'automotive': 'Automotive Dealer',
      'ecommerce': 'E-commerce',
      'other': 'Other',
    };
    return names[industry] ?? 'Other';
  }

  /// Get compliance status text
  String get complianceStatus {
    if (complianceScore >= 90) return 'Excellent';
    if (complianceScore >= 75) return 'Good';
    if (complianceScore >= 50) return 'Fair';
    return 'Needs Attention';
  }
}

// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'tenant.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_$TenantImpl _$$TenantImplFromJson(Map<String, dynamic> json) => _$TenantImpl(
      id: json['id'] as String,
      gstin: json['gstin'] as String?,
      businessName: json['businessName'] as String,
      industry: json['industry'] as String,
      onboardingType: json['onboardingType'] as String,
      primaryPhone: json['primaryPhone'] as String,
      primaryEmail: json['primaryEmail'] as String,
      city: json['city'] as String?,
      state: json['state'] as String?,
      pincode: json['pincode'] as String?,
      subscriptionPlan: json['subscriptionPlan'] as String? ?? 'solo',
      subscriptionStatus: json['subscriptionStatus'] as String? ?? 'trial',
      subscriptionExpiresAt: json['subscriptionExpiresAt'] == null
          ? null
          : DateTime.parse(json['subscriptionExpiresAt'] as String),
      complianceScore: (json['complianceScore'] as num?)?.toDouble() ?? 0.0,
      totalPiiVaulted: json['totalPiiVaulted'] as int? ?? 0,
      totalConsentsCollected: json['totalConsentsCollected'] as int? ?? 0,
      encryptionKeyId: json['encryptionKeyId'] as String?,
      s3Prefix: json['s3Prefix'] as String?,
      detectionThreshold:
          (json['detectionThreshold'] as num?)?.toDouble() ?? 0.80,
      autoVaultEnabled: json['autoVaultEnabled'] as bool? ?? true,
      galleryScanEnabled: json['galleryScanEnabled'] as bool? ?? false,
      createdAt: json['createdAt'] == null
          ? null
          : DateTime.parse(json['createdAt'] as String),
      updatedAt: json['updatedAt'] == null
          ? null
          : DateTime.parse(json['updatedAt'] as String),
      isActive: json['isActive'] as bool? ?? true,
    );

Map<String, dynamic> _$$TenantImplToJson(_$TenantImpl instance) =>
    <String, dynamic>{
      'id': instance.id,
      'gstin': instance.gstin,
      'businessName': instance.businessName,
      'industry': instance.industry,
      'onboardingType': instance.onboardingType,
      'primaryPhone': instance.primaryPhone,
      'primaryEmail': instance.primaryEmail,
      'city': instance.city,
      'state': instance.state,
      'pincode': instance.pincode,
      'subscriptionPlan': instance.subscriptionPlan,
      'subscriptionStatus': instance.subscriptionStatus,
      'subscriptionExpiresAt':
          instance.subscriptionExpiresAt?.toIso8601String(),
      'complianceScore': instance.complianceScore,
      'totalPiiVaulted': instance.totalPiiVaulted,
      'totalConsentsCollected': instance.totalConsentsCollected,
      'encryptionKeyId': instance.encryptionKeyId,
      's3Prefix': instance.s3Prefix,
      'detectionThreshold': instance.detectionThreshold,
      'autoVaultEnabled': instance.autoVaultEnabled,
      'galleryScanEnabled': instance.galleryScanEnabled,
      'createdAt': instance.createdAt?.toIso8601String(),
      'updatedAt': instance.updatedAt?.toIso8601String(),
      'isActive': instance.isActive,
    };

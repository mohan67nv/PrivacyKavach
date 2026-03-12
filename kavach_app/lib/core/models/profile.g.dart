// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'profile.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_$ProfileImpl _$$ProfileImplFromJson(Map<String, dynamic> json) =>
    _$ProfileImpl(
      id: json['id'] as String,
      tenantId: json['tenantId'] as String?,
      phone: json['phone'] as String,
      fullName: json['fullName'] as String?,
      email: json['email'] as String?,
      avatarUrl: json['avatarUrl'] as String?,
      role: json['role'] as String,
      department: json['department'] as String?,
      permissions: (json['permissions'] as Map<String, dynamic>?)?.map(
            (k, e) => MapEntry(k, e as bool),
          ) ??
          const {},
      deviceId: json['deviceId'] as String?,
      fcmToken: json['fcmToken'] as String?,
      appVersion: json['appVersion'] as String?,
      biometricEnabled: json['biometricEnabled'] as bool? ?? false,
      lastLogin: json['lastLogin'] == null
          ? null
          : DateTime.parse(json['lastLogin'] as String),
      lastActiveAt: json['lastActiveAt'] == null
          ? null
          : DateTime.parse(json['lastActiveAt'] as String),
      caLicenseNumber: json['caLicenseNumber'] as String?,
      createdAt: json['createdAt'] == null
          ? null
          : DateTime.parse(json['createdAt'] as String),
      updatedAt: json['updatedAt'] == null
          ? null
          : DateTime.parse(json['updatedAt'] as String),
      isActive: json['isActive'] as bool? ?? true,
    );

Map<String, dynamic> _$$ProfileImplToJson(_$ProfileImpl instance) =>
    <String, dynamic>{
      'id': instance.id,
      'tenantId': instance.tenantId,
      'phone': instance.phone,
      'fullName': instance.fullName,
      'email': instance.email,
      'avatarUrl': instance.avatarUrl,
      'role': instance.role,
      'department': instance.department,
      'permissions': instance.permissions,
      'deviceId': instance.deviceId,
      'fcmToken': instance.fcmToken,
      'appVersion': instance.appVersion,
      'biometricEnabled': instance.biometricEnabled,
      'lastLogin': instance.lastLogin?.toIso8601String(),
      'lastActiveAt': instance.lastActiveAt?.toIso8601String(),
      'caLicenseNumber': instance.caLicenseNumber,
      'createdAt': instance.createdAt?.toIso8601String(),
      'updatedAt': instance.updatedAt?.toIso8601String(),
      'isActive': instance.isActive,
    };

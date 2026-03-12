// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'tenant.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

T _$identity<T>(T value) => value;

final _privateConstructorUsedError = UnsupportedError(
    'It seems like you constructed your class using `MyClass._()`. This constructor is only meant to be used by freezed and you are not supposed to need it nor use it.\nPlease check the documentation here for more information: https://github.com/rrousselGit/freezed#adding-getters-and-methods-to-our-models');

Tenant _$TenantFromJson(Map<String, dynamic> json) {
  return _Tenant.fromJson(json);
}

/// @nodoc
mixin _$Tenant {
  String get id => throw _privateConstructorUsedError;
  String? get gstin => throw _privateConstructorUsedError;
  String get businessName => throw _privateConstructorUsedError;
  String get industry => throw _privateConstructorUsedError;
  String get onboardingType => throw _privateConstructorUsedError;
  String get primaryPhone => throw _privateConstructorUsedError;
  String get primaryEmail => throw _privateConstructorUsedError;
  String? get city => throw _privateConstructorUsedError;
  String? get state => throw _privateConstructorUsedError;
  String? get pincode => throw _privateConstructorUsedError;
  String get subscriptionPlan => throw _privateConstructorUsedError;
  String get subscriptionStatus => throw _privateConstructorUsedError;
  DateTime? get subscriptionExpiresAt => throw _privateConstructorUsedError;
  double get complianceScore => throw _privateConstructorUsedError;
  int get totalPiiVaulted => throw _privateConstructorUsedError;
  int get totalConsentsCollected => throw _privateConstructorUsedError;
  String? get encryptionKeyId => throw _privateConstructorUsedError;
  String? get s3Prefix => throw _privateConstructorUsedError;
  double get detectionThreshold => throw _privateConstructorUsedError;
  bool get autoVaultEnabled => throw _privateConstructorUsedError;
  bool get galleryScanEnabled => throw _privateConstructorUsedError;
  DateTime? get createdAt => throw _privateConstructorUsedError;
  DateTime? get updatedAt => throw _privateConstructorUsedError;
  bool get isActive => throw _privateConstructorUsedError;

  Map<String, dynamic> toJson() => throw _privateConstructorUsedError;
  @JsonKey(ignore: true)
  $TenantCopyWith<Tenant> get copyWith => throw _privateConstructorUsedError;
}

/// @nodoc
abstract class $TenantCopyWith<$Res> {
  factory $TenantCopyWith(Tenant value, $Res Function(Tenant) then) =
      _$TenantCopyWithImpl<$Res, Tenant>;
  @useResult
  $Res call(
      {String id,
      String? gstin,
      String businessName,
      String industry,
      String onboardingType,
      String primaryPhone,
      String primaryEmail,
      String? city,
      String? state,
      String? pincode,
      String subscriptionPlan,
      String subscriptionStatus,
      DateTime? subscriptionExpiresAt,
      double complianceScore,
      int totalPiiVaulted,
      int totalConsentsCollected,
      String? encryptionKeyId,
      String? s3Prefix,
      double detectionThreshold,
      bool autoVaultEnabled,
      bool galleryScanEnabled,
      DateTime? createdAt,
      DateTime? updatedAt,
      bool isActive});
}

/// @nodoc
class _$TenantCopyWithImpl<$Res, $Val extends Tenant>
    implements $TenantCopyWith<$Res> {
  _$TenantCopyWithImpl(this._value, this._then);

  // ignore: unused_field
  final $Val _value;
  // ignore: unused_field
  final $Res Function($Val) _then;

  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? id = null,
    Object? gstin = freezed,
    Object? businessName = null,
    Object? industry = null,
    Object? onboardingType = null,
    Object? primaryPhone = null,
    Object? primaryEmail = null,
    Object? city = freezed,
    Object? state = freezed,
    Object? pincode = freezed,
    Object? subscriptionPlan = null,
    Object? subscriptionStatus = null,
    Object? subscriptionExpiresAt = freezed,
    Object? complianceScore = null,
    Object? totalPiiVaulted = null,
    Object? totalConsentsCollected = null,
    Object? encryptionKeyId = freezed,
    Object? s3Prefix = freezed,
    Object? detectionThreshold = null,
    Object? autoVaultEnabled = null,
    Object? galleryScanEnabled = null,
    Object? createdAt = freezed,
    Object? updatedAt = freezed,
    Object? isActive = null,
  }) {
    return _then(_value.copyWith(
      id: null == id
          ? _value.id
          : id // ignore: cast_nullable_to_non_nullable
              as String,
      gstin: freezed == gstin
          ? _value.gstin
          : gstin // ignore: cast_nullable_to_non_nullable
              as String?,
      businessName: null == businessName
          ? _value.businessName
          : businessName // ignore: cast_nullable_to_non_nullable
              as String,
      industry: null == industry
          ? _value.industry
          : industry // ignore: cast_nullable_to_non_nullable
              as String,
      onboardingType: null == onboardingType
          ? _value.onboardingType
          : onboardingType // ignore: cast_nullable_to_non_nullable
              as String,
      primaryPhone: null == primaryPhone
          ? _value.primaryPhone
          : primaryPhone // ignore: cast_nullable_to_non_nullable
              as String,
      primaryEmail: null == primaryEmail
          ? _value.primaryEmail
          : primaryEmail // ignore: cast_nullable_to_non_nullable
              as String,
      city: freezed == city
          ? _value.city
          : city // ignore: cast_nullable_to_non_nullable
              as String?,
      state: freezed == state
          ? _value.state
          : state // ignore: cast_nullable_to_non_nullable
              as String?,
      pincode: freezed == pincode
          ? _value.pincode
          : pincode // ignore: cast_nullable_to_non_nullable
              as String?,
      subscriptionPlan: null == subscriptionPlan
          ? _value.subscriptionPlan
          : subscriptionPlan // ignore: cast_nullable_to_non_nullable
              as String,
      subscriptionStatus: null == subscriptionStatus
          ? _value.subscriptionStatus
          : subscriptionStatus // ignore: cast_nullable_to_non_nullable
              as String,
      subscriptionExpiresAt: freezed == subscriptionExpiresAt
          ? _value.subscriptionExpiresAt
          : subscriptionExpiresAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
      complianceScore: null == complianceScore
          ? _value.complianceScore
          : complianceScore // ignore: cast_nullable_to_non_nullable
              as double,
      totalPiiVaulted: null == totalPiiVaulted
          ? _value.totalPiiVaulted
          : totalPiiVaulted // ignore: cast_nullable_to_non_nullable
              as int,
      totalConsentsCollected: null == totalConsentsCollected
          ? _value.totalConsentsCollected
          : totalConsentsCollected // ignore: cast_nullable_to_non_nullable
              as int,
      encryptionKeyId: freezed == encryptionKeyId
          ? _value.encryptionKeyId
          : encryptionKeyId // ignore: cast_nullable_to_non_nullable
              as String?,
      s3Prefix: freezed == s3Prefix
          ? _value.s3Prefix
          : s3Prefix // ignore: cast_nullable_to_non_nullable
              as String?,
      detectionThreshold: null == detectionThreshold
          ? _value.detectionThreshold
          : detectionThreshold // ignore: cast_nullable_to_non_nullable
              as double,
      autoVaultEnabled: null == autoVaultEnabled
          ? _value.autoVaultEnabled
          : autoVaultEnabled // ignore: cast_nullable_to_non_nullable
              as bool,
      galleryScanEnabled: null == galleryScanEnabled
          ? _value.galleryScanEnabled
          : galleryScanEnabled // ignore: cast_nullable_to_non_nullable
              as bool,
      createdAt: freezed == createdAt
          ? _value.createdAt
          : createdAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
      updatedAt: freezed == updatedAt
          ? _value.updatedAt
          : updatedAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
      isActive: null == isActive
          ? _value.isActive
          : isActive // ignore: cast_nullable_to_non_nullable
              as bool,
    ) as $Val);
  }
}

/// @nodoc
abstract class _$$TenantImplCopyWith<$Res> implements $TenantCopyWith<$Res> {
  factory _$$TenantImplCopyWith(
          _$TenantImpl value, $Res Function(_$TenantImpl) then) =
      __$$TenantImplCopyWithImpl<$Res>;
  @override
  @useResult
  $Res call(
      {String id,
      String? gstin,
      String businessName,
      String industry,
      String onboardingType,
      String primaryPhone,
      String primaryEmail,
      String? city,
      String? state,
      String? pincode,
      String subscriptionPlan,
      String subscriptionStatus,
      DateTime? subscriptionExpiresAt,
      double complianceScore,
      int totalPiiVaulted,
      int totalConsentsCollected,
      String? encryptionKeyId,
      String? s3Prefix,
      double detectionThreshold,
      bool autoVaultEnabled,
      bool galleryScanEnabled,
      DateTime? createdAt,
      DateTime? updatedAt,
      bool isActive});
}

/// @nodoc
class __$$TenantImplCopyWithImpl<$Res>
    extends _$TenantCopyWithImpl<$Res, _$TenantImpl>
    implements _$$TenantImplCopyWith<$Res> {
  __$$TenantImplCopyWithImpl(
      _$TenantImpl _value, $Res Function(_$TenantImpl) _then)
      : super(_value, _then);

  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? id = null,
    Object? gstin = freezed,
    Object? businessName = null,
    Object? industry = null,
    Object? onboardingType = null,
    Object? primaryPhone = null,
    Object? primaryEmail = null,
    Object? city = freezed,
    Object? state = freezed,
    Object? pincode = freezed,
    Object? subscriptionPlan = null,
    Object? subscriptionStatus = null,
    Object? subscriptionExpiresAt = freezed,
    Object? complianceScore = null,
    Object? totalPiiVaulted = null,
    Object? totalConsentsCollected = null,
    Object? encryptionKeyId = freezed,
    Object? s3Prefix = freezed,
    Object? detectionThreshold = null,
    Object? autoVaultEnabled = null,
    Object? galleryScanEnabled = null,
    Object? createdAt = freezed,
    Object? updatedAt = freezed,
    Object? isActive = null,
  }) {
    return _then(_$TenantImpl(
      id: null == id
          ? _value.id
          : id // ignore: cast_nullable_to_non_nullable
              as String,
      gstin: freezed == gstin
          ? _value.gstin
          : gstin // ignore: cast_nullable_to_non_nullable
              as String?,
      businessName: null == businessName
          ? _value.businessName
          : businessName // ignore: cast_nullable_to_non_nullable
              as String,
      industry: null == industry
          ? _value.industry
          : industry // ignore: cast_nullable_to_non_nullable
              as String,
      onboardingType: null == onboardingType
          ? _value.onboardingType
          : onboardingType // ignore: cast_nullable_to_non_nullable
              as String,
      primaryPhone: null == primaryPhone
          ? _value.primaryPhone
          : primaryPhone // ignore: cast_nullable_to_non_nullable
              as String,
      primaryEmail: null == primaryEmail
          ? _value.primaryEmail
          : primaryEmail // ignore: cast_nullable_to_non_nullable
              as String,
      city: freezed == city
          ? _value.city
          : city // ignore: cast_nullable_to_non_nullable
              as String?,
      state: freezed == state
          ? _value.state
          : state // ignore: cast_nullable_to_non_nullable
              as String?,
      pincode: freezed == pincode
          ? _value.pincode
          : pincode // ignore: cast_nullable_to_non_nullable
              as String?,
      subscriptionPlan: null == subscriptionPlan
          ? _value.subscriptionPlan
          : subscriptionPlan // ignore: cast_nullable_to_non_nullable
              as String,
      subscriptionStatus: null == subscriptionStatus
          ? _value.subscriptionStatus
          : subscriptionStatus // ignore: cast_nullable_to_non_nullable
              as String,
      subscriptionExpiresAt: freezed == subscriptionExpiresAt
          ? _value.subscriptionExpiresAt
          : subscriptionExpiresAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
      complianceScore: null == complianceScore
          ? _value.complianceScore
          : complianceScore // ignore: cast_nullable_to_non_nullable
              as double,
      totalPiiVaulted: null == totalPiiVaulted
          ? _value.totalPiiVaulted
          : totalPiiVaulted // ignore: cast_nullable_to_non_nullable
              as int,
      totalConsentsCollected: null == totalConsentsCollected
          ? _value.totalConsentsCollected
          : totalConsentsCollected // ignore: cast_nullable_to_non_nullable
              as int,
      encryptionKeyId: freezed == encryptionKeyId
          ? _value.encryptionKeyId
          : encryptionKeyId // ignore: cast_nullable_to_non_nullable
              as String?,
      s3Prefix: freezed == s3Prefix
          ? _value.s3Prefix
          : s3Prefix // ignore: cast_nullable_to_non_nullable
              as String?,
      detectionThreshold: null == detectionThreshold
          ? _value.detectionThreshold
          : detectionThreshold // ignore: cast_nullable_to_non_nullable
              as double,
      autoVaultEnabled: null == autoVaultEnabled
          ? _value.autoVaultEnabled
          : autoVaultEnabled // ignore: cast_nullable_to_non_nullable
              as bool,
      galleryScanEnabled: null == galleryScanEnabled
          ? _value.galleryScanEnabled
          : galleryScanEnabled // ignore: cast_nullable_to_non_nullable
              as bool,
      createdAt: freezed == createdAt
          ? _value.createdAt
          : createdAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
      updatedAt: freezed == updatedAt
          ? _value.updatedAt
          : updatedAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
      isActive: null == isActive
          ? _value.isActive
          : isActive // ignore: cast_nullable_to_non_nullable
              as bool,
    ));
  }
}

/// @nodoc
@JsonSerializable()
class _$TenantImpl implements _Tenant {
  const _$TenantImpl(
      {required this.id,
      this.gstin,
      required this.businessName,
      required this.industry,
      required this.onboardingType,
      required this.primaryPhone,
      required this.primaryEmail,
      this.city,
      this.state,
      this.pincode,
      this.subscriptionPlan = 'solo',
      this.subscriptionStatus = 'trial',
      this.subscriptionExpiresAt,
      this.complianceScore = 0.0,
      this.totalPiiVaulted = 0,
      this.totalConsentsCollected = 0,
      this.encryptionKeyId,
      this.s3Prefix,
      this.detectionThreshold = 0.80,
      this.autoVaultEnabled = true,
      this.galleryScanEnabled = false,
      this.createdAt,
      this.updatedAt,
      this.isActive = true});

  factory _$TenantImpl.fromJson(Map<String, dynamic> json) =>
      _$$TenantImplFromJson(json);

  @override
  final String id;
  @override
  final String? gstin;
  @override
  final String businessName;
  @override
  final String industry;
  @override
  final String onboardingType;
  @override
  final String primaryPhone;
  @override
  final String primaryEmail;
  @override
  final String? city;
  @override
  final String? state;
  @override
  final String? pincode;
  @override
  @JsonKey()
  final String subscriptionPlan;
  @override
  @JsonKey()
  final String subscriptionStatus;
  @override
  final DateTime? subscriptionExpiresAt;
  @override
  @JsonKey()
  final double complianceScore;
  @override
  @JsonKey()
  final int totalPiiVaulted;
  @override
  @JsonKey()
  final int totalConsentsCollected;
  @override
  final String? encryptionKeyId;
  @override
  final String? s3Prefix;
  @override
  @JsonKey()
  final double detectionThreshold;
  @override
  @JsonKey()
  final bool autoVaultEnabled;
  @override
  @JsonKey()
  final bool galleryScanEnabled;
  @override
  final DateTime? createdAt;
  @override
  final DateTime? updatedAt;
  @override
  @JsonKey()
  final bool isActive;

  @override
  String toString() {
    return 'Tenant(id: $id, gstin: $gstin, businessName: $businessName, industry: $industry, onboardingType: $onboardingType, primaryPhone: $primaryPhone, primaryEmail: $primaryEmail, city: $city, state: $state, pincode: $pincode, subscriptionPlan: $subscriptionPlan, subscriptionStatus: $subscriptionStatus, subscriptionExpiresAt: $subscriptionExpiresAt, complianceScore: $complianceScore, totalPiiVaulted: $totalPiiVaulted, totalConsentsCollected: $totalConsentsCollected, encryptionKeyId: $encryptionKeyId, s3Prefix: $s3Prefix, detectionThreshold: $detectionThreshold, autoVaultEnabled: $autoVaultEnabled, galleryScanEnabled: $galleryScanEnabled, createdAt: $createdAt, updatedAt: $updatedAt, isActive: $isActive)';
  }

  @override
  bool operator ==(Object other) {
    return identical(this, other) ||
        (other.runtimeType == runtimeType &&
            other is _$TenantImpl &&
            (identical(other.id, id) || other.id == id) &&
            (identical(other.gstin, gstin) || other.gstin == gstin) &&
            (identical(other.businessName, businessName) ||
                other.businessName == businessName) &&
            (identical(other.industry, industry) ||
                other.industry == industry) &&
            (identical(other.onboardingType, onboardingType) ||
                other.onboardingType == onboardingType) &&
            (identical(other.primaryPhone, primaryPhone) ||
                other.primaryPhone == primaryPhone) &&
            (identical(other.primaryEmail, primaryEmail) ||
                other.primaryEmail == primaryEmail) &&
            (identical(other.city, city) || other.city == city) &&
            (identical(other.state, state) || other.state == state) &&
            (identical(other.pincode, pincode) || other.pincode == pincode) &&
            (identical(other.subscriptionPlan, subscriptionPlan) ||
                other.subscriptionPlan == subscriptionPlan) &&
            (identical(other.subscriptionStatus, subscriptionStatus) ||
                other.subscriptionStatus == subscriptionStatus) &&
            (identical(other.subscriptionExpiresAt, subscriptionExpiresAt) ||
                other.subscriptionExpiresAt == subscriptionExpiresAt) &&
            (identical(other.complianceScore, complianceScore) ||
                other.complianceScore == complianceScore) &&
            (identical(other.totalPiiVaulted, totalPiiVaulted) ||
                other.totalPiiVaulted == totalPiiVaulted) &&
            (identical(other.totalConsentsCollected, totalConsentsCollected) ||
                other.totalConsentsCollected == totalConsentsCollected) &&
            (identical(other.encryptionKeyId, encryptionKeyId) ||
                other.encryptionKeyId == encryptionKeyId) &&
            (identical(other.s3Prefix, s3Prefix) ||
                other.s3Prefix == s3Prefix) &&
            (identical(other.detectionThreshold, detectionThreshold) ||
                other.detectionThreshold == detectionThreshold) &&
            (identical(other.autoVaultEnabled, autoVaultEnabled) ||
                other.autoVaultEnabled == autoVaultEnabled) &&
            (identical(other.galleryScanEnabled, galleryScanEnabled) ||
                other.galleryScanEnabled == galleryScanEnabled) &&
            (identical(other.createdAt, createdAt) ||
                other.createdAt == createdAt) &&
            (identical(other.updatedAt, updatedAt) ||
                other.updatedAt == updatedAt) &&
            (identical(other.isActive, isActive) ||
                other.isActive == isActive));
  }

  @JsonKey(ignore: true)
  @override
  int get hashCode => Object.hashAll([
        runtimeType,
        id,
        gstin,
        businessName,
        industry,
        onboardingType,
        primaryPhone,
        primaryEmail,
        city,
        state,
        pincode,
        subscriptionPlan,
        subscriptionStatus,
        subscriptionExpiresAt,
        complianceScore,
        totalPiiVaulted,
        totalConsentsCollected,
        encryptionKeyId,
        s3Prefix,
        detectionThreshold,
        autoVaultEnabled,
        galleryScanEnabled,
        createdAt,
        updatedAt,
        isActive
      ]);

  @JsonKey(ignore: true)
  @override
  @pragma('vm:prefer-inline')
  _$$TenantImplCopyWith<_$TenantImpl> get copyWith =>
      __$$TenantImplCopyWithImpl<_$TenantImpl>(this, _$identity);

  @override
  Map<String, dynamic> toJson() {
    return _$$TenantImplToJson(
      this,
    );
  }
}

abstract class _Tenant implements Tenant {
  const factory _Tenant(
      {required final String id,
      final String? gstin,
      required final String businessName,
      required final String industry,
      required final String onboardingType,
      required final String primaryPhone,
      required final String primaryEmail,
      final String? city,
      final String? state,
      final String? pincode,
      final String subscriptionPlan,
      final String subscriptionStatus,
      final DateTime? subscriptionExpiresAt,
      final double complianceScore,
      final int totalPiiVaulted,
      final int totalConsentsCollected,
      final String? encryptionKeyId,
      final String? s3Prefix,
      final double detectionThreshold,
      final bool autoVaultEnabled,
      final bool galleryScanEnabled,
      final DateTime? createdAt,
      final DateTime? updatedAt,
      final bool isActive}) = _$TenantImpl;

  factory _Tenant.fromJson(Map<String, dynamic> json) = _$TenantImpl.fromJson;

  @override
  String get id;
  @override
  String? get gstin;
  @override
  String get businessName;
  @override
  String get industry;
  @override
  String get onboardingType;
  @override
  String get primaryPhone;
  @override
  String get primaryEmail;
  @override
  String? get city;
  @override
  String? get state;
  @override
  String? get pincode;
  @override
  String get subscriptionPlan;
  @override
  String get subscriptionStatus;
  @override
  DateTime? get subscriptionExpiresAt;
  @override
  double get complianceScore;
  @override
  int get totalPiiVaulted;
  @override
  int get totalConsentsCollected;
  @override
  String? get encryptionKeyId;
  @override
  String? get s3Prefix;
  @override
  double get detectionThreshold;
  @override
  bool get autoVaultEnabled;
  @override
  bool get galleryScanEnabled;
  @override
  DateTime? get createdAt;
  @override
  DateTime? get updatedAt;
  @override
  bool get isActive;
  @override
  @JsonKey(ignore: true)
  _$$TenantImplCopyWith<_$TenantImpl> get copyWith =>
      throw _privateConstructorUsedError;
}

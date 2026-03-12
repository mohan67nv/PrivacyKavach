// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'consent_log.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

T _$identity<T>(T value) => value;

final _privateConstructorUsedError = UnsupportedError(
    'It seems like you constructed your class using `MyClass._()`. This constructor is only meant to be used by freezed and you are not supposed to need it nor use it.\nPlease check the documentation here for more information: https://github.com/rrousselGit/freezed#adding-getters-and-methods-to-our-models');

ConsentLog _$ConsentLogFromJson(Map<String, dynamic> json) {
  return _ConsentLog.fromJson(json);
}

/// @nodoc
mixin _$ConsentLog {
  String get id => throw _privateConstructorUsedError;
  String get tenantId => throw _privateConstructorUsedError;
  String? get piiInventoryId => throw _privateConstructorUsedError;
  String get dataPrincipalPhoneHash => throw _privateConstructorUsedError;
  String get action => throw _privateConstructorUsedError;
  String? get actorId => throw _privateConstructorUsedError;
  String? get actorRole => throw _privateConstructorUsedError;
  String? get ipAddress => throw _privateConstructorUsedError;
  String? get deviceId => throw _privateConstructorUsedError;
  Map<String, dynamic>? get deviceInfo => throw _privateConstructorUsedError;
  String? get consentMethod => throw _privateConstructorUsedError;
  String? get consentVersion => throw _privateConstructorUsedError;
  String? get languageCode => throw _privateConstructorUsedError;
  String get logHashSha256 => throw _privateConstructorUsedError;
  String? get previousLogHash => throw _privateConstructorUsedError;
  DateTime? get createdAt => throw _privateConstructorUsedError;

  Map<String, dynamic> toJson() => throw _privateConstructorUsedError;
  @JsonKey(ignore: true)
  $ConsentLogCopyWith<ConsentLog> get copyWith =>
      throw _privateConstructorUsedError;
}

/// @nodoc
abstract class $ConsentLogCopyWith<$Res> {
  factory $ConsentLogCopyWith(
          ConsentLog value, $Res Function(ConsentLog) then) =
      _$ConsentLogCopyWithImpl<$Res, ConsentLog>;
  @useResult
  $Res call(
      {String id,
      String tenantId,
      String? piiInventoryId,
      String dataPrincipalPhoneHash,
      String action,
      String? actorId,
      String? actorRole,
      String? ipAddress,
      String? deviceId,
      Map<String, dynamic>? deviceInfo,
      String? consentMethod,
      String? consentVersion,
      String? languageCode,
      String logHashSha256,
      String? previousLogHash,
      DateTime? createdAt});
}

/// @nodoc
class _$ConsentLogCopyWithImpl<$Res, $Val extends ConsentLog>
    implements $ConsentLogCopyWith<$Res> {
  _$ConsentLogCopyWithImpl(this._value, this._then);

  // ignore: unused_field
  final $Val _value;
  // ignore: unused_field
  final $Res Function($Val) _then;

  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? id = null,
    Object? tenantId = null,
    Object? piiInventoryId = freezed,
    Object? dataPrincipalPhoneHash = null,
    Object? action = null,
    Object? actorId = freezed,
    Object? actorRole = freezed,
    Object? ipAddress = freezed,
    Object? deviceId = freezed,
    Object? deviceInfo = freezed,
    Object? consentMethod = freezed,
    Object? consentVersion = freezed,
    Object? languageCode = freezed,
    Object? logHashSha256 = null,
    Object? previousLogHash = freezed,
    Object? createdAt = freezed,
  }) {
    return _then(_value.copyWith(
      id: null == id
          ? _value.id
          : id // ignore: cast_nullable_to_non_nullable
              as String,
      tenantId: null == tenantId
          ? _value.tenantId
          : tenantId // ignore: cast_nullable_to_non_nullable
              as String,
      piiInventoryId: freezed == piiInventoryId
          ? _value.piiInventoryId
          : piiInventoryId // ignore: cast_nullable_to_non_nullable
              as String?,
      dataPrincipalPhoneHash: null == dataPrincipalPhoneHash
          ? _value.dataPrincipalPhoneHash
          : dataPrincipalPhoneHash // ignore: cast_nullable_to_non_nullable
              as String,
      action: null == action
          ? _value.action
          : action // ignore: cast_nullable_to_non_nullable
              as String,
      actorId: freezed == actorId
          ? _value.actorId
          : actorId // ignore: cast_nullable_to_non_nullable
              as String?,
      actorRole: freezed == actorRole
          ? _value.actorRole
          : actorRole // ignore: cast_nullable_to_non_nullable
              as String?,
      ipAddress: freezed == ipAddress
          ? _value.ipAddress
          : ipAddress // ignore: cast_nullable_to_non_nullable
              as String?,
      deviceId: freezed == deviceId
          ? _value.deviceId
          : deviceId // ignore: cast_nullable_to_non_nullable
              as String?,
      deviceInfo: freezed == deviceInfo
          ? _value.deviceInfo
          : deviceInfo // ignore: cast_nullable_to_non_nullable
              as Map<String, dynamic>?,
      consentMethod: freezed == consentMethod
          ? _value.consentMethod
          : consentMethod // ignore: cast_nullable_to_non_nullable
              as String?,
      consentVersion: freezed == consentVersion
          ? _value.consentVersion
          : consentVersion // ignore: cast_nullable_to_non_nullable
              as String?,
      languageCode: freezed == languageCode
          ? _value.languageCode
          : languageCode // ignore: cast_nullable_to_non_nullable
              as String?,
      logHashSha256: null == logHashSha256
          ? _value.logHashSha256
          : logHashSha256 // ignore: cast_nullable_to_non_nullable
              as String,
      previousLogHash: freezed == previousLogHash
          ? _value.previousLogHash
          : previousLogHash // ignore: cast_nullable_to_non_nullable
              as String?,
      createdAt: freezed == createdAt
          ? _value.createdAt
          : createdAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
    ) as $Val);
  }
}

/// @nodoc
abstract class _$$ConsentLogImplCopyWith<$Res>
    implements $ConsentLogCopyWith<$Res> {
  factory _$$ConsentLogImplCopyWith(
          _$ConsentLogImpl value, $Res Function(_$ConsentLogImpl) then) =
      __$$ConsentLogImplCopyWithImpl<$Res>;
  @override
  @useResult
  $Res call(
      {String id,
      String tenantId,
      String? piiInventoryId,
      String dataPrincipalPhoneHash,
      String action,
      String? actorId,
      String? actorRole,
      String? ipAddress,
      String? deviceId,
      Map<String, dynamic>? deviceInfo,
      String? consentMethod,
      String? consentVersion,
      String? languageCode,
      String logHashSha256,
      String? previousLogHash,
      DateTime? createdAt});
}

/// @nodoc
class __$$ConsentLogImplCopyWithImpl<$Res>
    extends _$ConsentLogCopyWithImpl<$Res, _$ConsentLogImpl>
    implements _$$ConsentLogImplCopyWith<$Res> {
  __$$ConsentLogImplCopyWithImpl(
      _$ConsentLogImpl _value, $Res Function(_$ConsentLogImpl) _then)
      : super(_value, _then);

  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? id = null,
    Object? tenantId = null,
    Object? piiInventoryId = freezed,
    Object? dataPrincipalPhoneHash = null,
    Object? action = null,
    Object? actorId = freezed,
    Object? actorRole = freezed,
    Object? ipAddress = freezed,
    Object? deviceId = freezed,
    Object? deviceInfo = freezed,
    Object? consentMethod = freezed,
    Object? consentVersion = freezed,
    Object? languageCode = freezed,
    Object? logHashSha256 = null,
    Object? previousLogHash = freezed,
    Object? createdAt = freezed,
  }) {
    return _then(_$ConsentLogImpl(
      id: null == id
          ? _value.id
          : id // ignore: cast_nullable_to_non_nullable
              as String,
      tenantId: null == tenantId
          ? _value.tenantId
          : tenantId // ignore: cast_nullable_to_non_nullable
              as String,
      piiInventoryId: freezed == piiInventoryId
          ? _value.piiInventoryId
          : piiInventoryId // ignore: cast_nullable_to_non_nullable
              as String?,
      dataPrincipalPhoneHash: null == dataPrincipalPhoneHash
          ? _value.dataPrincipalPhoneHash
          : dataPrincipalPhoneHash // ignore: cast_nullable_to_non_nullable
              as String,
      action: null == action
          ? _value.action
          : action // ignore: cast_nullable_to_non_nullable
              as String,
      actorId: freezed == actorId
          ? _value.actorId
          : actorId // ignore: cast_nullable_to_non_nullable
              as String?,
      actorRole: freezed == actorRole
          ? _value.actorRole
          : actorRole // ignore: cast_nullable_to_non_nullable
              as String?,
      ipAddress: freezed == ipAddress
          ? _value.ipAddress
          : ipAddress // ignore: cast_nullable_to_non_nullable
              as String?,
      deviceId: freezed == deviceId
          ? _value.deviceId
          : deviceId // ignore: cast_nullable_to_non_nullable
              as String?,
      deviceInfo: freezed == deviceInfo
          ? _value._deviceInfo
          : deviceInfo // ignore: cast_nullable_to_non_nullable
              as Map<String, dynamic>?,
      consentMethod: freezed == consentMethod
          ? _value.consentMethod
          : consentMethod // ignore: cast_nullable_to_non_nullable
              as String?,
      consentVersion: freezed == consentVersion
          ? _value.consentVersion
          : consentVersion // ignore: cast_nullable_to_non_nullable
              as String?,
      languageCode: freezed == languageCode
          ? _value.languageCode
          : languageCode // ignore: cast_nullable_to_non_nullable
              as String?,
      logHashSha256: null == logHashSha256
          ? _value.logHashSha256
          : logHashSha256 // ignore: cast_nullable_to_non_nullable
              as String,
      previousLogHash: freezed == previousLogHash
          ? _value.previousLogHash
          : previousLogHash // ignore: cast_nullable_to_non_nullable
              as String?,
      createdAt: freezed == createdAt
          ? _value.createdAt
          : createdAt // ignore: cast_nullable_to_non_nullable
              as DateTime?,
    ));
  }
}

/// @nodoc
@JsonSerializable()
class _$ConsentLogImpl implements _ConsentLog {
  const _$ConsentLogImpl(
      {required this.id,
      required this.tenantId,
      this.piiInventoryId,
      required this.dataPrincipalPhoneHash,
      required this.action,
      this.actorId,
      this.actorRole,
      this.ipAddress,
      this.deviceId,
      final Map<String, dynamic>? deviceInfo,
      this.consentMethod,
      this.consentVersion,
      this.languageCode,
      required this.logHashSha256,
      this.previousLogHash,
      this.createdAt})
      : _deviceInfo = deviceInfo;

  factory _$ConsentLogImpl.fromJson(Map<String, dynamic> json) =>
      _$$ConsentLogImplFromJson(json);

  @override
  final String id;
  @override
  final String tenantId;
  @override
  final String? piiInventoryId;
  @override
  final String dataPrincipalPhoneHash;
  @override
  final String action;
  @override
  final String? actorId;
  @override
  final String? actorRole;
  @override
  final String? ipAddress;
  @override
  final String? deviceId;
  final Map<String, dynamic>? _deviceInfo;
  @override
  Map<String, dynamic>? get deviceInfo {
    final value = _deviceInfo;
    if (value == null) return null;
    if (_deviceInfo is EqualUnmodifiableMapView) return _deviceInfo;
    // ignore: implicit_dynamic_type
    return EqualUnmodifiableMapView(value);
  }

  @override
  final String? consentMethod;
  @override
  final String? consentVersion;
  @override
  final String? languageCode;
  @override
  final String logHashSha256;
  @override
  final String? previousLogHash;
  @override
  final DateTime? createdAt;

  @override
  String toString() {
    return 'ConsentLog(id: $id, tenantId: $tenantId, piiInventoryId: $piiInventoryId, dataPrincipalPhoneHash: $dataPrincipalPhoneHash, action: $action, actorId: $actorId, actorRole: $actorRole, ipAddress: $ipAddress, deviceId: $deviceId, deviceInfo: $deviceInfo, consentMethod: $consentMethod, consentVersion: $consentVersion, languageCode: $languageCode, logHashSha256: $logHashSha256, previousLogHash: $previousLogHash, createdAt: $createdAt)';
  }

  @override
  bool operator ==(Object other) {
    return identical(this, other) ||
        (other.runtimeType == runtimeType &&
            other is _$ConsentLogImpl &&
            (identical(other.id, id) || other.id == id) &&
            (identical(other.tenantId, tenantId) ||
                other.tenantId == tenantId) &&
            (identical(other.piiInventoryId, piiInventoryId) ||
                other.piiInventoryId == piiInventoryId) &&
            (identical(other.dataPrincipalPhoneHash, dataPrincipalPhoneHash) ||
                other.dataPrincipalPhoneHash == dataPrincipalPhoneHash) &&
            (identical(other.action, action) || other.action == action) &&
            (identical(other.actorId, actorId) || other.actorId == actorId) &&
            (identical(other.actorRole, actorRole) ||
                other.actorRole == actorRole) &&
            (identical(other.ipAddress, ipAddress) ||
                other.ipAddress == ipAddress) &&
            (identical(other.deviceId, deviceId) ||
                other.deviceId == deviceId) &&
            const DeepCollectionEquality()
                .equals(other._deviceInfo, _deviceInfo) &&
            (identical(other.consentMethod, consentMethod) ||
                other.consentMethod == consentMethod) &&
            (identical(other.consentVersion, consentVersion) ||
                other.consentVersion == consentVersion) &&
            (identical(other.languageCode, languageCode) ||
                other.languageCode == languageCode) &&
            (identical(other.logHashSha256, logHashSha256) ||
                other.logHashSha256 == logHashSha256) &&
            (identical(other.previousLogHash, previousLogHash) ||
                other.previousLogHash == previousLogHash) &&
            (identical(other.createdAt, createdAt) ||
                other.createdAt == createdAt));
  }

  @JsonKey(ignore: true)
  @override
  int get hashCode => Object.hash(
      runtimeType,
      id,
      tenantId,
      piiInventoryId,
      dataPrincipalPhoneHash,
      action,
      actorId,
      actorRole,
      ipAddress,
      deviceId,
      const DeepCollectionEquality().hash(_deviceInfo),
      consentMethod,
      consentVersion,
      languageCode,
      logHashSha256,
      previousLogHash,
      createdAt);

  @JsonKey(ignore: true)
  @override
  @pragma('vm:prefer-inline')
  _$$ConsentLogImplCopyWith<_$ConsentLogImpl> get copyWith =>
      __$$ConsentLogImplCopyWithImpl<_$ConsentLogImpl>(this, _$identity);

  @override
  Map<String, dynamic> toJson() {
    return _$$ConsentLogImplToJson(
      this,
    );
  }
}

abstract class _ConsentLog implements ConsentLog {
  const factory _ConsentLog(
      {required final String id,
      required final String tenantId,
      final String? piiInventoryId,
      required final String dataPrincipalPhoneHash,
      required final String action,
      final String? actorId,
      final String? actorRole,
      final String? ipAddress,
      final String? deviceId,
      final Map<String, dynamic>? deviceInfo,
      final String? consentMethod,
      final String? consentVersion,
      final String? languageCode,
      required final String logHashSha256,
      final String? previousLogHash,
      final DateTime? createdAt}) = _$ConsentLogImpl;

  factory _ConsentLog.fromJson(Map<String, dynamic> json) =
      _$ConsentLogImpl.fromJson;

  @override
  String get id;
  @override
  String get tenantId;
  @override
  String? get piiInventoryId;
  @override
  String get dataPrincipalPhoneHash;
  @override
  String get action;
  @override
  String? get actorId;
  @override
  String? get actorRole;
  @override
  String? get ipAddress;
  @override
  String? get deviceId;
  @override
  Map<String, dynamic>? get deviceInfo;
  @override
  String? get consentMethod;
  @override
  String? get consentVersion;
  @override
  String? get languageCode;
  @override
  String get logHashSha256;
  @override
  String? get previousLogHash;
  @override
  DateTime? get createdAt;
  @override
  @JsonKey(ignore: true)
  _$$ConsentLogImplCopyWith<_$ConsentLogImpl> get copyWith =>
      throw _privateConstructorUsedError;
}
